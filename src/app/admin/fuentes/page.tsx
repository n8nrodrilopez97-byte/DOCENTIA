import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, Info, Plus } from "lucide-react";
import { SourceForm } from "@/components/admin/source-form";
import { PageHeader } from "@/components/dashboard/page-header";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { listSources } from "@/lib/data/opportunities";
import { OPPORTUNITY_SOURCE_TYPE_LABELS } from "@/lib/domain/opportunities";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";
import type { OpportunitySourceRow } from "@/types/database";

export const metadata: Metadata = {
  title: "Fuentes de información",
  description: "Registro de fuentes oficiales e institucionales del catálogo.",
};

export default async function AdminFuentesPage() {
  const supabase = await createSupabaseServerClient();
  let sources: OpportunitySourceRow[] = [];
  let failed = false;

  try {
    sources = await listSources(supabase);
  } catch {
    failed = true;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Administración"
        title="Fuentes de información"
        description="Registrá organismos, instituciones y publicaciones que luego podés vincular a cada oportunidad. La trazabilidad empieza por la fuente."
        actions={
          <Link
            href="/admin/oportunidades"
            className={buttonVariants({ variant: "outline", size: "sm", className: "h-9 px-4" })}
          >
            Volver a oportunidades
          </Link>
        }
      />

      {failed ? (
        <Alert variant="warning">
          <Info />
          <div>
            <AlertTitle>No pudimos cargar las fuentes</AlertTitle>
            <AlertDescription>
              Revisá que las migraciones del módulo estén aplicadas y que tu usuario tenga el rol administrativo.
            </AlertDescription>
          </div>
        </Alert>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Registrar una fuente</CardTitle>
            <p className="text-sm text-muted">
              Usá el nombre y el enlace oficiales. No inventes nombres de organismos ni URLs.
            </p>
          </CardHeader>
          <CardContent>
            <SourceForm />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Fuentes registradas ({sources.length})</CardTitle>
            <p className="text-sm text-muted">
              Solo las fuentes activas son visibles en el catálogo público.
            </p>
          </CardHeader>
          <CardContent>
            {sources.length === 0 ? (
              <div className="rounded-lg border border-dashed border-line bg-cream-tint/60 px-4 py-8 text-center">
                <Plus className="mx-auto size-5 text-muted" />
                <p className="mt-3 text-sm font-medium text-ink">Todavía no hay fuentes registradas</p>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Registrá la primera fuente real para poder vincularla a las publicaciones del catálogo.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-line-soft">
                {sources.map((source) => {
                  let host = source.url;
                  try {
                    host = new URL(source.url).hostname;
                  } catch {
                    // Se conserva la URL original si no se puede interpretar.
                  }

                  return (
                    <li key={source.id} className="space-y-2 py-3.5 first:pt-0 last:pb-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant={source.source_type === "oficial" ? "default" : "accent"}>
                          {OPPORTUNITY_SOURCE_TYPE_LABELS[source.source_type]}
                        </Badge>
                        <Badge variant={source.is_active ? "success" : "neutral"}>
                          {source.is_active ? "Activa" : "Inactiva"}
                        </Badge>
                      </div>
                      <p className="text-sm font-semibold text-ink">{source.name}</p>
                      <p className="text-xs text-muted">
                        {[source.jurisdiction, source.department].filter(Boolean).join(" · ")}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                        <a
                          href={source.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-forest underline-offset-4 hover:underline"
                        >
                          {host} <ExternalLink className="size-3" />
                        </a>
                        <span>Alta: {formatDate(source.created_at)}</span>
                        {source.last_checked_at ? <span>Última consulta: {formatDate(source.last_checked_at)}</span> : null}
                      </div>
                      {source.consultation_method || source.review_frequency ? (
                        <p className="text-xs leading-relaxed text-muted">
                          {[source.consultation_method, source.review_frequency].filter(Boolean).join(" · ")}
                        </p>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
