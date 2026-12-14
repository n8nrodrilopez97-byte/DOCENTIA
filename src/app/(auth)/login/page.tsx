import type { Metadata } from "next";
import { ConfigNotice } from "@/components/auth/config-notice";
import { LoginForm } from "@/components/auth/login-form";
import { getCallbackErrorMessage } from "@/lib/auth/auth-state";
import { safeNextPath } from "@/lib/auth/redirect";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Ingresar",
  description: "Ingresá a tu cuenta de DOCENTIA.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;

  if (!isSupabaseConfigured()) {
    return <ConfigNotice />;
  }

  return <LoginForm next={safeNextPath(params.next)} initialMessage={getCallbackErrorMessage(params.error)} />;
}
