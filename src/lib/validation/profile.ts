import { z } from "zod";
import {
  DEFAULT_PROVINCE,
  EDUCATION_LEVELS,
  PROFESSIONAL_STATUSES,
  PROVINCES,
  TUCUMAN_DEPARTMENTS,
} from "@/lib/domain/education";

export const PROFILE_LIMITS = {
  bioMax: 1200,
  phoneMax: 30,
  specialtyMax: 80,
  localityMax: 80,
} as const;

const phoneSchema = z
  .string()
  .trim()
  .max(PROFILE_LIMITS.phoneMax, `El teléfono no puede superar los ${PROFILE_LIMITS.phoneMax} caracteres.`)
  .regex(/^[0-9+()\s.-]*$/, "El teléfono solo puede contener números, espacios, guiones, paréntesis o el signo +.")
  .refine((value) => value === "" || value.replace(/\D/g, "").length >= 6, {
    message: "Ingresá un teléfono válido (al menos 6 dígitos).",
  });

/**
 * Esquema del perfil profesional docente.
 * `email` no se edita aquí: se sincroniza desde Supabase Auth y es de solo lectura.
 */
export const profileSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(2, "Ingresá tu nombre (mínimo 2 caracteres).")
    .max(60, "El nombre no puede superar los 60 caracteres.")
    .regex(/^[\p{L}\s'.-]+$/u, "El nombre solo puede contener letras, espacios, apóstrofes o guiones."),
  lastName: z
    .string()
    .trim()
    .min(2, "Ingresá tu apellido (mínimo 2 caracteres).")
    .max(60, "El apellido no puede superar los 60 caracteres.")
    .regex(/^[\p{L}\s'.-]+$/u, "El apellido solo puede contener letras, espacios, apóstrofes o guiones."),
  phone: phoneSchema.optional().default(""),
  province: z
    .string()
    .trim()
    .refine((value) => (PROVINCES as readonly string[]).includes(value), {
      message: "Seleccioná tu provincia.",
    })
    .default(DEFAULT_PROVINCE),
  department: z
    .string()
    .trim()
    .refine((value) => (TUCUMAN_DEPARTMENTS as readonly string[]).includes(value), {
      message: "Seleccioná tu departamento.",
    }),
  locality: z
    .string()
    .trim()
    .min(2, "Ingresá tu localidad.")
    .max(PROFILE_LIMITS.localityMax, `La localidad no puede superar los ${PROFILE_LIMITS.localityMax} caracteres.`),
  educationLevel: z
    .string()
    .trim()
    .refine((value) => (EDUCATION_LEVELS as readonly string[]).includes(value), {
      message: "Seleccioná tu nivel educativo.",
    }),
  specialty: z
    .string()
    .trim()
    .min(2, "Ingresá tu especialidad o área de enseñanza.")
    .max(PROFILE_LIMITS.specialtyMax, `La especialidad no puede superar los ${PROFILE_LIMITS.specialtyMax} caracteres.`),
  professionalStatus: z
    .string()
    .trim()
    .refine((value) => (PROFESSIONAL_STATUSES as readonly string[]).includes(value), {
      message: "Seleccioná tu situación profesional.",
    }),
  bio: z
    .string()
    .trim()
    .max(PROFILE_LIMITS.bioMax, `La biografía no puede superar los ${PROFILE_LIMITS.bioMax} caracteres.`)
    .optional()
    .default(""),
});

export type ProfileInput = z.infer<typeof profileSchema>;

/** Convierte una fila de la base a los valores del formulario. */
export function profileToFormValues(profile: {
  first_name: string;
  last_name: string;
  phone: string | null;
  province: string;
  department: string;
  locality: string;
  education_level: string;
  specialty: string;
  professional_status: string;
  bio: string | null;
}): ProfileInput {
  return {
    firstName: profile.first_name ?? "",
    lastName: profile.last_name ?? "",
    phone: profile.phone ?? "",
    province: profile.province || DEFAULT_PROVINCE,
    department: profile.department ?? "",
    locality: profile.locality ?? "",
    educationLevel: profile.education_level ?? "",
    specialty: profile.specialty ?? "",
    professionalStatus: profile.professional_status ?? "",
    bio: profile.bio ?? "",
  };
}
