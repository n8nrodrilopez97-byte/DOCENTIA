import type { Metadata } from "next";
import { ConfigNotice } from "@/components/auth/config-notice";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Recuperar contraseña",
  description: "Solicitá un enlace para restablecer la contraseña de tu cuenta DOCENTIA.",
};

export default function ForgotPasswordPage() {
  if (!isSupabaseConfigured()) {
    return <ConfigNotice />;
  }

  return <ForgotPasswordForm />;
}
