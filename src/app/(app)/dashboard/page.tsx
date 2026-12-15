import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { DashboardOverview } from "@/components/dashboard/dashboard-overview";
import { getViewer } from "@/lib/auth/session";
import { listRecentOpportunities } from "@/lib/data/opportunities";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { calculateProfileCompleteness, type CompletenessProfile } from "@/lib/services/profile-completeness";

export const metadata: Metadata = {
  title: "Panel docente",
  description: "Resumen de tu perfil, tu cuenta y las novedades de DOCENTIA.",
};

const EMPTY_PROFILE: CompletenessProfile = {
  first_name: "",
  last_name: "",
  phone: null,
  province: "Tucumán",
  department: "",
  locality: "",
  education_level: "",
  specialty: "",
  professional_status: "",
  bio: null,
};

/**
 * Página contenedora: resuelve sesión, perfil y oportunidades reales.
 * La presentación vive en DashboardOverview (capa visual sin acceso a datos).
 */
export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ bienvenida?: string; clave?: string; acceso?: string }>;
}) {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");

  const params = await searchParams;

  // Oportunidades reales: si la tabla aún no tiene registros, se muestra un
  // estado vacío honesto (no se cargan datos de ejemplo).
  let opportunities: { items: Awaited<ReturnType<typeof listRecentOpportunities>>["items"]; failed: boolean } = {
    items: [],
    failed: false,
  };
  try {
    const supabase = await createSupabaseServerClient();
    opportunities = await listRecentOpportunities(supabase, 4);
  } catch {
    opportunities = { items: [], failed: true };
  }

  return (
    <DashboardOverview
      profile={viewer.profile}
      email={viewer.email}
      completeness={viewer.completeness ?? calculateProfileCompleteness(EMPTY_PROFILE)}
      opportunities={opportunities.items}
      opportunitiesFailed={opportunities.failed}
      banners={{
        welcome: Boolean(params.bienvenida),
        passwordUpdated: params.clave === "actualizada",
        adminDenied: params.acceso === "admin",
      }}
    />
  );
}
