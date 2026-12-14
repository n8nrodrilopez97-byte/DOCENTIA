"use server";

import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { toFieldErrors } from "@/lib/validation/errors";
import {
  forgotPasswordSchema,
  signInSchema,
  signUpSchema,
  updatePasswordSchema,
} from "@/lib/validation/auth";
import type { AuthActionState } from "./auth-state";
import { readField } from "./auth-state";
import { translateAuthError } from "./errors";
import { getRequestOrigin } from "./origin";
import { safeNextPath } from "./redirect";

const NOT_CONFIGURED_MESSAGE =
  "La autenticación todavía no está configurada. Completá las variables de Supabase indicadas en .env.example.";

// ---------------------------------------------------------------------------
// Registro
// ---------------------------------------------------------------------------
export async function signUpAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return { status: "error", message: NOT_CONFIGURED_MESSAGE, fieldErrors: {} };
  }

  const parsed = signUpSchema.safeParse({
    firstName: readField(formData, "firstName"),
    lastName: readField(formData, "lastName"),
    email: readField(formData, "email"),
    password: readField(formData, "password"),
    confirmPassword: readField(formData, "confirmPassword"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisá los campos marcados para continuar.",
      fieldErrors: toFieldErrors(parsed.error),
    };
  }

  const supabase = await createSupabaseServerClient();
  const origin = await getRequestOrigin();

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        first_name: parsed.data.firstName,
        last_name: parsed.data.lastName,
      },
      emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent("/dashboard")}`,
    },
  });

  if (error) {
    return { status: "error", message: translateAuthError(error.message), fieldErrors: {} };
  }

  // Si el proyecto exige confirmación por correo, no hay sesión todavía.
  if (!data.session) {
    return {
      status: "success",
      message:
        "Creamos tu cuenta. Te enviamos un correo para confirmar tu dirección; al confirmarlo vas a poder ingresar a DOCENTIA.",
      fieldErrors: {},
    };
  }

  redirect("/dashboard?bienvenida=1");
}

// ---------------------------------------------------------------------------
// Inicio de sesión
// ---------------------------------------------------------------------------
export async function signInAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return { status: "error", message: NOT_CONFIGURED_MESSAGE, fieldErrors: {} };
  }

  const parsed = signInSchema.safeParse({
    email: readField(formData, "email"),
    password: readField(formData, "password"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisá los campos marcados para continuar.",
      fieldErrors: toFieldErrors(parsed.error),
    };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return { status: "error", message: translateAuthError(error.message), fieldErrors: {} };
  }

  redirect(safeNextPath(readField(formData, "next")));
}

// ---------------------------------------------------------------------------
// Recuperación de contraseña
// ---------------------------------------------------------------------------
export async function forgotPasswordAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return { status: "error", message: NOT_CONFIGURED_MESSAGE, fieldErrors: {} };
  }

  const parsed = forgotPasswordSchema.safeParse({ email: readField(formData, "email") });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisá el correo ingresado.",
      fieldErrors: toFieldErrors(parsed.error),
    };
  }

  const supabase = await createSupabaseServerClient();
  const origin = await getRequestOrigin();

  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${origin}/auth/callback?next=${encodeURIComponent("/actualizar-password")}`,
  });

  if (error) {
    return { status: "error", message: translateAuthError(error.message), fieldErrors: {} };
  }

  // Respuesta uniforme: no revela si el correo está registrado.
  return {
    status: "success",
    message:
      "Si el correo está registrado, vas a recibir un enlace para restablecer tu contraseña. Revisá también la carpeta de spam.",
    fieldErrors: {},
  };
}

// ---------------------------------------------------------------------------
// Actualización de contraseña (desde el enlace de recuperación)
// ---------------------------------------------------------------------------
export async function updatePasswordAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return { status: "error", message: NOT_CONFIGURED_MESSAGE, fieldErrors: {} };
  }

  const parsed = updatePasswordSchema.safeParse({
    password: readField(formData, "password"),
    confirmPassword: readField(formData, "confirmPassword"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisá los campos marcados para continuar.",
      fieldErrors: toFieldErrors(parsed.error),
    };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      status: "error",
      message: "Tu sesión expiró o el enlace no es válido. Solicitá un nuevo correo de recuperación.",
      fieldErrors: {},
    };
  }

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });

  if (error) {
    return { status: "error", message: translateAuthError(error.message), fieldErrors: {} };
  }

  redirect("/dashboard?clave=actualizada");
}

// ---------------------------------------------------------------------------
// Envío de enlace de cambio de contraseña desde Configuración
// ---------------------------------------------------------------------------
export async function sendPasswordResetLinkAction(): Promise<void> {
  if (!isSupabaseConfigured()) {
    redirect("/login?error=config");
  }

  const { getCurrentUser } = await import("./session");
  const user = await getCurrentUser();
  if (!user?.email) {
    redirect("/login?error=sesion");
  }

  let failed = false;
  try {
    const supabase = await createSupabaseServerClient();
    const origin = await getRequestOrigin();
    const { error } = await supabase.auth.resetPasswordForEmail(user.email, {
      redirectTo: `${origin}/auth/callback?next=${encodeURIComponent("/actualizar-password")}`,
    });
    failed = Boolean(error);
  } catch {
    failed = true;
  }

  redirect(failed ? "/dashboard/configuracion?enlace=error" : "/dashboard/configuracion?enlace=enviado");
}

// ---------------------------------------------------------------------------
// Cierre de sesión
// ---------------------------------------------------------------------------
export async function signOutAction(): Promise<void> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      await supabase.auth.signOut();
    } catch {
      // Si el cierre remoto falla, se redirige igual: el usuario puede
      // volver a iniciar sesión y la cookie se descarta en el próximo acceso.
    }
  }
  redirect("/");
}
