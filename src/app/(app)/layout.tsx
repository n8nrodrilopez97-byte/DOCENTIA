import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getViewer } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getInitials } from "@/lib/utils";
import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { SetupRequired } from "@/components/dashboard/setup-required";
import type { SidebarProfile } from "@/components/dashboard/sidebar-content";

// Las pantallas privadas dependen de la sesión: nunca se prerenderizan ni se cachean.
export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: ReactNode }) {
  // Sin credenciales, se muestra una guía de configuración en lugar de un
  // bucle de redirecciones. El panel no expone datos ficticios.
  if (!isSupabaseConfigured()) {
    return <SetupRequired />;
  }

  const viewer = await getViewer();
  if (!viewer) {
    redirect("/login?error=sesion");
  }

  const firstName = viewer.profile?.first_name?.trim() ?? "";
  const lastName = viewer.profile?.last_name?.trim() ?? "";
  const displayName = `${firstName} ${lastName}`.trim() || "Completá tu perfil";

  const sidebarProfile: SidebarProfile = {
    displayName,
    email: viewer.email,
    initials: getInitials(firstName, lastName),
    completenessPercent: viewer.completeness?.percent ?? 0,
    isAdmin: viewer.isAdmin,
  };

  return (
    <div className="min-h-dvh bg-cream lg:pl-72">
      <AppSidebar profile={sidebarProfile} />
      <DashboardHeader profile={sidebarProfile} />
      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
    </div>
  );
}
