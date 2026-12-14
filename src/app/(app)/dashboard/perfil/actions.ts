"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth/session";
import { saveProfile } from "@/lib/data/profiles";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { toFieldErrors } from "@/lib/validation/errors";
import { profileSchema } from "@/lib/validation/profile";
import { readProfileFormData, type ProfileFormState } from "@/lib/validation/profile-form";

/**
 * Guarda el perfil profesional del usuario autenticado.
 *
 * Defensa en profundidad:
 *  1. Exige sesión válida en el servidor (getUser).
 *  2. Revalida todos los campos con Zod (no confía en el cliente).
 *  3. Solo escribe el perfil del usuario autenticado; RLS lo refuerza en PostgreSQL.
 */
export async function updateProfileAction(
  _prevState: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const user = await getCurrentUser();

  if (!user) {
    return {
      status: "error",
      message: "Tu sesión expiró. Volvé a iniciar sesión para guardar los cambios.",
      fieldErrors: {},
    };
  }

  const parsed = profileSchema.safeParse(readProfileFormData(formData));

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisá los campos marcados para continuar.",
      fieldErrors: toFieldErrors(parsed.error),
    };
  }

  try {
    const supabase = await createSupabaseServerClient();
    await saveProfile(supabase, user.id, user.email ?? "", parsed.data);
  } catch {
    return {
      status: "error",
      message: "No pudimos guardar los cambios. Intentá nuevamente en unos instantes.",
      fieldErrors: {},
    };
  }

  revalidatePath("/dashboard", "layout");

  return {
    status: "success",
    message: "Guardamos los cambios de tu perfil profesional.",
    fieldErrors: {},
  };
}
