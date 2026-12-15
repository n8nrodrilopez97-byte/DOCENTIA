import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, ExternalLink, Info } from "lucide-react";
import { AdminOpportunityForm } from "@/components/admin/admin-opportunity-form";
import { OpportunityStatusActions } from "@/components/admin/opportunity-status-actions";
import { toAdminFormValues } from "@/components/admin/form-values";
import { PageHeader } from "@/components/dashboard/page-header";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getOpportunityById, listSources } from "@/lib/data/opportunities";
import { OPPORTUNITY_TYPE_LABELS, isPublicOpportunity } from "@/lib/domain/opportunities";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";
import { opportunityIdSchema } from "@/lib/validation/opportunity";
import type { OpportunityRow, OpportunitySourceRow } from "@/types/database";

export const metadata: Metadata = {
  title: "Editar oportunidad",
  description: "Revisión, edición y cambio de estado de una oportunidad.",
};

export default async function AdminOportunidadDetallePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ creada?: string }>;
}) {
  const { id } = await params;
  const { creada } = await searchParams;

  const parsedId = opportunityIdSchema.safeParse(id);
  if (!parsedId.success) notFound();

  let opportunity: OpportunityRow | null = null;
  let sources: OpportunitySourceRow[] = [];
  let failed = false;

  try {
    const supabase = await createSupabaseServerClient();
    [opportunity, sources] = await Promise.all([getOpportunityById(supabase, parsedId.data), listSources(supabase)]);
  } catch {
    failed = true;
  }

  if (failed) {
    return (
      <div className="space-y-4">
        <Alert variant="warning">
          <Info />
          <div>
            <AlertTitle>No pudimos cargar la oportunidad</AlertTitle>
            <AlertDescription>Revisá que las migraciones estén aplicadas e intentá nuevamente.</AlertDescription>
          </div>
        </Alert>
        <Link
          href="/admin/oportunidades"
          className={buttonVariants({ variant: "outline", size: "sm", className: "h-9 px-4" })}
        >
          <ArrowLeft /> Volver a oportunidades
        </Link>
      </div>
    );
  }

  if (!opportunity) notFound();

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
        title={opportunity.title}
        description={`${OPPORTUNITY_TYPE_LABELS[opportunity.opportunity_type]} · Fuente: ${opportunity.source_name}`}
        actions={
          isPublicOpportunity(opportunity) ? (
            <Link
              href={`/oportunidades/${opportunity.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({ variant: "outline", size: "sm", className: "h-9 px-4" })}
            >
              Ver en el catálogo <ExternalLink />
            </Link>
          ) : null
        }
      />

      {creada ? (
        <Alert variant="success">
          <CheckCircle2 />
          <div>
            <AlertTitle>Oportunidad creada</AlertTitle>
            <AlertDescription>
              Quedó guardada como pendiente de revisión. Verificá la fuente y, cuando esté lista, publicala desde las
              acciones editoriales.
            </AlertDescription>
          </div>
        </Alert>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Estado editorial</CardTitle>
          <p className="text-sm text-muted">
            Fechas: alta {formatDate(opportunity.created_at)} · última actualización {formatDate(opportunity.updated_at)}
            {opportunity.last_verified_at
              ? ` · última verificación ${formatDate(opportunity.last_verified_at, { hour: "2-digit", minute: "2-digit" })}`
              : " · sin verificación registrada"}
          </p>
        </CardHeader>
        <CardContent>
          <OpportunityStatusActions opportunityId={opportunity.id} status={opportunity.status} />
        </CardContent>
      </Card>

      <AdminOpportunityForm
        mode="edit"
        opportunityId={opportunity.id}
        defaults={toAdminFormValues(opportunity)}
        sources={sources.map((source) => ({
          id: source.id,
          name: source.name,
          url: source.url,
          sourceType: source.source_type,
        }))}
      />
    </div>
  );
}
