import Link from "next/link";
import { ArrowUpRight, Building2, CalendarDays, MapPin } from "lucide-react";
import { OpportunityBadges } from "@/components/opportunities/opportunity-badges";
import { formatDate } from "@/lib/utils";
import type { OpportunityRow } from "@/types/database";

/** Tarjeta del catálogo público. Presentacional: recibe una fila ya resuelta. */
export function OpportunityCard({ opportunity }: { opportunity: OpportunityRow }) {
  const location = [opportunity.locality, opportunity.department, opportunity.province].filter(Boolean).join(", ");
  const detailHref = `/oportunidades/${opportunity.slug}`;

  return (
    <article className="flex h-full min-w-0 flex-col rounded-xl border border-line-soft bg-surface p-5 shadow-soft transition-all hover:border-forest/25 hover:shadow-lifted">
      <OpportunityBadges opportunity={opportunity} />

      <h3 className="mt-3.5 text-[1.0625rem] leading-snug font-semibold tracking-[-0.01em] text-ink">
        <Link href={detailHref} className="transition-colors hover:text-forest">
          {opportunity.title}
        </Link>
      </h3>

      {opportunity.institution_name ? (
        <p className="mt-2 flex items-start gap-2 text-sm text-ink/80">
          <Building2 aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-forest/60" />
          <span>{opportunity.institution_name}</span>
        </p>
      ) : null}

      <dl className="mt-4 grid gap-2 text-sm">
        {opportunity.education_level || opportunity.specialty ? (
          <div className="flex items-start gap-2">
            <dt className="sr-only">Nivel y especialidad</dt>
            <dd className="text-ink/75">
              {[opportunity.education_level, opportunity.specialty].filter(Boolean).join(" · ")}
            </dd>
          </div>
        ) : null}
        {location ? (
          <div className="flex items-start gap-2 text-muted">
            <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-forest/60" />
            <dt className="sr-only">Ubicación</dt>
            <dd>{location}</dd>
          </div>
        ) : null}
      </dl>

      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-line-soft pt-4 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5">
          <CalendarDays aria-hidden="true" className="size-3.5 text-forest/60" />
          Publicada el {formatDate(opportunity.published_at)}
        </span>
        {opportunity.closes_at ? (
          <span className="inline-flex items-center gap-1.5 font-medium text-ink/80">
            Cierre: {formatDate(opportunity.closes_at)}
          </span>
        ) : (
          <span>Sin fecha de cierre informada</span>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 pt-1">
        <span className="min-w-0 truncate text-xs text-muted">Fuente: {opportunity.source_name}</span>
        <Link
          href={detailHref}
          className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-forest underline-offset-4 hover:underline"
        >
          Ver detalle <ArrowUpRight className="size-4" />
        </Link>
      </div>
    </article>
  );
}
