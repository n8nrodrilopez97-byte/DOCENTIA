import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, Info, Plus } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { listAdminOpportunities } from "@/lib/data/opportunities";
import {
  OPPORTUNITY_SOURCE_TYPE_LABELS,
  OPPORTUNITY_STATUSES,
  OPPORTUNITY_STATUS_LABELS,
  OPPORTUNITY_TYPE_LABELS,
  getOpportunityStatusTone,
  isPublicOpportunity,
} from "@/lib/domain/opportunities";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { cn, formatDate } from "@/lib/utils";
import type { OpportunityRow } from "@/types/database";

export const metadata: Metadata = {
  title: "Administración de oportunidades",
  description: "Revisión, publicación y verificación del catálogo de DOCENTIA.",
};

export default async function AdminOportunidadesPage({
  searchParams,
}: {
  searchParams: Promise<{ estado?: string }>;
}) {
  const { estado } = await searchParams;
  const activeStatus = OPPORTUNITY_STATUSES.find((status) => status === estado);

  const supabase = await createSupabaseServerClient();
  let opportunities: OpportunityRow[] = [];
  let failed = false;

  try {
    opportunities = await listAdminOpportunities(supabase);
  } catch {
    failed = true;
  }

  const filtered = activeStatus
    ? opportunities.filter((opportunity) => opportunity.status === activeStatus)
    : opportunities;

  const countByStatus = new Map<string, number>();
  for (const opportunity of opportunities) {
    countByStatus.set(opportunity.status, (countByStatus.get(opportunity.status) ?? 0) + 1);
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administración"
        title="Oportunidades"
        description="Cargá publicaciones reales, revisá su fuente y decidí cuándo se publican. Nada se publica sin verificación registrada."
        actions={
          <>
            <Link
              href="/admin/fuentes"
              className={buttonVariants({ variant: "outline", size: "sm", className: "h-9 px-4" })}
            >
              Fuentes
            </Link>
            <Link href="/admin/oportunidades/nueva" className={buttonVariants({ size: "sm", className: "h-9 px-4" })}>
              <Plus /> Nueva oportunidad
            </Link>
          </>
        }
      />

      {failed ? (
        <Alert variant="warning">
          <Info />
          <div>
            <AlertTitle>No pudimos cargar las oportunidades</AlertTitle>
            <AlertDescription>
              Revisá que las migraciones del módulo estén aplicadas y que tu usuario tenga el rol administrativo en la
              base.
            </AlertDescription>
          </div>
        </Alert>
      ) : null}

      <nav aria-label="Filtrar por estado" className="flex flex-wrap items-center gap-1.5">
        <Link
          href="/admin/oportunidades"
          className={cn(
            "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
            !activeStatus
              ? "border-forest bg-forest text-white"
              : "border-line bg-surface text-ink/75 hover:border-forest/30 hover:text-forest",
          )}
        >
          Todas ({opportunities.length})
        </Link>
        {OPPORTUNITY_STATUSES.map((status) => (
          <Link
            key={status}
            href={`/admin/oportunidades?estado=${status}`}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
              activeStatus === status
                ? "border-forest bg-forest text-white"
                : "border-line bg-surface text-ink/75 hover:border-forest/30 hover:text-forest",
            )}
          >
            {OPPORTUNITY_STATUS_LABELS[status]} ({countByStatus.get(status) ?? 0})
          </Link>
        ))}
      </nav>

      {!failed && opportunities.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line bg-surface px-5 py-12 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-cream text-forest ring-1 ring-line">
            <Plus className="size-5" />
          </span>
          <h2 className="mt-4 text-base font-semibold text-ink">Todavía no hay oportunidades cargadas</h2>
          <p className="mx-auto mt-1.5 max-w-lg text-sm leading-relaxed text-muted">
            El catálogo público está vacío hasta que registres una oportunidad real y verifiques su fuente. No cargues
            datos de ejemplo: cada publicación debe poder rastrearse hasta su origen.
          </p>
          <Link
            href="/admin/oportunidades/nueva"
            className={buttonVariants({ size: "sm", className: "mt-5 h-9 px-4" })}
          >
            <Plus /> Cargar la primera oportunidad
          </Link>
        </div>
      ) : !failed && filtered.length === 0 ? (
        <div className="rounded-xl border border-line-soft bg-surface px-5 py-10 text-center">
          <p className="text-sm font-medium text-ink">No hay oportunidades en este estado.</p>
          <p className="mt-1 text-sm text-muted">
            Probá con otro filtro o revisá todas las publicaciones cargadas.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((opportunity) => {
            const location = [opportunity.locality, opportunity.department]
              .filter(Boolean)
              .join(", ");

            return (
              <article
                key={opportunity.id}
                className="rounded-xl border border-line-soft bg-surface p-4 shadow-soft sm:p-5"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant={getOpportunityStatusTone(opportunity.status)}>
                        {OPPORTUNITY_STATUS_LABELS[opportunity.status]}
                      </Badge>
                      <Badge variant={opportunity.source_type === "oficial" ? "default" : "accent"}>
                        {OPPORTUNITY_SOURCE_TYPE_LABELS[opportunity.source_type]}
                      </Badge>
                      <Badge variant="outline">{OPPORTUNITY_TYPE_LABELS[opportunity.opportunity_type]}</Badge>
                      {opportunity.is_verified && opportunity.last_verified_at ? (
                        <Badge variant="success">Verificada</Badge>
                      ) : (
                        <Badge variant="warning">Sin verificar</Badge>
                      )}
                    </div>

                    <h2 className="mt-2.5 text-base leading-snug font-semibold tracking-[-0.01em] text-ink">
                      <Link
                        href={`/admin/oportunidades/${opportunity.id}`}
                        className="transition-colors hover:text-forest"
                      >
                        {opportunity.title}
                      </Link>
                    </h2>

                    <p className="mt-1 text-sm text-muted">
                      {[opportunity.institution_name, location, opportunity.province].filter(Boolean).join(" · ") ||
                        "Sin institución ni ubicación informadas"}
                    </p>

                    <p className="mt-2 text-xs leading-relaxed text-muted">
                      Publicada el {formatDate(opportunity.published_at)} · Última actualización{" "}
                      {formatDate(opportunity.updated_at)}
                      {opportunity.last_verified_at
                        ? ` · Verificada el ${formatDate(opportunity.last_verified_at)}`
                        : " · Sin verificación registrada"}
                    </p>
                    <p className="mt-1 text-xs text-muted">Fuente: {opportunity.source_name}</p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <Link
                      href={`/admin/oportunidades/${opportunity.id}`}
                      className={buttonVariants({ variant: "outline", size: "sm", className: "h-9 px-4" })}
                    >
                      Editar
                    </Link>
                    {isPublicOpportunity(opportunity) ? (
                      <Link
                        href={`/oportunidades/${opportunity.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={buttonVariants({ variant: "ghost", size: "sm", className: "h-9 px-3" })}
                      >
                        Ver en catálogo <ExternalLink />
                      </Link>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
