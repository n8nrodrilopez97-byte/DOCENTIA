import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  Database,
  OpportunityRow,
  OpportunitySourceRow,
  OpportunityStatus,
  OpportunityTrackingRow,
  SavedOpportunityRow,
  TrackingStatus,
} from "@/types/database";
import {
  PUBLIC_OPPORTUNITY_STATUSES,
  getTodayInTucuman,
  statusForAdminAction,
  type OpportunityAdminAction,
} from "@/lib/domain/opportunities";
import type {
  AdminOpportunityFormInput,
  CatalogSearchParams,
  SourceFormInput,
  TrackingFormInput,
} from "@/lib/validation/opportunity";
import { DataAccessError } from "./errors";

type Client = SupabaseClient<Database>;

export const CATALOG_PAGE_SIZE = 9;

export interface RecentOpportunitiesResult {
  items: OpportunityRow[];
  /** true si la consulta falló (por ejemplo, migraciones aún no aplicadas). */
  failed: boolean;
}

/**
 * Últimas oportunidades publicadas.
 * La lectura pública está limitada por RLS a los estados publicada/actualizada.
 */
export async function listRecentOpportunities(
  client: Client,
  limit = 4,
): Promise<RecentOpportunitiesResult> {
  const today = getTodayInTucuman();
  const { data, error } = await client
    .from("opportunities")
    .select("*")
    .in("status", [...PUBLIC_OPPORTUNITY_STATUSES])
    .or(`closes_at.is.null,closes_at.gte.${today}`)
    .order("published_at", { ascending: false })
    .limit(limit);

  if (error) {
    return { items: [], failed: true };
  }
  return { items: data ?? [], failed: false };
}

// ---------------------------------------------------------------------------
// Catálogo público
// ---------------------------------------------------------------------------
export interface CatalogResult {
  items: OpportunityRow[];
  total: number;
  failed: boolean;
}

export interface CatalogFacets {
  localities: string[];
  educationLevels: string[];
  specialties: string[];
}

