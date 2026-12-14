/**
 * Traducción de errores de Supabase Auth a mensajes claros en español.
 * Nunca se muestra el mensaje técnico original al usuario final.
 */
export function translateAuthError(message?: string | null): string {
  if (!message) {
    return "No pudimos completar la operación. Intentá nuevamente en unos instantes.";
  }

  const normalized = message.toLowerCase();

  if (normalized.includes("invalid login credentials")) {
    return "El correo o la contraseña no son correctos.";
  }
  if (normalized.includes("email not confirmed")) {
    return "Tu correo todavía no está confirmado. Revisá tu bandeja de entrada y la carpeta de spam.";
  }
  if (normalized.includes("user already registered") || normalized.includes("already been registered")) {
    return "Ya existe una cuenta con ese correo. Probá iniciar sesión o recuperar tu contraseña.";
  }
  if (normalized.includes("password should be") || normalized.includes("weak password")) {
    return "La contraseña no cumple con los requisitos mínimos de seguridad.";
  }
  if (
    normalized.includes("rate limit") ||
    normalized.includes("security purposes") ||
    normalized.includes("too many requests")
  ) {
    return "Hiciste demasiados intentos. Esperá unos minutos antes de volver a intentarlo.";
  }
  if (normalized.includes("invalid email") || normalized.includes("unable to validate email")) {
    return "El correo electrónico no es válido.";
  }
  if (normalized.includes("signup requires a valid password")) {
    return "Ingresá una contraseña válida para crear la cuenta.";
  }
  if (normalized.includes("auth session missing") || normalized.includes("session not found")) {
    return "Tu sesión expiró. Volvé a iniciar sesión para continuar.";
  }
  if (normalized.includes("email address not authorized")) {
    return "El envío de correos no está habilitado en este proyecto de Supabase.";
  }

  return "No pudimos completar la operación. Intentá nuevamente en unos instantes.";
}
