import type { ZodError } from "zod";

export type FieldErrors = Record<string, string>;

/** Convierte los errores de Zod en un mapa { campo: primer mensaje }. */
export function toFieldErrors(error: ZodError): FieldErrors {
  const result: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.map(String).join(".") : "_form";
    if (!result[key]) result[key] = issue.message;
  }
  return result;
}

/** Primer mensaje de error legible de un ZodError. */
export function firstErrorMessage(error: ZodError, fallback = "Revisá los datos ingresados."): string {
  return error.issues[0]?.message ?? fallback;
}