/** Limpia caracteres con significado en la gramática de filtros de PostgREST. */
export function sanitizeSearchTerm(term: string): string {
  return term
    .replace(/[,()"%\\*:]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
}

function buildPublicOpportunityQuery(client: Client, params: CatalogSearchParams) {
  const term = sanitizeSearchTerm(params.q);
  const today = getTodayInTucuman();

  let query = client
    .from("opportunities")
    .select("*", { count: "exact" })
    .in("status", [...PUBLIC_OPPORTUNITY_STATUSES]);

  if (params.tipo) query = query.eq("opportunity_type", params.tipo);
  if (params.nivel) query = query.eq("education_level", params.nivel);
  if (params.especialidad) query = query.ilike("specialty", `%${params.especialidad}%`);
  if (params.localidad) query = query.ilike("locality", `%${params.localidad}%`);

  // Una oportunidad vencida por fecha nunca aparece en el catálogo, aunque su
  // estado editorial todavía no haya sido actualizado por un administrador.
  if (term) {
    query = query.or(
      `and(or(closes_at.is.null,closes_at.gte.${today}),or(title.ilike.%${term}%,institution_name.ilike.%${term}%,specialty.ilike.%${term}%))`,
    );
  } else {
    query = query.or(`closes_at.is.null,closes_at.gte.${today}`);
  }

  switch (params.orden) {
    case "verificacion":
      query = query
        .order("last_verified_at", { ascending: false, nullsFirst: false })
        .order("published_at", { ascending: false });
      break;
    case "cierre":
      query = query
        .order("closes_at", { ascending: true, nullsFirst: false })
        .order("published_at", { ascending: false });
      break;
    default:
      query = query.order("published_at", { ascending: false });
  }

  return query;
}

export async function searchPublicOpportunities(
  client: Client,
  params: CatalogSearchParams,
): Promise<CatalogResult> {
  const from = (params.page - 1) * CATALOG_PAGE_SIZE;
  const { data, error, count } = await buildPublicOpportunityQuery(client, params).range(
    from,
    from + CATALOG_PAGE_SIZE - 1,
  );

  // PostgREST responde 416 (PGRST103) si la página pedida está fuera del total.
  // En ese caso recuperamos el total real con una consulta sin desplazamiento
  // para mostrar «esta página no tiene más resultados» en lugar de un error.
  if (error?.code === "PGRST103") {
    const total = await buildPublicOpportunityQuery(client, params).range(0, 0);
    if (!total.error) {
      return { items: [], total: total.count ?? 0, failed: false };
    }
  }

  if (error) {
    return { items: [], total: 0, failed: true };
  }
  return { items: data ?? [], total: count ?? 0, failed: false };
}

/** Valores disponibles para los filtros, calculados sobre publicaciones visibles. */
export async function getCatalogFacets(client: Client): Promise<CatalogFacets> {
  const today = getTodayInTucuman();
  const { data, error } = await client
    .from("opportunities")
    .select("locality, education_level, specialty")
    .in("status", [...PUBLIC_OPPORTUNITY_STATUSES])
    .or(`closes_at.is.null,closes_at.gte.${today}`)
    .limit(1000);

  if (error || !data) {
    return { localities: [], educationLevels: [], specialties: [] };
  }

  const collect = (key: "locality" | "education_level" | "specialty") =>
    Array.from(
      new Set(
        data
          .map((row) => row[key]?.trim())
          .filter((value): value is string => Boolean(value)),
      ),
    ).sort((a, b) => a.localeCompare(b, "es"));

  return {
    localities: collect("locality"),
    educationLevels: collect("education_level"),
    specialties: collect("specialty"),
  };
}

export async function getPublicOpportunityBySlug(
  client: Client,
  slug: string,
): Promise<OpportunityRow | null> {
  const { data, error } = await client
    .from("opportunities")
    .select("*")
    .eq("slug", slug)
    .in("status", [...PUBLIC_OPPORTUNITY_STATUSES])
    .maybeSingle();

  if (error) {
    throw new DataAccessError("No pudimos cargar la oportunidad.", { cause: error });
  }
  return data;
}

// ---------------------------------------------------------------------------
// Administración
// ---------------------------------------------------------------------------
export async function listAdminOpportunities(
  client: Client,
  status?: OpportunityStatus,
): Promise<OpportunityRow[]> {
  let query = client.from("opportunities").select("*").order("updated_at", { ascending: false }).limit(200);
  if (status) query = query.eq("status", status);

  const { data, error } = await query;
  if (error) {
    throw new DataAccessError("No pudimos cargar las oportunidades.", { cause: error });
  }
  return data ?? [];
}

export async function getOpportunityById(client: Client, id: string): Promise<OpportunityRow | null> {
  const { data, error } = await client.from("opportunities").select("*").eq("id", id).maybeSingle();
  if (error) {
    throw new DataAccessError("No pudimos cargar la oportunidad.", { cause: error });
  }
  return data;
}

function mapAdminValues(values: AdminOpportunityFormInput) {
  return {
    title: values.title,
    description: values.description,
    requirements: values.requirements || null,
    documentation: values.documentation || null,
    contract_type: values.contractType || null,
    opportunity_type: values.opportunityType,
    institution_name: values.institutionName || null,
    education_level: values.educationLevel || null,
    specialty: values.specialty || null,
    province: values.province,
    department: values.department || null,
    locality: values.locality || null,
    published_at: values.publishedAt,
    closes_at: values.closesAt || null,
    source_id: values.sourceId || null,
    source_type: values.sourceType,
    source_name: values.sourceName,
    source_url: values.sourceUrl,
  };
}

/**
 * Crea una oportunidad en estado pendiente de revisión. El slug se resuelve
 * con reintentos ante colisiones; el autor se toma del servidor, nunca del
 * formulario.
 */
export async function createOpportunity(
  client: Client,
  values: AdminOpportunityFormInput,
  userId: string,
  baseSlug: string,
): Promise<OpportunityRow> {
  const base = baseSlug || "oportunidad";

  for (let attempt = 0; attempt < 6; attempt += 1) {
    const slug = attempt === 0 ? base : `${base.slice(0, 70)}-${attempt + 1}`;
    const { data, error } = await client
      .from("opportunities")
      .insert({
        ...mapAdminValues(values),
        slug,
        status: "pendiente_revision",
        is_verified: false,
        created_by: userId,
      })
      .select("*")
      .single();

    if (!error) return data;
    if (error.code !== "23505") {
      throw new DataAccessError("No pudimos guardar la oportunidad.", { cause: error });
    }
  }

  throw new DataAccessError("No pudimos generar una dirección única para la oportunidad.");
}

/** Actualiza el contenido de una oportunidad. El estado se cambia por acción explícita. */
export async function updateOpportunity(
  client: Client,
  id: string,
  values: AdminOpportunityFormInput,
): Promise<OpportunityRow> {
  const { data, error } = await client
    .from("opportunities")
    .update(mapAdminValues(values))
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    throw new DataAccessError("No pudimos actualizar la oportunidad.", { cause: error });
  }
  return data;
}

/**
 * Aplica una transición administrativa. Publicar o marcar como actualizada
 * registra automáticamente la verificación y su responsable.
 */
export async function applyOpportunityAction(
  client: Client,
  id: string,
  action: OpportunityAdminAction,
  userId: string,
): Promise<OpportunityRow> {
  const status = statusForAdminAction(action);
  const verification =
    status === "publicada" || status === "actualizada"
      ? {
          is_verified: true,
          last_verified_at: new Date().toISOString(),
          verified_by: userId,
        }
      : {};

  const { data, error } = await client
    .from("opportunities")
    .update({ status, ...verification })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    throw new DataAccessError("No pudimos actualizar el estado de la oportunidad.", { cause: error });
  }
  return data;
}

