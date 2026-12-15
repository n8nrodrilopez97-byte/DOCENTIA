import type { Metadata } from "next";
import Link from "next/link";
import { Bookmark, Briefcase, Info, Search, ShieldCheck } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { CatalogFilters } from "@/components/opportunities/catalog-filters";
import { CatalogPagination } from "@/components/opportunities/catalog-pagination";
import { OpportunityCard } from "@/components/opportunities/opportunity-card";
import { getCurrentUser } from "@/lib/auth/session";
import {
  getCatalogFacets,
  searchPublicOpportunities,
  type CatalogFacets,
  type CatalogResult,
} from "@/lib/data/opportunities";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  buildCatalogQuery,
  hasActiveCatalogFilters,
  parseCatalogSearchParams,
} from "@/lib/validation/opportunity";

export const metadata: Metadata = {
  title: "Oportunidades laborales",
  description:
    "Cargos, horas cátedra, suplencias y convocatorias docentes en Tucumán, con fuente original, fecha de verificación y vigencia clara.",
};

const EMPTY_FACETS: CatalogFacets = { localities: [], educationLevels: [], specialties: [] };

export default async function OportunidadesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = parseCatalogSearchParams(await searchParams);
  const configured = isSupabaseConfigured();

  let catalog: CatalogResult = { items: [], total: 0, failed: false };
  let facets: CatalogFacets = EMPTY_FACETS;

  if (configured) {
    try {
      const supabase = await createSupabaseServerClient();
      [catalog, facets] = await Promise.all([
        searchPublicOpportunities(supabase, params),
        getCatalogFacets(supabase),
      ]);
    } catch {
      catalog = { items: [], total: 0, failed: true };
    }
  }

  const user = await getCurrentUser();
  const filtersActive = hasActiveCatalogFilters(params);
  const pageOutOfRange = !catalog.failed && catalog.total > 0 && catalog.items.length === 0;

  return (
    <div className="container-page py-10 lg:py-14">
      <section className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-[0.6875rem] font-semibold tracking-[0.18em] text-terracotta-deep uppercase">
            Oportunidades laborales
          </p>
          <h1 className="mt-2 font-display text-3xl leading-tight tracking-[-0.015em] text-ink sm:text-4xl lg:text-[2.75rem]">
            Encontrá tu próxima oportunidad docente
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-[0.9375rem]">
            Cargos, horas cátedra, suplencias y convocatorias de Tucumán. Cada publicación muestra su fuente original, su
            estado de verificación y si sigue vigente.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {user ? (
            <>
              <Link
                href="/oportunidades/guardadas"
                className={buttonVariants({ variant: "outline", size: "sm", className: "h-9 px-4" })}
              >
                <Bookmark /> Mis guardadas
              </Link>
              <Link href="/dashboard" className={buttonVariants({ size: "sm", className: "h-9 px-4" })}>
                Mi panel
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/login?next=%2Foportunidades"
                className={buttonVariants({ variant: "outline", size: "sm", className: "h-9 px-4" })}
              >
                Ingresar
              </Link>
              <Link href="/registro" className={buttonVariants({ size: "sm", className: "h-9 px-4" })}>
                Crear cuenta
              </Link>
            </>
          )}
        </div>
      </section>

      <div className="mt-6 flex items-start gap-2.5 rounded-lg border border-forest/12 bg-forest-tint/60 px-4 py-3 text-xs leading-relaxed text-forest-deep sm:text-[0.8125rem]">
        <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-forest" />
        <p>
          DOCENTIA no es un organismo oficial y no gestiona inscripciones. Cada ficha te lleva a la fuente original para
          consultar las condiciones y realizar el trámite en el organismo correspondiente.
        </p>
      </div>

      {!configured ? (
        <Alert variant="warning" className="mt-6">
          <Info />
          <div>
            <AlertTitle>Supabase todavía no está configurado</AlertTitle>
            <AlertDescription>
              Para consultar el catálogo real hace falta configurar las variables de entorno de Supabase. No mostramos
              datos de ejemplo.
            </AlertDescription>
          </div>
        </Alert>
      ) : (
        <>
          <div className="mt-6">
            <CatalogFilters params={params} facets={facets} />
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted" role="status" aria-live="polite">
              {catalog.failed
                ? "No pudimos cargar el catálogo."
                : catalog.total === 0
                  ? "Sin resultados"
                  : `${catalog.total} ${catalog.total === 1 ? "oportunidad publicada" : "oportunidades publicadas"}${
                      params.q ? ` para “${params.q}”` : ""
                    }`}
            </p>
            <p className="text-xs text-muted">Solo se muestran publicaciones abiertas y con fuente identificada.</p>
          </div>

          {catalog.failed ? (
            <Alert variant="warning" className="mt-5">
              <Info />
              <div>
                <AlertTitle>No pudimos consultar las oportunidades</AlertTitle>
                <AlertDescription>
                  Puede que las migraciones del módulo todavía no estén aplicadas en Supabase. Intentá nuevamente en unos
                  instantes.
                </AlertDescription>
              </div>
            </Alert>
          ) : catalog.items.length === 0 ? (
            <div className="mt-5 rounded-xl border border-dashed border-line bg-surface px-5 py-12 text-center">
              <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-cream text-forest ring-1 ring-line">
                {filtersActive || params.orden !== "recientes" ? (
                  <Search className="size-5" />
                ) : (
                  <Briefcase className="size-5" />
                )}
              </span>
              {pageOutOfRange ? (
                <>
                  <h2 className="mt-4 text-base font-semibold text-ink">Esta página no tiene más resultados</h2>
                  <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-muted">
                    Los filtros siguen activos, pero la página solicitada quedó fuera del total de publicaciones
                    disponibles.
                  </p>
                  <Link
                    href={buildCatalogQuery({ ...params, page: 1 })}
                    className={buttonVariants({ variant: "outline", size: "sm", className: "mt-5 h-9 px-4" })}
                  >
                    Volver a la primera página
                  </Link>
                </>
              ) : filtersActive || params.orden !== "recientes" ? (
                <>
                  <h2 className="mt-4 text-base font-semibold text-ink">
                    No encontramos oportunidades con esos filtros
                  </h2>
                  <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-muted">
                    Probá con menos filtros o con otro término de búsqueda. También podés revisar todas las publicaciones
                    disponibles.
                  </p>
                  <Link
                    href="/oportunidades"
                    className={buttonVariants({ variant: "outline", size: "sm", className: "mt-5 h-9 px-4" })}
                  >
                    Ver todas las oportunidades
                  </Link>
                </>
              ) : (
                <>
                  <h2 className="mt-4 text-base font-semibold text-ink">Todavía no hay oportunidades publicadas</h2>
                  <p className="mx-auto mt-1.5 max-w-lg text-sm leading-relaxed text-muted">
                    El catálogo se llena únicamente con información real y verificada de fuentes de Tucumán. No cargamos
                    convocatorias de ejemplo: cuando un administrador registre y verifique una oportunidad, va a
                    aparecer acá con su fuente original y fecha de revisión.
                  </p>
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                    {user ? (
                      <>
                        <Link href="/dashboard" className={buttonVariants({ size: "sm", className: "h-9 px-4" })}>
                          Ir a mi panel
                        </Link>
                        <Link
                          href="/dashboard/perfil"
                          className={buttonVariants({ variant: "outline", size: "sm", className: "h-9 px-4" })}
                        >
                          Completar mi perfil
                        </Link>
                      </>
                    ) : (
                      <>
                        <Link href="/registro" className={buttonVariants({ size: "sm", className: "h-9 px-4" })}>
                          Crear cuenta gratis
                        </Link>
                        <Link
                          href="/login?next=%2Foportunidades"
                          className={buttonVariants({ variant: "outline", size: "sm", className: "h-9 px-4" })}
                        >
                          Ya tengo cuenta
                        </Link>
                      </>
                    )}
                  </div>
                </>
              )}
            </div>
          ) : (
            <>
              <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                {catalog.items.map((opportunity) => (
                  <OpportunityCard key={opportunity.id} opportunity={opportunity} />
                ))}
              </div>
              <div className="mt-7">
                <CatalogPagination params={params} total={catalog.total} />
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
