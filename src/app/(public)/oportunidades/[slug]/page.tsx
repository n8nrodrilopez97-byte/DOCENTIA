import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Info,
  Landmark,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { OpportunityBadges } from "@/components/opportunities/opportunity-badges";
import { SaveOpportunityButton } from "@/components/opportunities/save-opportunity-button";
import { TrackingForm } from "@/components/opportunities/tracking-form";
import { getCurrentUser } from "@/lib/auth/session";
import { getPublicOpportunityBySlug, getTracking, isOpportunitySaved } from "@/lib/data/opportunities";
import {
  OPPORTUNITY_SOURCE_TYPE_LABELS,
  OPPORTUNITY_TYPE_LABELS,
  getOpportunityVigency,
  isOfficialSource,
} from "@/lib/domain/opportunities";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";
import type { OpportunityRow, OpportunityTrackingRow } from "@/types/database";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (!isSupabaseConfigured()) return { title: "Oportunidad" };

  try {
    const supabase = await createSupabaseServerClient();
    const opportunity = await getPublicOpportunityBySlug(supabase, slug);
    if (!opportunity) return { title: "Oportunidad no encontrada" };
    return {
      title: opportunity.title,
      description: opportunity.description.slice(0, 160),
    };
  } catch {
    return { title: "Oportunidad" };
  }
}

function TextBlock({ text, fallback }: { text: string | null; fallback: string }) {
  if (!text || !text.trim()) {
    return <p className="text-sm leading-relaxed text-muted italic">{fallback}</p>;
  }
  return <p className="text-sm leading-relaxed whitespace-pre-line text-ink/85 sm:text-[0.9375rem]">{text}</p>;
}

function DetailRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <dt className="shrink-0 text-sm text-muted">{label}</dt>
      <dd className="text-right text-sm font-medium text-ink">{value}</dd>
    </div>
  );
}