// ---------------------------------------------------------------------------
// Fuentes
// ---------------------------------------------------------------------------
export async function listSources(client: Client): Promise<OpportunitySourceRow[]> {
  const { data, error } = await client.from("opportunity_sources").select("*").order("name");
  if (error) {
    throw new DataAccessError("No pudimos cargar las fuentes.", { cause: error });
  }
  return data ?? [];
}

export async function createSource(
  client: Client,
  values: SourceFormInput,
  slug: string,
): Promise<OpportunitySourceRow> {
  const base = slug || "fuente";

  for (let attempt = 0; attempt < 6; attempt += 1) {
    const finalSlug = attempt === 0 ? base : `${base.slice(0, 70)}-${attempt + 1}`;
    const { data, error } = await client
      .from("opportunity_sources")
      .insert({
        name: values.name,
        slug: finalSlug,
        url: values.url,
        source_type: values.sourceType,
        jurisdiction: values.jurisdiction,
        department: values.department || null,
        consultation_method: values.consultationMethod || null,
        review_frequency: values.reviewFrequency || null,
        is_active: values.isActive,
        last_checked_at: new Date().toISOString(),
      })
      .select("*")
      .single();

    if (!error) return data;
    if (error.code !== "23505") {
      throw new DataAccessError("No pudimos guardar la fuente.", { cause: error });
    }
  }

  throw new DataAccessError("No pudimos generar un identificador único para la fuente.");
}

// ---------------------------------------------------------------------------
// Guardados
// ---------------------------------------------------------------------------
export interface SavedOpportunityEntry {
  saved: SavedOpportunityRow;
  opportunity: OpportunityRow | null;
}

export async function listSavedOpportunities(
  client: Client,
  userId: string,
): Promise<SavedOpportunityEntry[]> {
  const { data: saved, error } = await client
    .from("saved_opportunities")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new DataAccessError("No pudimos cargar tus oportunidades guardadas.", { cause: error });
  }
  if (!saved || saved.length === 0) return [];

  const ids = saved.map((row) => row.opportunity_id);
  const { data: opportunities, error: opportunitiesError } = await client
    .from("opportunities")
    .select("*")
    .in("id", ids);

  if (opportunitiesError) {
    throw new DataAccessError("No pudimos cargar tus oportunidades guardadas.", {
      cause: opportunitiesError,
    });
  }

  const byId = new Map((opportunities ?? []).map((row) => [row.id, row]));
  return saved.map((row) => ({ saved: row, opportunity: byId.get(row.opportunity_id) ?? null }));
}

