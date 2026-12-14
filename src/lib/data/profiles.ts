import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, ProfileRow } from "@/types/database";
import type { ProfileInput } from "@/lib/validation/profile";
import { DataAccessError } from "./errors";

type Client = SupabaseClient<Database>;

export { DataAccessError };

/** Perfil del usuario autenticado. Devuelve null si todavía no existe. */
export async function getProfile(client: Client, userId: string): Promise<ProfileRow | null> {
  const { data, error } = await client.from("profiles").select("*").eq("id", userId).maybeSingle();

  if (error) {
    throw new DataAccessError("No pudimos cargar tu perfil profesional.", { cause: error });
  }
  return data;
}

/**
 * Crea o actualiza el perfil del usuario autenticado.
 * Usa upsert para tolerar proyectos donde el trigger de alta no esté aplicado.
 * RLS garantiza que solo se pueda escribir la fila cuyo id coincide con auth.uid().
 */
export async function saveProfile(
  client: Client,
  userId: string,
  email: string,
  values: ProfileInput,
): Promise<ProfileRow> {
  const { data, error } = await client
    .from("profiles")
    .upsert(
      {
        id: userId,
        email,
        first_name: values.firstName,
        last_name: values.lastName,
        phone: values.phone ? values.phone : null,
        province: values.province,
        department: values.department,
        locality: values.locality,
        education_level: values.educationLevel,
        specialty: values.specialty,
        professional_status: values.professionalStatus,
        bio: values.bio ? values.bio : null,
      },
      { onConflict: "id" },
    )
    .select("*")
    .single();

  if (error) {
    throw new DataAccessError("No pudimos guardar los cambios de tu perfil.", { cause: error });
  }
  return data;
}
