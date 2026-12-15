import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Info } from "lucide-react";
import { AdminOpportunityForm } from "@/components/admin/admin-opportunity-form";
import { EMPTY_ADMIN_OPPORTUNITY_FORM } from "@/components/admin/form-values";
import { PageHeader } from "@/components/dashboard/page-header";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { listSources } from "@/lib/data/opportunities";
import { getTodayInTucuman } from "@/lib/domain/opportunities";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Nueva oportunidad",
  description: "Carga manual de una oportunidad con fuente verificable.",
};

export default async function NuevaOportunidadPage() {
  const supabase = await createSupabaseServerClient();
  let sources: Awaited<ReturnType<typeof listSources>> = [];

  try {
    sources = await listSources(supabase);
  } catch {
    sources = [];
  }

  return (
    <div className="space-y-6">
      <Link
        href="/admin/oportunidades"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-forest underline-offset-4 hover:underline"
      >
        <ArrowLeft className="size-4" /> Volver a oportunidades
      </Link>

      <PageHeader
        eyebrow="Administración"
        title="Nueva oportunidad"
        description="Cargá la información exactamente como figura en la fuente. La publicación queda pendiente hasta que un administrador la revise y decida publicarla."
      />

      <Alert variant="info">
        <Info />
        <div>
          <AlertTitle>Sin fuente verificable no se publica</AlertTitle>
          <AlertDescription>
            Completá el nombre y el enlace de la fuente original. Si es una convocatoria oficial, el origen debe ser
            «fuente oficial». Las publicaciones de terceros se identifican como tales y nunca se presentan como
            oficiales.
          </AlertDescription>
        </div>
      </Alert>

      <AdminOpportunityForm
        mode="create"
        defaults={{
          ...EMPTY_ADMIN_OPPORTUNITY_FORM,
          publishedAt: getTodayInTucuman(),
        }}
        sources={sources.map((source) => ({
          id: source.id,
          name: source.name,
          url: source.url,
          sourceType: source.source_type,
        }))}
      />

      <div>
        <Link
          href="/admin/oportunidades"
          className={buttonVariants({ variant: "ghost", size: "sm", className: "h-9 px-3" })}
        >
          <ArrowLeft /> Cancelar y volver
        </Link>
      </div>
    </div>
  );
}
