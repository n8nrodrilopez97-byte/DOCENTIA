import { z } from "zod";
import type { OpportunitySourceType, OpportunityStatus, OpportunityType } from "@/types/database";

/**
 * Dominio del módulo de oportunidades laborales.
 *
 * Define el contrato del catálogo (tipos, estados, origen, verificación y
 * vigencia). El catálogo público, los guardados, el seguimiento y el panel
 * administrativo consumen estas reglas; la validación de formularios vive en
 * `lib/validation/opportunity.ts`.
 */

export const OPPORTUNITY_TYPES = [
  "cargo_docente",
  "horas_catedra",
  "suplencia",
  "convocatoria",
  "institucion_privada",
  "clases_particulares",
  "taller_proyecto",
] as const satisfies readonly OpportunityType[];

export const OPPORTUNITY_TYPE_LABELS: Record<OpportunityType, string> = {
  cargo_docente: "Cargo docente",
  horas_catedra: "Horas cátedra",
  suplencia: "Suplencia",
  convocatoria: "Convocatoria",
  institucion_privada: "Institución privada",
  clases_particulares: "Clases particulares",
  taller_proyecto: "Taller o proyecto educativo",
};

export const OPPORTUNITY_STATUSES = [
  "pendiente_revision",
  "publicada",
  "actualizada",
  "vencida",
  "cerrada",
  "rechazada",
] as const satisfies readonly OpportunityStatus[];

export const OPPORTUNITY_STATUS_LABELS: Record<OpportunityStatus, string> = {
  pendiente_revision: "Pendiente de revisión",
  publicada: "Publicada",
  actualizada: "Actualizada",
  vencida: "Vencida",
  cerrada: "Cerrada",
  rechazada: "Rechazada",
};

/** Estados visibles para el docente en el catálogo público. */
export const PUBLIC_OPPORTUNITY_STATUSES = ["publicada", "actualizada"] as const satisfies readonly OpportunityStatus[];

/** Acciones administrativas disponibles sobre una oportunidad. */
export const OPPORTUNITY_ADMIN_ACTIONS = ["publicar", "rechazar", "actualizar", "cerrar", "vencer"] as const;

export type OpportunityAdminAction = (typeof OPPORTUNITY_ADMIN_ACTIONS)[number];

export const OPPORTUNITY_ADMIN_ACTION_LABELS: Record<OpportunityAdminAction, string> = {
  publicar: "Publicar",
  rechazar: "Rechazar",
  actualizar: "Marcar como actualizada",
  cerrar: "Cerrar",
  vencer: "Marcar vencida",
};

/** Estado resultante de cada acción administrativa. */
export function statusForAdminAction(action: OpportunityAdminAction): OpportunityStatus {
  switch (action) {
    case "publicar":
      return "publicada";
    case "actualizar":
      return "actualizada";
    case "rechazar":
      return "rechazada";
    case "cerrar":
      return "cerrada";
    case "vencer":
      return "vencida";
  }
}

/** Transiciones editoriales habilitadas desde cada estado. */
export function getAllowedAdminActions(status: OpportunityStatus): OpportunityAdminAction[] {
  switch (status) {
    case "pendiente_revision":
      return ["publicar", "rechazar"];
    case "publicada":
    case "actualizada":
      return ["actualizar", "cerrar", "vencer"];
    case "vencida":
    case "cerrada":
    case "rechazada":
      return ["publicar"];
  }
}

/** Estados del seguimiento personal de una postulación (nunca enviados por DOCENTIA). */
export const TRACKING_STATUSES = [
  "me_interesa",
  "preparando_documentacion",
  "postulacion_realizada",
  "en_proceso",
  "finalizada",
] as const;

export type TrackingStatusValue = (typeof TRACKING_STATUSES)[number];

export const TRACKING_STATUS_LABELS: Record<TrackingStatusValue, string> = {
  me_interesa: "Me interesa",
  preparando_documentacion: "Preparando documentación",
  postulacion_realizada: "Postulación realizada",
  en_proceso: "En proceso",
  finalizada: "Finalizada",
};

export const TRACKING_STATUS_TONES: Record<TrackingStatusValue, OpportunityBadgeTone> = {
  me_interesa: "warning",
  preparando_documentacion: "accent",
  postulacion_realizada: "default",
  en_proceso: "default",
  finalizada: "success",
};

