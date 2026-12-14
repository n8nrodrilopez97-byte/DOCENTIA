import type { Metadata } from "next";
import Link from "next/link";
import { KeyRound } from "lucide-react";
import { ConfigNotice } from "@/components/auth/config-notice";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { getCurrentUser } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Nueva contraseña",
  description: "Definí una contraseña nueva para tu cuenta DOCENTIA.",
};

export default async function ResetPasswordPage() {
  if (!isSupabaseConfigured()) {
    return <ConfigNotice />;
  }

  // El enlace de recuperación abre una sesión temporal. Sin sesión, el
  // formulario no tendría sentido: se ofrece solicitarlo de nuevo.
  const user = await getCurrentUser();

  if (!user) {
    return (
      <div>
        <span className="flex size-12 items-center justify-center rounded-full bg-terracotta-tint text-terracotta-deep">
          <KeyRound className="size-6" />
        </span>
        <h1 className="mt-5 font-display text-3xl leading-tight text-ink">El enlace no es válido o venció</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Para cambiar tu contraseña necesitás abrir el enlace que enviamos a tu correo. Los enlaces tienen una
          vigencia limitada y solo pueden usarse una vez.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/recuperar"
            className="inline-flex h-10 items-center justify-center rounded-md bg-forest px-4 text-sm font-medium text-white hover:bg-forest-deep"
          >
            Solicitar un enlace nuevo
          </Link>
          <Link
            href="/login"
            className="inline-flex h-10 items-center justify-center rounded-md border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-cream-tint"
          >
            Volver a iniciar sesión
          </Link>
        </div>
      </div>
    );
  }

  return <ResetPasswordForm />;
}
