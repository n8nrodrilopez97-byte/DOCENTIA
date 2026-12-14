import { cache } from "react";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/data/profiles";
import { isUserAdmin } from "@/lib/data/opportunities";
import { calculateProfileCompleteness, type ProfileCompleteness } from "@/lib/services/profile-completeness";
import type { ProfileRow } from "@/types/database";

export interface Viewer {
  userId: string;
  email: string;
  profile: ProfileRow | null;
  completeness: ProfileCompleteness | null;
  isAdmin: boolean;
}

/**
 * Usuario autenticado de la petición actual. Valida el JWT contra Supabase
 * (no confía únicamente en la cookie) y devuelve null si no hay sesión.
 */
export const getCurrentUser = cache(async () => {
  if (!isSupabaseConfigured()) return null;

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.getUser();
    if (error) return null;
    return data.user;
  } catch {
    return null;
  }
});

/** Exige sesión activa. Si no existe, redirige al login conservando el destino. */
export async function requireUser(nextPath: string) {
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }
  return user;
}

/** Datos del docente para las pantallas privadas (perfil + completitud). */
export const getViewer = cache(async (): Promise<Viewer | null> => {
  const user = await getCurrentUser();
  if (!user) return null;

  let profile: ProfileRow | null = null;
  let isAdmin = false;

  try {
    const supabase = await createSupabaseServerClient();
    profile = await getProfile(supabase, user.id);
    // El rol se consulta en la base; nunca se acepta un rol enviado por el cliente.
    isAdmin = await isUserAdmin(supabase, user.id);
  } catch {
    profile = null;
    isAdmin = false;
  }

  return {
    userId: user.id,
    email: user.email ?? profile?.email ?? "",
    profile,
    completeness: profile ? calculateProfileCompleteness(profile) : null,
    isAdmin,
  };
});

/**
 * Exige sesión activa y rol administrativo verificado en la base.
 * Si no hay sesión redirige al login; si el rol falta, vuelve al panel docente.
 */
export async function requireAdmin(nextPath: string) {
  const user = await requireUser(nextPath);
  const supabase = await createSupabaseServerClient();
  const isAdmin = await isUserAdmin(supabase, user.id);

  if (!isAdmin) {
    redirect("/dashboard?acceso=admin");
  }
  return user;
}
