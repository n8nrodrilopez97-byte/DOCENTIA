import type { ProfileRow } from "@/types/database";

/**
 * Completitud del perfil profesional.
 *
 * El cálculo vive en la capa de dominio (no en componentes visuales) para
 * poder reutilizarlo en el dashboard, el perfil y las alertas.
 */

export interface ProfileCompletenessField {
  key: keyof ProfileRow;
  label: string;
  required: boolean;
  /** Ruta del formulario donde se completa el campo. */
  href: string;
}

export const PROFILE_COMPLETENESS_FIELDS = [
  { key: "first_name", label: "Nombre", required: true, href: "/dashboard/perfil" },
  { key: "last_name", label: "Apellido", required: true, href: "/dashboard/perfil" },
  { key: "phone", label: "Teléfono de contacto", required: false, href: "/dashboard/perfil" },
  { key: "province", label: "Provincia", required: true, href: "/dashboard/perfil" },
  { key: "department", label: "Departamento", required: true, href: "/dashboard/perfil" },
  { key: "locality", label: "Localidad", required: true, href: "/dashboard/perfil" },
  { key: "education_level", label: "Nivel educativo", required: true, href: "/dashboard/perfil" },
  { key: "specialty", label: "Especialidad", required: true, href: "/dashboard/perfil" },
  { key: "professional_status", label: "Situación profesional", required: true, href: "/dashboard/perfil" },
  { key: "bio", label: "Biografía profesional", required: false, href: "/dashboard/perfil" },
] as const satisfies readonly ProfileCompletenessField[];

/** Claves de perfil que participan del cálculo de completitud. */
export type CompletenessProfileKey = (typeof PROFILE_COMPLETENESS_FIELDS)[number]["key"];

export type CompletenessProfile = Pick<ProfileRow, CompletenessProfileKey>;

export interface ProfileCompleteness {
  /** Porcentaje 0-100 ponderado sobre los campos completados. */
  percent: number;
  completed: number;
  total: number;
  missing: { key: string; label: string; href: string; required: boolean }[];
  isComplete: boolean;
}

function hasValue(value: unknown): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === "string") return value.trim().length > 0;
  return true;
}

export function calculateProfileCompleteness(profile: CompletenessProfile): ProfileCompleteness {
  const total = PROFILE_COMPLETENESS_FIELDS.length;
  const missing = PROFILE_COMPLETENESS_FIELDS.filter((field) => !hasValue(profile[field.key])).map((field) => ({
    key: field.key as string,
    label: field.label,
    href: field.href,
    required: field.required,
  }));

  const completed = total - missing.length;
  const percent = Math.round((completed / total) * 100);

  return {
    percent,
    completed,
    total,
    missing,
    isComplete: missing.filter((item) => item.required).length === 0,
  };
}
