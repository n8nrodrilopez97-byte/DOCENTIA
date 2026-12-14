/**
 * Configuración pública de Supabase.
 *
 * Solo se leen variables NEXT_PUBLIC_* (URL del proyecto y anon key), que son
 * valores públicos por diseño. La service role key nunca se expone con ese
 * prefijo y no se utiliza en este incremento.
 */

const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
const rawAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";

export const SUPABASE_URL = rawUrl.replace(/\/+$/, "");
export const SUPABASE_ANON_KEY = rawAnonKey;

/** Indica si las credenciales públicas de Supabase están presentes y son plausibles. */
export function isSupabaseConfigured(): boolean {
  return /^https?:\/\//i.test(SUPABASE_URL) && SUPABASE_ANON_KEY.length > 20;
}

export class SupabaseNotConfiguredError extends Error {
  constructor() {
    super(
      "Supabase no está configurado. Definí NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY en .env.local.",
    );
    this.name = "SupabaseNotConfiguredError";
  }
}

/** Devuelve las credenciales o lanza un error explícito si faltan. */
export function getSupabaseConfig(): { url: string; anonKey: string } {
  if (!isSupabaseConfigured()) {
    throw new SupabaseNotConfiguredError();
  }
  return { url: SUPABASE_URL, anonKey: SUPABASE_ANON_KEY };
}

/** URL pública del sitio, usada para construir enlaces de email. */
export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  return "http://localhost:3000";
}