export async function isOpportunitySaved(
  client: Client,
  userId: string,
  opportunityId: string,
): Promise<boolean> {
  const { data, error } = await client
    .from("saved_opportunities")
    .select("id")
    .eq("user_id", userId)
    .eq("opportunity_id", opportunityId)
    .maybeSingle();

  return !error && Boolean(data);
}

export async function saveOpportunity(
  client: Client,
  userId: string,
  opportunityId: string,
): Promise<void> {
  const { error } = await client
    .from("saved_opportunities")
    .upsert(
      { user_id: userId, opportunity_id: opportunityId },
      { onConflict: "user_id,opportunity_id", ignoreDuplicates: true },
    );

  if (error) {
    throw new DataAccessError("No pudimos guardar la oportunidad.", { cause: error });
  }
}

export async function unsaveOpportunity(
  client: Client,
  userId: string,
  opportunityId: string,
): Promise<void> {
  const { error } = await client
    .from("saved_opportunities")
    .delete()
    .eq("user_id", userId)
    .eq("opportunity_id", opportunityId);

  if (error) {
    throw new DataAccessError("No pudimos quitar la oportunidad de tus guardadas.", { cause: error });
  }
}

// ---------------------------------------------------------------------------
// Seguimiento
// ---------------------------------------------------------------------------
export async function getTracking(
  client: Client,
  userId: string,
  opportunityId: string,
): Promise<OpportunityTrackingRow | null> {
  const { data, error } = await client
    .from("opportunity_tracking")
    .select("*")
    .eq("user_id", userId)
    .eq("opportunity_id", opportunityId)
    .maybeSingle();

  if (error) {
    throw new DataAccessError("No pudimos cargar el seguimiento.", { cause: error });
  }
  return data;
}

export async function listTrackingByUser(
  client: Client,
  userId: string,
): Promise<Map<string, OpportunityTrackingRow>> {
  const { data, error } = await client
    .from("opportunity_tracking")
    .select("*")
    .eq("user_id", userId);

  if (error) {
    throw new DataAccessError("No pudimos cargar tu seguimiento.", { cause: error });
  }

  return new Map((data ?? []).map((row) => [row.opportunity_id, row]));
}

export async function saveTracking(
  client: Client,
  userId: string,
  opportunityId: string,
  values: TrackingFormInput,
): Promise<OpportunityTrackingRow> {
  const { data, error } = await client
    .from("opportunity_tracking")
    .upsert(
      {
        user_id: userId,
        opportunity_id: opportunityId,
        status: values.status as TrackingStatus,
        note: values.note || null,
        applied_at: values.appliedAt || null,
        next_step_at: values.nextStepAt || null,
      },
      { onConflict: "user_id,opportunity_id" },
    )
    .select("*")
    .single();

  if (error) {
    throw new DataAccessError("No pudimos guardar tu seguimiento.", { cause: error });
  }
  return data;
}

export async function deleteTracking(
  client: Client,
  userId: string,
  opportunityId: string,
): Promise<void> {
  const { error } = await client
    .from("opportunity_tracking")
    .delete()
    .eq("user_id", userId)
    .eq("opportunity_id", opportunityId);

  if (error) {
    throw new DataAccessError("No pudimos quitar el seguimiento.", { cause: error });
  }
}

// ---------------------------------------------------------------------------
// Roles
// ---------------------------------------------------------------------------
export async function isUserAdmin(client: Client, userId: string): Promise<boolean> {
  const { data, error } = await client
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "admin")
    .maybeSingle();

  return !error && Boolean(data);
}

/** Fecha de hoy en Tucumán, reexportada para consultas del catálogo. */
export { getTodayInTucuman };