export default async function OportunidadDetallePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  if (!isSupabaseConfigured()) {
    return (
      <div className="container-page py-12">
        <Alert variant="warning">
          <Info />
          <div>
            <AlertTitle>Supabase todavía no está configurado</AlertTitle>
            <AlertDescription>No podemos consultar el catálogo real sin las variables de entorno.</AlertDescription>
          </div>
        </Alert>
      </div>
    );
  }

  const user = await getCurrentUser();
  let opportunity: OpportunityRow | null = null;
  let failed = false;
  let isSaved = false;
  let tracking: OpportunityTrackingRow | null = null;

  try {
    const supabase = await createSupabaseServerClient();
    opportunity = await getPublicOpportunityBySlug(supabase, slug);
    if (opportunity && user) {
      isSaved = await isOpportunitySaved(supabase, user.id, opportunity.id);
      tracking = await getTracking(supabase, user.id, opportunity.id).catch(() => null);
    }
  } catch {
    failed = true;
  }

  if (failed) {
    return (
      <div className="container-page py-12">
        <Alert variant="warning">
          <Info />
          <div>
            <AlertTitle>No pudimos cargar la oportunidad</AlertTitle>
            <AlertDescription>
              Intentá nuevamente en unos instantes. Si el problema sigue, puede que falten aplicar las migraciones del
              módulo en Supabase.
            </AlertDescription>
          </div>
        </Alert>
        <Link
          href="/oportunidades"
          className={buttonVariants({ variant: "outline", size: "sm", className: "mt-4 h-9 px-4" })}
        >
          <ArrowLeft /> Volver al catálogo
        </Link>
      </div>
    );
  }

  if (!opportunity) notFound();

  const vigency = getOpportunityVigency(opportunity);
  const location = [opportunity.locality, opportunity.department, opportunity.province].filter(Boolean).join(", ");
  const loginHref = `/login?next=${encodeURIComponent(`/oportunidades/${opportunity.slug}`)}`;
  const sourceHost = (() => {
    try {
      return new URL(opportunity.source_url).hostname;
    } catch {
      return opportunity.source_url;
    }
  })();

  return (
    <div className="container-page py-8 lg:py-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/oportunidades"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-forest underline-offset-4 hover:underline"
        >
          <ArrowLeft className="size-4" /> Volver al catálogo
        </Link>
        {user ? (
          <Link
            href="/oportunidades/guardadas"
            className={buttonVariants({ variant: "ghost", size: "sm", className: "h-9 px-3" })}
          >
            <Bookmark /> Mis guardadas
          </Link>
        ) : null}
      </div>

      <header className="mt-5 max-w-4xl">
        <OpportunityBadges opportunity={opportunity} />
        <h1 className="mt-4 font-display text-3xl leading-tight tracking-[-0.015em] text-ink sm:text-4xl">
          {opportunity.title}
        </h1>
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-ink/80">
          {opportunity.institution_name ? (
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="size-4 text-forest/60" />
              {opportunity.institution_name}
            </span>
          ) : null}
          {opportunity.institution_name && location ? <span className="text-line">|</span> : null}
          {location ? (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-4 text-forest/60" />
              {location}
            </span>
          ) : null}
        </div>
      </header>

      {!vigency.isOpen ? (
        <Alert variant="warning" className="mt-6 max-w-4xl">
          <AlertTriangle />
          <div>
            <AlertTitle>
              {vigency.state === "vencida" ? "Esta oportunidad está vencida" : "Esta oportunidad está cerrada"}
            </AlertTitle>
            <AlertDescription>
              {vigency.state === "vencida"
                ? "La fecha de cierre ya pasó. Conservamos la ficha como referencia, pero no está vigente: no se puede guardar ni seguir como postulación activa."
                : "La publicación fue cerrada por el equipo de DOCENTIA y no está vigente."}
            </AlertDescription>
          </div>
        </Alert>
      ) : null}

      {!opportunity.is_verified || !opportunity.last_verified_at ? (
        <Alert variant="warning" className="mt-6 max-w-4xl">
          <AlertTriangle />
          <div>
            <AlertTitle>Publicación sin verificación registrada</AlertTitle>
            <AlertDescription>
              Esta ficha todavía no tiene una verificación editorial registrada contra su fuente. Revisá siempre el
              enlace original antes de tomar una decisión.
            </AlertDescription>
          </div>
        </Alert>
      ) : null}

      <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Descripción</CardTitle>
            </CardHeader>
            <CardContent>
              <TextBlock text={opportunity.description} fallback="La fuente no incluyó una descripción." />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Requisitos</CardTitle>
            </CardHeader>
            <CardContent>
              <TextBlock
                text={opportunity.requirements}
                fallback="La fuente original no informó requisitos. Consultá el enlace de origen antes de postularte."
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Documentación requerida</CardTitle>
            </CardHeader>
            <CardContent>
              <TextBlock
                text={opportunity.documentation}
                fallback="La fuente original no detalló documentación requerida."
              />
            </CardContent>
          </Card>

          <Card className="border-forest/15 bg-forest-tint/40">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Landmark className="size-4 text-forest" /> Fuente original
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <dl className="text-sm">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-forest/10 pb-2.5">
                  <dt className="text-muted">Publicado por</dt>
                  <dd className="font-medium text-ink">
                    {opportunity.source_name}
                    <span className="ml-2 text-xs font-normal text-muted">
                      ({OPPORTUNITY_SOURCE_TYPE_LABELS[opportunity.source_type]})
                    </span>
                  </dd>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-forest/10 py-2.5">
                  <dt className="text-muted">Enlace</dt>
                  <dd className="max-w-full truncate font-medium text-forest" title={opportunity.source_url}>
                    {sourceHost}
                  </dd>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-2 pt-2.5">
                  <dt className="text-muted">Última verificación</dt>
                  <dd className="font-medium text-ink">
                    {opportunity.last_verified_at
                      ? formatDate(opportunity.last_verified_at, { hour: "2-digit", minute: "2-digit" })
                      : "Sin verificación registrada"}
                  </dd>
                </div>
              </dl>

              <a
                href={opportunity.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ className: "w-full sm:w-auto" })}
              >
                Consultar la fuente original <ExternalLink />
              </a>

              <p className="flex items-start gap-2 text-xs leading-relaxed text-forest-deep/80">
                <Info className="mt-0.5 size-3.5 shrink-0" />
                <span>
                  {isOfficialSource(opportunity.source_type)
                    ? "Esta publicación proviene de una fuente oficial. La inscripción se realiza en el organismo correspondiente, no en DOCENTIA."
                    : "Esta publicación proviene de un tercero y no es una convocatoria oficial. Verificá las condiciones directamente con quien la publicó."}
                </span>
              </p>
            </CardContent>
          </Card>
        </div>

        <aside className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Datos clave</CardTitle>
            </CardHeader>
            <CardContent className="pt-2">
              <dl className="divide-y divide-line-soft">
                <DetailRow label="Tipo" value={OPPORTUNITY_TYPE_LABELS[opportunity.opportunity_type]} />
                <DetailRow label="Nivel educativo" value={opportunity.education_level || "No informado"} />
                <DetailRow label="Especialidad" value={opportunity.specialty || "No informada"} />
                <DetailRow label="Ubicación" value={location || "No informada"} />
                <DetailRow
                  label="Cargo / contratación"
                  value={opportunity.contract_type || "No informado en la fuente"}
                />
                <DetailRow
                  label="Publicación"
                  value={
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="size-3.5 text-forest/60" />
                      {formatDate(opportunity.published_at)}
                    </span>
                  }
                />
                <DetailRow
                  label="Cierre"
                  value={
                    opportunity.closes_at ? (
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="size-3.5 text-forest/60" />
                        {formatDate(opportunity.closes_at)}
                      </span>
                    ) : (
                      "Sin fecha informada"
                    )
                  }
                />
                <DetailRow label="Estado" value={vigency.label} />
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-5">
              {vigency.isOpen ? (
                user ? (
                  <>
                    <div className="space-y-2.5">
                      <h2 className="text-base font-semibold tracking-[-0.01em] text-ink">Guardar oportunidad</h2>
                      <p className="text-sm leading-relaxed text-muted">
                        Guardala en tu lista privada para encontrarla rápido y llevar tu propio seguimiento.
                      </p>
                      <SaveOpportunityButton
                        opportunityId={opportunity.id}
                        slug={opportunity.slug}
                        isSaved={isSaved}
                      />
                    </div>
                    <Separator />
                    <TrackingForm
                      key={tracking?.updated_at ?? "nuevo"}
                      opportunityId={opportunity.id}
                      slug={opportunity.slug}
                      tracking={tracking}
                    />
                  </>
                ) : (
                  <div className="space-y-3">
                    <Bookmark className="size-5 text-forest" />
                    <h2 className="text-base font-semibold tracking-[-0.01em] text-ink">
                      Guardala y seguí tu postulación
                    </h2>
                    <p className="text-sm leading-relaxed text-muted">
                      Creá tu cuenta gratis o iniciá sesión para guardar esta oportunidad, registrar en qué estado está
                      tu postulación y volver a encontrarla cuando quieras.
                    </p>
                    <div className="flex flex-col gap-2">
                      <Link href={loginHref} className={buttonVariants({ className: "w-full" })}>
                        Iniciar sesión
                      </Link>
                      <Link
                        href="/registro"
                        className={buttonVariants({ variant: "outline", className: "w-full" })}
                      >
                        Crear cuenta gratis
                      </Link>
                    </div>
                  </div>
                )
              ) : (
                <div className="space-y-2">
                  <FileText className="size-5 text-muted" />
                  <h2 className="text-base font-semibold tracking-[-0.01em] text-ink">Publicación no vigente</h2>
                  <p className="text-sm leading-relaxed text-muted">
                    Esta oportunidad ya no admite guardado ni seguimiento activo. Podés consultar el catálogo para ver
                    publicaciones vigentes.
                  </p>
                  <Link
                    href="/oportunidades"
                    className={buttonVariants({ variant: "outline", size: "sm", className: "mt-2 h-9 px-4" })}
                  >
                    Ver oportunidades vigentes
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="rounded-xl border border-line-soft bg-cream-tint/60 p-4 text-xs leading-relaxed text-muted">
            <p className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-forest" />
              <span>
                DOCENTIA reúne y ordena información de fuentes públicas y de terceros. No es un organismo oficial, no
                afirma que una inscripción se haya realizado y no envía postulaciones.
              </span>
            </p>
            {tracking ? (
              <p className="mt-3 flex items-start gap-2 text-forest-deep">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
                <span>Tenés un seguimiento personal guardado para esta oportunidad.</span>
              </p>
            ) : null}
          </div>
        </aside>
      </div>
    </div>
  );
}
