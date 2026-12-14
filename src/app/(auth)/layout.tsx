import type { ReactNode } from "react";
import { AuthShell } from "@/components/auth/auth-shell";

// La disponibilidad de Supabase y la sesión se evalúan en cada petición.
export const dynamic = "force-dynamic";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return <AuthShell>{children}</AuthShell>;
}
