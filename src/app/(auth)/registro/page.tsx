import type { Metadata } from "next";
import { ConfigNotice } from "@/components/auth/config-notice";
import { RegisterForm } from "@/components/auth/register-form";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Crear cuenta",
  description: "Creá tu cuenta gratuita en DOCENTIA y empezá a ordenar tu carrera docente.",
};

export default function RegisterPage() {
  if (!isSupabaseConfigured()) {
    return <ConfigNotice />;
  }

  return <RegisterForm />;
}