/** Fecha actual (AAAA-MM-DD) en la zona horaria de Tucumán. */
export function getTodayInTucuman(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Argentina/Tucuman",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export type OpportunityVigencyState = "abierta" | "por_cerrar" | "sin_fecha" | "vencida" | "cerrada";

export interface OpportunityVigency {
  state: OpportunityVigencyState;
  label: string;
  tone: OpportunityBadgeTone;
  isOpen: boolean;
}

/**
 * Vigencia real de una oportunidad, calculada por fecha de cierre en hora de
 * Tucumán. Una oportunidad vencida nunca se reporta como vigente, aunque su
 * estado en la base todavía no haya sido actualizado por un administrador.
 */
export function getOpportunityVigency(
  opportunity: { status: OpportunityStatus; closes_at?: string | null },
  now: Date = new Date(),
): OpportunityVigency {
  const status = opportunity.status;

  if (status === "vencida") {
    return { state: "vencida", label: "Vencida", tone: "neutral", isOpen: false };
  }
  if (status === "cerrada") {
    return { state: "cerrada", label: "Cerrada", tone: "neutral", isOpen: false };
  }
  if (!(PUBLIC_OPPORTUNITY_STATUSES as readonly string[]).includes(status)) {
    return { state: "cerrada", label: OPPORTUNITY_STATUS_LABELS[status], tone: "neutral", isOpen: false };
  }

  if (!opportunity.closes_at) {
    return { state: "sin_fecha", label: "Vigente", tone: "success", isOpen: true };
  }

  const today = getTodayInTucuman(now);
  if (opportunity.closes_at < today) {
    return { state: "vencida", label: "Vencida", tone: "neutral", isOpen: false };
  }

  const closing = new Date(`${opportunity.closes_at}T00:00:00Z`).getTime();
  const todayUtc = new Date(`${today}T00:00:00Z`).getTime();
  const daysLeft = Math.round((closing - todayUtc) / 86_400_000);
  if (daysLeft <= 7) {
    return { state: "por_cerrar", label: "Vence pronto", tone: "warning", isOpen: true };
  }

  return { state: "abierta", label: "Vigente", tone: "success", isOpen: true };
}

export const OPPORTUNITY_SOURCE_TYPES = [
  "oficial",
  "institucion_privada",
  "particular",
  "comunidad",
] as const satisfies readonly OpportunitySourceType[];

export const OPPORTUNITY_SOURCE_TYPE_LABELS: Record<OpportunitySourceType, string> = {
  oficial: "Fuente oficial",
  institucion_privada: "Institución privada",
  particular: "Publicación particular",
  comunidad: "Publicación comunitaria",
};

/**
 * Regla de negocio: solo el contenido con origen oficial puede presentarse
 * como convocatoria oficial. Las publicaciones comunitarias nunca se
 * etiquetan como oficiales, aunque hayan sido verificadas.
 */
export function isOfficialSource(sourceType: OpportunitySourceType): boolean {
  return sourceType === "oficial";
}

export type OpportunityBadgeTone = "default" | "accent" | "neutral" | "success" | "warning" | "danger";

export function getOpportunityStatusTone(status: OpportunityStatus): OpportunityBadgeTone {
  switch (status) {
    case "publicada":
      return "success";
    case "actualizada":
      return "default";
    case "pendiente_revision":
      return "warning";
    case "vencida":
      return "neutral";
    case "cerrada":
      return "neutral";
    case "rechazada":
      return "danger";
  }
}

/** Una oportunidad está abierta si su estado es público y no superó el cierre. */
export function isOpportunityOpen(
  opportunity: { status: OpportunityStatus; closes_at?: string | null },
  now: Date = new Date(),
): boolean {
  return getOpportunityVigency(opportunity, now).isOpen;
}

/** Estados que pueden mostrarse en el catálogo público. */
export function isPublicOpportunity(opportunity: { status: OpportunityStatus }): boolean {
  return (PUBLIC_OPPORTUNITY_STATUSES as readonly string[]).includes(opportunity.status);
}

export interface VerificationInfo {
  label: string;
  tone: OpportunityBadgeTone;
  isVerified: boolean;
}

/**
 * Verificación editorial: una publicación solo se reporta como verificada si
 * además conserva la fecha de la última revisión contra su fuente.
 */
export function getVerificationInfo(opportunity: {
  is_verified: boolean;
  last_verified_at?: string | null;
}): VerificationInfo {
  const isVerified = opportunity.is_verified && Boolean(opportunity.last_verified_at);
  return isVerified
    ? { label: "Verificada", tone: "success", isVerified }
    : { label: "Sin verificar", tone: "warning", isVerified };
}

export const isoDateSchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Usá el formato AAAA-MM-DD.")
  .refine((value) => !Number.isNaN(new Date(`${value}T00:00:00Z`).getTime()), "La fecha no es válida.");

export const isoDateTimeSchema = z
  .string()
  .trim()
  .refine((value) => !Number.isNaN(new Date(value).getTime()), "La fecha y hora no son válidas.");

const httpUrlSchema = (message: string) =>
  z
    .url(message)
    .refine((value) => /^https?:\/\//i.test(value), "El enlace debe comenzar con http:// o https://.");

/** Contrato de creación/edición de una oportunidad (panel administrativo). */
export const opportunitySchema = z
  .object({
    title: z.string().trim().min(5, "El título debe tener al menos 5 caracteres.").max(140, "Máximo 140 caracteres."),
    description: z
      .string()
      .trim()
      .min(20, "La descripción debe tener al menos 20 caracteres.")
      .max(5000, "Máximo 5000 caracteres."),
    opportunityType: z.enum(OPPORTUNITY_TYPES, "Seleccioná un tipo de oportunidad."),
    institutionName: z.string().trim().max(140).optional().default(""),
    educationLevel: z.string().trim().max(60).optional().default(""),
    specialty: z.string().trim().max(80).optional().default(""),
    province: z.string().trim().min(2, "Indicá la provincia.").default("Tucumán"),
    department: z.string().trim().max(80).optional().default(""),
    locality: z.string().trim().max(80).optional().default(""),
    publishedAt: isoDateSchema,
    closesAt: isoDateSchema.optional().or(z.literal("")).default(""),
    contractType: z.string().trim().max(100, "Máximo 100 caracteres.").optional().default(""),
    requirements: z.string().trim().max(5000, "Máximo 5000 caracteres.").optional().default(""),
    documentation: z.string().trim().max(3000, "Máximo 3000 caracteres.").optional().default(""),
    sourceType: z.enum(OPPORTUNITY_SOURCE_TYPES, "Indicá el origen de la información."),
    sourceName: z.string().trim().min(2, "Indicá la fuente.").max(140, "Máximo 140 caracteres."),
    sourceUrl: httpUrlSchema("Ingresá una URL válida de la fuente original."),
    status: z.enum(OPPORTUNITY_STATUSES).default("pendiente_revision"),
    isVerified: z.boolean().default(false),
    lastVerifiedAt: isoDateTimeSchema.optional().nullable().default(null),
  })
  .refine((data) => !data.closesAt || data.closesAt >= data.publishedAt, {
    message: "La fecha de cierre no puede ser anterior a la publicación.",
    path: ["closesAt"],
  })
  .refine((data) => !data.isVerified || Boolean(data.lastVerifiedAt), {
    message: "Una oportunidad verificada debe registrar la fecha de verificación.",
    path: ["lastVerifiedAt"],
  })
  .refine(
    (data) =>
      data.sourceType !== "oficial" ||
      (data.status !== "publicada" && data.status !== "actualizada") ||
      Boolean(data.sourceUrl),
    {
      message: "Las oportunidades oficiales publicadas deben conservar el enlace de origen.",
      path: ["sourceUrl"],
    },
  );

export type OpportunityInput = z.infer<typeof opportunitySchema>;

/** Filtros del catálogo (búsqueda por texto, ubicación, nivel, tipo y estado). */
export const opportunityFiltersSchema = z.object({
  q: z.string().trim().max(120).optional().default(""),
  province: z.string().trim().max(80).optional().default(""),
  department: z.string().trim().max(80).optional().default(""),
  locality: z.string().trim().max(80).optional().default(""),
  educationLevel: z.string().trim().max(60).optional().default(""),
  specialty: z.string().trim().max(80).optional().default(""),
  types: z.array(z.enum(OPPORTUNITY_TYPES)).optional().default([]),
  onlyOpen: z.coerce.boolean().optional().default(true),
  page: z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(50).optional().default(12),
});

export type OpportunityFilters = z.infer<typeof opportunityFiltersSchema>;

/** Proyección pública de una oportunidad: sin datos internos de administración. */
export interface PublicOpportunity {
  id: string;
  title: string;
  summary: string;
  opportunityType: OpportunityType;
  institutionName: string | null;
  educationLevel: string | null;
  specialty: string | null;
  province: string;
  department: string | null;
  locality: string | null;
  publishedAt: string;
  closesAt: string | null;
  sourceType: OpportunitySourceType;
  sourceName: string;
  sourceUrl: string;
  status: OpportunityStatus;
  isVerified: boolean;
  isOpen: boolean;
}
