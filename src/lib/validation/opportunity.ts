import { z } from "zod";
import {
  OPPORTUNITY_ADMIN_ACTIONS,
  OPPORTUNITY_SOURCE_TYPES,
  OPPORTUNITY_TYPES,
  TRACKING_STATUSES,
  isoDateSchema,
  type TrackingStatusValue,
} from "@/lib/domain/opportunities";

/** Estados de formularios de oportunidades (guardado, seguimiento, admin). */
export interface OpportunityActionState {
  status: "idle" | "success" | "error";
  message: string;
  fieldErrors: Record<string, string>;
  /** Valores enviados, para conservar el formulario cuando la validación falla. */
  values?: Record<string, string>;
}

/** Convierte FormData en un registro plano de strings (campos repetidos: último valor). */
export function formDataToRecord(formData: FormData): Record<string, string> {
  const result: Record<string, string> = {};
  formData.forEach((value, key) => {
    if (typeof value === "string") result[key] = value;
  });
  return result;
}

const httpUrlSchema = (message: string) =>
  z
    .url(message)
    .refine((value) => /^https?:\/\//i.test(value), "El enlace debe comenzar con http:// o https://.");

export const initialOpportunityActionState: OpportunityActionState = {
  status: "idle",
  message: "",
  fieldErrors: {},
};

function read(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

// ---------------------------------------------------------------------------
// Catálogo público
// ---------------------------------------------------------------------------
export const catalogSearchParamsSchema = z.object({
  q: z.string().trim().max(120, "Máximo 120 caracteres.").default(""),
  tipo: z.union([z.enum(OPPORTUNITY_TYPES), z.literal("")]).default(""),
  nivel: z.string().trim().max(60).default(""),
  especialidad: z.string().trim().max(80).default(""),
  localidad: z.string().trim().max(80).default(""),
  orden: z.enum(["recientes", "verificacion", "cierre"]).default("recientes"),
  page: z.coerce.number().int().min(1).max(999).default(1),
});

export type CatalogSearchParams = z.infer<typeof catalogSearchParamsSchema>;

export const CATALOG_ORDERS = ["recientes", "verificacion", "cierre"] as const;

export const CATALOG_ORDER_LABELS: Record<CatalogSearchParams["orden"], string> = {
  recientes: "Más recientes",
  verificacion: "Última verificación",
  cierre: "Cierre más próximo",
};

/** Normaliza los searchParams de Next a un objeto plano de strings. */
export function parseCatalogSearchParams(
  params: Record<string, string | string[] | undefined> | undefined,
): CatalogSearchParams {
  const flat: Record<string, string> = {};
  for (const [key, value] of Object.entries(params ?? {})) {
    if (typeof value === "string" && value.length > 0) flat[key] = value;
  }
  const parsed = catalogSearchParamsSchema.safeParse(flat);
  return parsed.success ? parsed.data : catalogSearchParamsSchema.parse({});
}

export function hasActiveCatalogFilters(params: CatalogSearchParams): boolean {
  return Boolean(params.q || params.tipo || params.nivel || params.especialidad || params.localidad);
}

export function buildCatalogQuery(params: Partial<CatalogSearchParams>): string {
  const search = new URLSearchParams();
  if (params.q) search.set("q", params.q);
  if (params.tipo) search.set("tipo", params.tipo);
  if (params.nivel) search.set("nivel", params.nivel);
  if (params.especialidad) search.set("especialidad", params.especialidad);
  if (params.localidad) search.set("localidad", params.localidad);
  if (params.orden && params.orden !== "recientes") search.set("orden", params.orden);
  if (params.page && params.page > 1) search.set("page", String(params.page));
  const query = search.toString();
  return query ? `/oportunidades?${query}` : "/oportunidades";
}

// ---------------------------------------------------------------------------
// Alta y edición administrativa
// ---------------------------------------------------------------------------
export const adminOpportunityFormSchema = z
  .object({
    title: z.string().trim().min(5, "El título debe tener al menos 5 caracteres.").max(140, "Máximo 140 caracteres."),
    description: z
      .string()
      .trim()
      .min(20, "La descripción debe tener al menos 20 caracteres.")
      .max(5000, "Máximo 5000 caracteres."),
    requirements: z.string().trim().max(5000, "Máximo 5000 caracteres.").optional().default(""),
    documentation: z.string().trim().max(3000, "Máximo 3000 caracteres.").optional().default(""),
    contractType: z.string().trim().max(100, "Máximo 100 caracteres.").optional().default(""),
    opportunityType: z.enum(OPPORTUNITY_TYPES, "Seleccioná un tipo de oportunidad."),
    institutionName: z.string().trim().max(140, "Máximo 140 caracteres.").optional().default(""),
    educationLevel: z.string().trim().max(60, "Máximo 60 caracteres.").optional().default(""),
    specialty: z.string().trim().max(80, "Máximo 80 caracteres.").optional().default(""),
    province: z.string().trim().min(2, "Indicá la provincia.").max(80, "Máximo 80 caracteres."),
    department: z.string().trim().max(80, "Máximo 80 caracteres.").optional().default(""),
    locality: z.string().trim().max(80, "Máximo 80 caracteres.").optional().default(""),
    publishedAt: isoDateSchema,
    closesAt: isoDateSchema.optional().or(z.literal("")).default(""),
    sourceId: z.union([z.uuid("Fuente inválida."), z.literal("")]).optional().default(""),
    sourceType: z.enum(OPPORTUNITY_SOURCE_TYPES, "Indicá el origen de la información."),
    sourceName: z.string().trim().min(2, "Indicá el nombre de la fuente.").max(140, "Máximo 140 caracteres."),
    sourceUrl: httpUrlSchema("Ingresá una URL válida de la fuente original."),
  })
  .refine((data) => !data.closesAt || data.closesAt >= data.publishedAt, {
    message: "La fecha de cierre no puede ser anterior a la publicación.",
    path: ["closesAt"],
  });

export type AdminOpportunityFormInput = z.infer<typeof adminOpportunityFormSchema>;

export function readAdminOpportunityFormData(formData: FormData) {
  return {
    title: read(formData, "title"),
    description: read(formData, "description"),
    requirements: read(formData, "requirements"),
    documentation: read(formData, "documentation"),
    contractType: read(formData, "contractType"),
    opportunityType: read(formData, "opportunityType"),
    institutionName: read(formData, "institutionName"),
    educationLevel: read(formData, "educationLevel"),
    specialty: read(formData, "specialty"),
    province: read(formData, "province"),
    department: read(formData, "department"),
    locality: read(formData, "locality"),
    publishedAt: read(formData, "publishedAt"),
    closesAt: read(formData, "closesAt"),
    sourceId: read(formData, "sourceId"),
    sourceType: read(formData, "sourceType"),
    sourceName: read(formData, "sourceName"),
    sourceUrl: read(formData, "sourceUrl"),
  };
}

// ---------------------------------------------------------------------------
// Fuentes
// ---------------------------------------------------------------------------
export const sourceFormSchema = z.object({
  name: z.string().trim().min(2, "Indicá el nombre de la fuente.").max(140, "Máximo 140 caracteres."),
  url: httpUrlSchema("Ingresá una URL válida."),
  sourceType: z.enum(OPPORTUNITY_SOURCE_TYPES, "Indicá el tipo de fuente."),
  jurisdiction: z.string().trim().min(2, "Indicá la jurisdicción.").max(80, "Máximo 80 caracteres."),
  department: z.string().trim().max(80, "Máximo 80 caracteres.").optional().default(""),
  consultationMethod: z.string().trim().max(140, "Máximo 140 caracteres.").optional().default(""),
  reviewFrequency: z.string().trim().max(80, "Máximo 80 caracteres.").optional().default(""),
  isActive: z.boolean().default(true),
});

export type SourceFormInput = z.infer<typeof sourceFormSchema>;

export function readSourceFormData(formData: FormData): SourceFormInput {
  return {
    name: read(formData, "name"),
    url: read(formData, "url"),
    sourceType: read(formData, "sourceType") as SourceFormInput["sourceType"],
    jurisdiction: read(formData, "jurisdiction"),
    department: read(formData, "department"),
    consultationMethod: read(formData, "consultationMethod"),
    reviewFrequency: read(formData, "reviewFrequency"),
    isActive: formData.get("isActive") === "on",
  };
}

// ---------------------------------------------------------------------------
// Seguimiento personal
// ---------------------------------------------------------------------------
export const trackingFormSchema = z
  .object({
    status: z.enum(TRACKING_STATUSES, "Seleccioná un estado."),
    note: z.string().trim().max(2000, "Máximo 2000 caracteres.").optional().default(""),
    appliedAt: isoDateSchema.optional().or(z.literal("")).default(""),
    nextStepAt: isoDateSchema.optional().or(z.literal("")).default(""),
  })
  .refine((data) => !data.appliedAt || !data.nextStepAt || data.nextStepAt >= data.appliedAt, {
    message: "El próximo paso no puede ser anterior a la postulación.",
    path: ["nextStepAt"],
  });

export type TrackingFormInput = z.infer<typeof trackingFormSchema>;

export function readTrackingFormData(formData: FormData) {
  return {
    status: read(formData, "status"),
    note: read(formData, "note"),
    appliedAt: read(formData, "appliedAt"),
    nextStepAt: read(formData, "nextStepAt"),
  };
}

export function isTrackingStatus(value: string): value is TrackingStatusValue {
  return (TRACKING_STATUSES as readonly string[]).includes(value);
}

// ---------------------------------------------------------------------------
// Identificadores y acciones sobre una oportunidad
// ---------------------------------------------------------------------------
export const opportunityIdSchema = z.uuid("La oportunidad indicada no es válida.");

export const slugSchema = z
  .string()
  .trim()
  .max(120, "El identificador es demasiado largo.")
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "El identificador de la oportunidad no es válido.");

export const saveToggleSchema = z.object({
  opportunityId: opportunityIdSchema,
  slug: z.union([slugSchema, z.literal("")]).optional().default(""),
  intent: z.enum(["save", "unsave"]),
});

export const trackingIdentitySchema = z.object({
  opportunityId: opportunityIdSchema,
  slug: z.union([slugSchema, z.literal("")]).optional().default(""),
});

export const applyAdminActionSchema = z.object({
  id: opportunityIdSchema,
  action: z.enum(OPPORTUNITY_ADMIN_ACTIONS, "La acción indicada no es válida."),
});

export const opportunityFormIdSchema = z.union([z.uuid(), z.literal("")]);

export function readOpportunityIdentity(formData: FormData) {
  return {
    opportunityId: read(formData, "opportunityId"),
    slug: read(formData, "slug"),
  };
}

