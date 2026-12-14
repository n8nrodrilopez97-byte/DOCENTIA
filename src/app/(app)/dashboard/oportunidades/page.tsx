import type { Metadata } from "next";
import Link from "next/link";
import {
  BadgeCheck,
  BookOpen,
  Briefcase,
  Building2,
  CalendarClock,
  Clock,
  ExternalLink,
  Landmark,
  Lightbulb,
  Megaphone,
  Search,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/dashboard/page-header";
import {
  OPPORTUNITY_STATUS_LABELS,
  OPPORTUNITY_TYPE_LABELS,
  OPPORTUNITY_SOURCE_TYPE_LABELS,
} from "@/lib/domain/opportunities";

export const metadata: Metadata = {
  title: "Oportunidades",
  description: "Catálogo de oportunidades laborales docentes con fuente y verificación.",
};

const typeIcons = {
  cargo_docente: Briefcase,
  horas_catedra: Clock,
  suplencia: UserCheck,
  convocatoria: Megaphone,
  institucion_privada: Building2,
  clases_particulares: BookOpen,
  taller_proyecto: Lightbulb,
} as const;

const plannedSources = [
  "Ministerio de Educación de Tucumán",
  "SIME — Sistema de Información y Monitoreo Educativo",
  "Juntas de Clasificación",
  "Comunicados oficiales",
  "Instituciones educativas privadas",
  "Convocatorias públicas",
];

const trustPoints = [
  {
    icon: ExternalLink,
    title: "Fuente original",
    text: "Cada publicación conserva el enlace a su origen. Las oportunidades oficiales mantienen su enlace de forma obligatoria.",
  },
  {
    icon: BadgeCheck,
    title: "Verificación registrada",
    text: "El catálogo distingue publicaciones verificadas de las que están pendientes, con fecha de última revisión.",
  },
  {
    icon: CalendarClock,
    title: "Vigencia clara",
    text: "Estados explícitos: pendiente de revisión, publicada, actualizada, vencida, cerrada o rechazada.",
  },
  {
    icon: ShieldCheck,
    title: "Origen sin ambigüedad",
    text: "Una publicación comunitaria nunca se presenta como convocatoria oficial, aunque haya sido revisada.",
  },
];

export default function OportunidadesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Oportunidades"
        title="Catálogo de oportunidades laborales"
        description="El núcleo de DOCENTIA: cargos, horas cátedra, suplencias y convocatorias de Tucumán, con su origen y estado de verificación a la vista."
        actions={
          <Link href="/dashboard" className={buttonVariants({ variant: "outline", size: "sm", className: "h-9 px-4" })}>
            Volver al inicio
          </Link>
        }
      />

      <Alert variant="info">
        <Briefcase />
        <div>
          <AlertTitle>Catálogo en preparación · Etapa 2</AlertTitle>
          <AlertDescription>
            La búsqueda, los filtros, el guardado y el seguimiento de oportunidades se habilitan en la próxima etapa.
            Cuando esté disponible, cada registro mostrará datos reales y su fuente. No se cargan convocatorias de
            ejemplo.
          </AlertDescription>
        </div>
      </Alert>

      <section aria-labelledby="tipos-oportunidad">
        <h2 id="tipos-oportunidad" className="text-base font-semibold tracking-[-0.01em] text-ink">
          Tipos de oportunidad previstos
        </h2>
        <p className="mt-1 text-sm text-muted">El modelo de datos ya contempla estos siete tipos.</p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {Object.entries(OPPORTUNITY_TYPE_LABELS).map(([key, label]) => {
            const Icon = typeIcons[key as keyof typeof typeIcons];
            return (
              <div key={key} className="flex items-start gap-3 rounded-xl border border-line-soft bg-surface p-4">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-forest-tint text-forest">
                  <Icon className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-medium text-ink">{label}</p>
                  <p className="mt-0.5 text-xs text-muted">Habilitado en Etapa 2</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Cómo se garantiza la confianza</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            {trustPoints.map((point) => (
              <div key={point.title} className="rounded-lg border border-line-soft bg-cream-tint/50 p-4">
                <point.icon className="size-4 text-terracotta" />
                <p className="mt-2.5 text-sm font-semibold text-ink">{point.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted">{point.text}</p>
              </div>
            ))}
            <div className="sm:col-span-2 rounded-lg border border-line-soft p-4">
              <p className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">Estados contemplados</p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {Object.entries(OPPORTUNITY_STATUS_LABELS).map(([key, label]) => (
                  <Badge key={key} variant="outline" className="normal-case">
                    {label}
                  </Badge>
                ))}
              </div>
              <p className="mt-3 text-xs leading-relaxed text-muted">
                Orígenes: {Object.values(OPPORTUNITY_SOURCE_TYPE_LABELS).join(" · ")}.
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-5">
          <Card>
            <CardHeader className="flex-row items-start justify-between space-y-0">
              <div>
                <CardTitle>Publicaciones</CardTitle>
                <p className="mt-1 text-sm text-muted">Todavía no hay oportunidades cargadas.</p>
              </div>
              <Briefcase className="size-5 text-forest/60" />
            </CardHeader>
            <CardContent>
              <div className="rounded-lg border border-dashed border-line bg-cream-tint/60 px-4 py-6 text-center">
                <Search className="mx-auto size-5 text-muted" />
                <p className="mt-3 text-sm font-medium text-ink">El catálogo abre en la Etapa 2</p>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Estamos definiendo las fuentes oficiales y el circuito de verificación antes de publicar.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Fuentes que vamos a relevar</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2.5">
                {plannedSources.map((source) => (
                  <li key={source} className="flex items-start gap-2.5 text-xs leading-relaxed text-ink/75">
                    <Landmark className="mt-0.5 size-3.5 shrink-0 text-forest/60" />
                    {source}
                  </li>
                ))}
              </ul>
              <p className="mt-3 border-t border-line-soft pt-3 text-xs leading-relaxed text-muted">
                La recopilación automática solo se habilitará cuando las condiciones de acceso y uso de cada fuente lo
                permitan. Si no es posible, la carga será manual y verificada por administradores.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
