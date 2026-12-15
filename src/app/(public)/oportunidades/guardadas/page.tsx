import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Building2,
  CalendarClock,
  Info,
  MapPin,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { OpportunityBadges } from "@/components/opportunities/opportunity-badges";
import { SaveOpportunityButton } from "@/components/opportunities/save-opportunity-button";
import { requireUser } from "@/lib/auth/session";
import {
  listSavedOpportunities,
  listTrackingByUser,
  type SavedOpportunityEntry,
} from "@/lib/data/opportunities";
import {
  TRACKING_STATUS_LABELS,
  TRACKING_STATUS_TONES,
  getOpportunityVigency,
  type TrackingStatusValue,
} from "@/lib/domain/opportunities";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";
import type { OpportunityTrackingRow } from "@/types/database";

export const metadata: Metadata = {
  title: "Mis oportunidades guardadas",
  description: "Tu lista privada de oportunidades y el seguimiento personal de tus postulaciones.",
};

export default async function GuardadasPage() {
  if (!isSupabaseConfigured()) {
    return (
      <div className="container-page py-12">
        <Alert variant="warning">
          <Info />
          <div>
            <AlertTitle>Supabase todavía no está configurado</AlertTitle>
            <AlertDescription>Configurá las variables de entorno para ver tus oportunidades guardadas.</AlertDescription>
          </div>
        </Alert>
      </div>
    );
  }

  const user = await requireUser("/oportunidades/guardadas");
  const supabase = await createSupabaseServerClient();

  let entries: SavedOpportunityEntry[] = [];
  let trackingByOpportunity = new Map<string, OpportunityTrackingRow>();
  let failed = false;

  try {
    [entries, trackingByOpportunity] = await Promise.all([
      listSavedOpportunities(supabase, user.id),
      listTrackingByUser(supabase, user.id),
    ]);
  } catch {
    failed = true;
  }

  return (
    <div className="container-page py-8 lg:py-12">
      <Link
        href="/oportunidades"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-forest underline-offset-4 hover:underline"
      >
        <ArrowLeft className="size-4" /> Volver al catálogo
      </Link>

      <header className="mt-5 max-w-2xl">
        <p className="text-[0.6875rem] font-semibold tracking-[0.18em] text-terracotta-deep uppercase">Tu espacio</p>
        <h1 className="mt-2 font-display text-3xl leading-tight tracking-[-0.015em] text-ink sm:text-4xl">
          Oportunidades guardadas
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted sm:text-[0.9375rem]">
          Tu lista es privada: solo vos podés ver las oportunidades que guardaste y el seguimiento personal que
          registraste para cada una.
        </p>
      </header>

      {failed ? (
        <Alert variant="warning" className="mt-6">
          <Info />
          <div>
            <AlertTitle>No pudimos cargar tus guardadas</AlertTitle>
            <AlertDescription>
              Intentá nuevamente en unos instantes. Si el problema sigue, puede que falten aplicar las migraciones del
              módulo en Supabase.
            </AlertDescription>
          </div>
        </Alert>
      ) : entries.length === 0 ? (
        <div className="mt-7 rounded-xl border border-dashed border-line bg-surface px-5 py-12 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-cream text-forest ring-1 ring-line">
            <Bookmark className="size-5" />
          </span>
          <h2 className="mt-4 text-base font-semibold text-ink">Todavía no guardaste oportunidades</h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-muted">
            Entrá al catálogo, abrí una oportunidad que te interese y tocá «Guardar oportunidad». Desde la misma ficha
            podés registrar en qué estado está tu postulación.
          </p>
          <Link href="/oportunidades" className={buttonVariants({ size: "sm", className: "mt-5 h-9 px-4" })}>
            Explorar oportunidades <ArrowUpRight />
          </Link>
        </div>
      ) : (
        <div className="mt-7 space-y-4">
          <p className="text-sm text-muted" role="status">
            {entries.length} {entries.length === 1 ? "oportunidad guardada" : "oportunidades guardadas"}
          </p>

          {entries.map(({ saved, opportunity }) => {
            const tracking = trackingByOpportunity.get(saved.opportunity_id);

            if (!opportunity) {
              return (
                <article
                  key={saved.id}
                  className="flex flex-col gap-4 rounded-xl border border-line-soft bg-surface p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <Badge variant="neutral">No disponible</Badge>
                    <h2 className="mt-2 text-base font-semibold text-ink">
                      Esta publicación ya no está disponible en el catálogo
                    </h2>
                    <p className="mt-1 text-sm text-muted">
                      Puede haber sido cerrada, rechazada o retirada. Podés quitarla de tu lista.
                    </p>
                  </div>
                  <div className="w-full sm:w-56">
                    <SaveOpportunityButton opportunityId={saved.opportunity_id} slug="" isSaved />
                  </div>
                </article>
              );
            }

            const vigency = getOpportunityVigency(opportunity);
            const trackingStatus = tracking?.status as TrackingStatusValue | undefined;
            const location = [opportunity.locality, opportunity.department, opportunity.province]
              .filter(Boolean)
              .join(", ");

            return (
              <article
                key={saved.id}
                className="rounded-xl border border-line-soft bg-surface p-5 shadow-soft sm:p-6"
              >
                <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <OpportunityBadges opportunity={opportunity} />
                    <h2 className="mt-3 text-lg leading-snug font-semibold tracking-[-0.01em] text-ink">
                      <Link
                        href={`/oportunidades/${opportunity.slug}`}
                        className="transition-colors hover:text-forest"
                      >
                        {opportunity.title}
                      </Link>
                    </h2>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted">
                      {opportunity.institution_name ? (
                        <span className="inline-flex items-center gap-1.5">
                          <Building2 className="size-3.5 text-forest/60" /> {opportunity.institution_name}
                        </span>
                      ) : null}
                      {location ? (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="size-3.5 text-forest/60" /> {location}
                        </span>
                      ) : null}
                      {opportunity.closes_at ? (
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarClock className="size-3.5 text-forest/60" /> Cierre:{" "}
                          {formatDate(opportunity.closes_at)}
                        </span>
                      ) : null}
                    </div>

                    <div className="mt-4 rounded-lg border border-line-soft bg-cream-tint/60 p-3.5">
                      {tracking && trackingStatus ? (
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-semibold tracking-wide text-muted uppercase">
                              Tu seguimiento
                            </span>
                            <Badge variant={TRACKING_STATUS_TONES[trackingStatus]}>
                              {TRACKING_STATUS_LABELS[trackingStatus]}
                            </Badge>
                          </div>
                          {tracking.applied_at ? (
                            <p className="text-xs text-muted">
                              Postulación registrada el {formatDate(tracking.applied_at)}.
                            </p>
                          ) : null}
                          {tracking.next_step_at ? (
                            <p className="text-xs font-medium text-ink/80">
                              Próximo paso: {formatDate(tracking.next_step_at)}
                            </p>
                          ) : null}
                          {tracking.note ? (
                            <p className="line-clamp-2 text-xs leading-relaxed text-muted">{tracking.note}</p>
                          ) : null}
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs leading-relaxed text-muted">
                            Todavía no registraste un seguimiento personal para esta oportunidad.
                          </p>
                          <Link
                            href={`/oportunidades/${opportunity.slug}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-forest hover:underline"
                          >
                            Registrar seguimiento <ArrowUpRight className="size-3.5" />
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex w-full shrink-0 flex-col gap-2 lg:w-60">
                    <Link
                      href={`/oportunidades/${opportunity.slug}`}
                      className={buttonVariants({ variant: "outline", className: "w-full" })}
                    >
                      Ver detalle <ArrowUpRight />
                    </Link>
                    {vigency.isOpen ? (
                      <SaveOpportunityButton opportunityId={opportunity.id} slug={opportunity.slug} isSaved />
                    ) : (
                      <>
                        <p className="rounded-md border border-warning/25 bg-warning/8 px-3 py-2 text-xs leading-relaxed text-warning-ink">
                          Esta publicación ya no está vigente. Podés quitarla de tu lista.
                        </p>
                        <SaveOpportunityButton opportunityId={opportunity.id} slug={opportunity.slug} isSaved />
                      </>
                    )}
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
