import { twMerge } from "tailwind-merge";
import { clsx, type ClassValue } from "clsx";

/** Combina clases condicionales y resuelve conflictos de Tailwind. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Devuelve las iniciales de un nombre completo (máximo dos letras). */
export function getInitials(firstName?: string | null, lastName?: string | null) {
  const first = firstName?.trim().charAt(0) ?? "";
  const last = lastName?.trim().charAt(0) ?? "";
  return `${first}${last}`.toUpperCase() || "DD";
}

/** Formatea una fecha en español argentino, sin depender del locale del servidor. */
export function formatDate(value: string | Date, options?: Intl.DateTimeFormatOptions) {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "America/Argentina/Tucuman",
    ...options,
  }).format(date);
}

/** Normaliza un texto para búsquedas: minúsculas y sin acentos. */
export function normalizeText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/**
 * Genera un slug estable para URLs: minúsculas, sin acentos, solo letras,
 * números y guiones simples. Devuelve "" si el texto no aporta caracteres.
 */
export function slugify(value: string, maxLength = 80) {
  return normalizeText(value)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, maxLength)
    .replace(/-+$/g, "");
}
