export interface AuthActionState {
  status: "idle" | "error" | "success";
  message: string;
  fieldErrors: Record<string, string>;
}

export const initialAuthState: AuthActionState = {
  status: "idle",
  message: "",
  fieldErrors: {},
};

/** Lee un campo de FormData como string limpio. */
export function readField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

/** Mensajes de error mostrados en /login según el parámetro `error`. */
export function getCallbackErrorMessage(error: string | null | undefined): string | null {
  switch (error) {
    case "enlace":
      return "El enlace no es válido o ya venció. Solicitá uno nuevo.";
    case "config":
      return "La autenticación con Supabase no está configurada en este entorno.";
    case "sesion":
      return "Iniciá sesión para continuar.";
    default:
      return null;
  }
}
