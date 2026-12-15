import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Bell,
  Briefcase,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  Info,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { dashboardModules } from "@/config/navigation";
import { OPPORTUNITY_TYPE_LABELS } from "@/lib/domain/opportunities";
import type { ProfileCompleteness } from "@/lib/services/profile-completeness";
import { formatDate } from "@/lib/utils";
import type { OpportunityRow, ProfileRow } from "@/types/database";

export interface DashboardOverviewProps {
  profile: ProfileRow | null;
  email: string;
  completeness: ProfileCompleteness;
  opportunities: OpportunityRow[];
  opportunitiesFailed: boolean;
  banners: { welcome?: boolean; passwordUpdated?: boolean; adminDenied?: boolean };
}

function getGreeting() {
  const hour = Number(
    new Intl.DateTimeFormat("es-AR", {
      hour: "numeric",
      hour12: false,
      timeZone: "America/Argentina/Tucuman",
    }).format(new Date()),
  );
  if (hour < 6 || hour >= 20) return "Buenas noches";
  if (hour < 13) return "Buenos días";
  return "Buenas tardes";
}

/** Resumen del panel docente. Componente presentacional: recibe datos ya resueltos. */
export function DashboardOverview({
  profile,
  email,
  completeness,
  opportunities,
  opportunitiesFailed,
  banners,
}: DashboardOverviewProps) {
  const firstName = profile?.first_name?.trim() ?? "";
  const greeting = getGreeting();

  const displayedMissing = completeness.missing.slice(0, 4);
  const rawToday = new Intl.DateTimeFormat("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "America/Argentina/Tucuman",
  }).format(new Date());
  const todayLabel = `${rawToday.charAt(0).toUpperCase()}${rawToday.slice(1)}`;

  return (
    <div className="space-y-6">
      {/* Bienvenida */}
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[0.6875rem] font-semibold tracking-[0.18em] text-terracotta-deep uppercase">Panel docente</p>
          <h1 className="mt-2 font-display text-3xl leading-tight tracking-[-0.015em] text-ink sm:text-4xl">
            {greeting}
            {firstName ? `, ${firstName}` : ""}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted sm:text-[0.9375rem]">
            {profile?.specialty
              ? `Docente de ${profile.education_level || "nivel por definir"} en ${profile.specialty}. Este es el resumen de tu carrera en DOCENTIA.`
              : "Este es el resumen de tu carrera docente en DOCENTIA. Completá tu perfil para aprovechar todas las herramientas."}
          </p>
        </div>
        <p className="text-xs text-muted sm:text-right">{todayLabel}</p>
      </section>

      {banners.welcome ? (
        <Alert variant="success">
          <CheckCircle2 />
          <div>
            <AlertTitle>¡Tu cuenta está lista!</AlertTitle>
            <AlertDescription>
              Completá tu perfil profesional para que el panel refleje tu trayectoria. Te va a llevar menos de dos
              minutos.
            </AlertDescription>
          </div>
        </Alert>
      ) : null}

      {banners.passwordUpdated ? (
        <Alert variant="success">
          <ShieldCheck />
          <div>
            <AlertTitle>Contraseña actualizada</AlertTitle>
            <AlertDescription>Tu contraseña se guardó correctamente y tu sesión sigue activa.</AlertDescription>
          </div>
        </Alert>
      ) : null}

      {banners.adminDenied ? (
        <Alert variant="warning">
          <Info />
          <div>
            <AlertTitle>Acceso administrativo restringido</AlertTitle>
            <AlertDescription>
              Tu cuenta no tiene el rol de administración de oportunidades. Si necesitás ese acceso, solicitá la
              asignación al equipo de DOCENTIA.
            </AlertDescription>
          </div>
        </Alert>
      ) : null}

      {/* Fila 1: perfil + cuenta */}
      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-start justify-between gap-4 space-y-0">
            <div>
              <CardTitle>Completitud de tu perfil profesional</CardTitle>
              <CardDescription>
                Un perfil completo mejora tus alertas y te ayuda a aprovechar mejor el catálogo de oportunidades.
              </CardDescription>
            </div>
            <div className="text-right">
              <span className="font-display text-4xl leading-none text-forest">{completeness.percent}%</span>
              <p className="mt-1 text-[0.6875rem] font-medium tracking-wide text-muted uppercase">Completado</p>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            <Progress value={completeness.percent} label="Completitud del perfil profesional" />

            {profile ? (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-ink/80">
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-terracotta" />
                  {profile.education_level || "Nivel sin definir"}
                </span>
                <span className="text-line">|</span>
                <span>{profile.specialty || "Especialidad sin definir"}</span>
                <span className="text-line">|</span>
                <span>
                  {profile.locality || "Localidad sin definir"}
                  {profile.department ? `, ${profile.department}` : ""}
                </span>
              </div>
            ) : null}

            {completeness.isComplete ? (
              <p className="flex items-start gap-2 text-sm text-success">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                {completeness.percent === 100
                  ? "Tu perfil profesional está completo. Podés actualizarlo cuando cambie tu situación."
                  : "Tus datos obligatorios están completos. Sumá teléfono y biografía para llegar al 100%."}
              </p>
            ) : (
              <div>
                <p className="text-xs font-semibold tracking-wide text-muted uppercase">
                  {completeness.missing.filter((item) => item.required).length > 0
                    ? "Campos pendientes"
                    : "Datos opcionales para terminar de completarlo"}
                </p>
                <ul className="mt-2.5 flex flex-wrap gap-2">
                  {displayedMissing.map((item) => (
                    <li
                      key={item.key}
                      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-cream-tint px-3 py-1 text-xs font-medium text-ink/80"
                    >
                      <Clock3 className="size-3 text-terracotta" />
                      {item.label}
                      {!item.required ? <span className="text-muted">(opcional)</span> : null}
                    </li>
                  ))}
                  {completeness.missing.length > displayedMissing.length ? (
                    <li className="inline-flex items-center rounded-full px-2 py-1 text-xs text-muted">
                      +{completeness.missing.length - displayedMissing.length} más
                    </li>
                  ) : null}
                </ul>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 border-t border-line-soft pt-5">
              <Link href="/dashboard/perfil" className={buttonVariants({ size: "sm", className: "h-9 px-4" })}>
                {completeness.isComplete ? "Revisar mi perfil" : "Completar mi perfil"}
                <ArrowRight />
              </Link>
              <span className="text-xs text-muted">
                {completeness.completed} de {completeness.total} campos completos
                {completeness.missing.length > 0 ? ` · faltan ${completeness.missing.length}` : ""}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-start justify-between gap-3 space-y-0">
            <div>
              <CardTitle>Estado de tu cuenta</CardTitle>
              <CardDescription>Plan y situación actual.</CardDescription>
            </div>
            <CircleDollarSign className="size-5 shrink-0 text-forest/60" />
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-muted">Plan actual</span>
                <Badge variant="default">Gratuito</Badge>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                Incluye tu perfil profesional y el acceso al catálogo de oportunidades. El plan DOCENTIA PRO llega en la
                Etapa 4.
              </p>
            </div>
            <Separator />
            <dl className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">Estado</dt>
                <dd className="inline-flex items-center gap-2 font-medium text-success">
                  <span className="size-1.5 rounded-full bg-success" /> Activa
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">Correo</dt>
                <dd className="truncate font-medium text-ink" title={email}>
                  {email}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">Miembro desde</dt>
                <dd className="font-medium text-ink">
                  {profile?.created_at ? formatDate(profile.created_at) : "Recién registrado/a"}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>
      </div>

      {/* Fila 2: oportunidades + alertas */}
      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-start justify-between gap-3 space-y-0">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle>Oportunidades recientes</CardTitle>
                <Badge variant="success">Disponible</Badge>
              </div>
              <CardDescription>Publicaciones vigentes, verificadas y con fuente identificada.</CardDescription>
            </div>
            <Briefcase className="hidden size-5 shrink-0 text-forest/60 sm:block" />
          </CardHeader>
          <CardContent>
            {opportunitiesFailed ? (
              <Alert variant="warning">
                <AlertCircle />
                <div>
                  <AlertTitle>No pudimos consultar las oportunidades</AlertTitle>
                  <AlertDescription>
                    Revisá que las migraciones de Supabase estén aplicadas. El resto del panel funciona con
                    normalidad.
                  </AlertDescription>
                </div>
              </Alert>
            ) : opportunities.length === 0 ? (
              <div className="rounded-lg border border-dashed border-line bg-cream-tint/60 px-5 py-8 text-center">
                <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-surface text-forest ring-1 ring-line">
                  <Briefcase className="size-5" />
                </span>
                <p className="mt-4 text-sm font-semibold text-ink">Todavía no hay oportunidades publicadas</p>
                <p className="mx-auto mt-1.5 max-w-md text-sm leading-relaxed text-muted">
                  El catálogo ya está abierto, pero solo se llena con información real y verificada de fuentes de
                  Tucumán. No cargamos convocatorias de ejemplo: cada publicación va a mostrar su origen y su fecha de
                  verificación.
                </p>
                <Link
                  href="/oportunidades"
                  className={buttonVariants({ variant: "outline", size: "sm", className: "mt-5 h-9 px-4" })}
                >
                  Explorar el catálogo <ArrowUpRight />
                </Link>
              </div>
            ) : (
              <ul className="divide-y divide-line-soft">
                {opportunities.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-col gap-2 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={item.source_type === "oficial" ? "default" : "neutral"}>
                          {item.source_type === "oficial" ? "Oficial" : "No oficial"}
                        </Badge>
                        <Badge variant="outline">{OPPORTUNITY_TYPE_LABELS[item.opportunity_type]}</Badge>
                      </div>
                      <p className="mt-2 font-medium text-ink">
                        <Link href={`/oportunidades/${item.slug}`} className="transition-colors hover:text-forest">
                          {item.title}
                        </Link>
                      </p>
                      <p className="mt-1 text-sm text-muted">
                        {[item.institution_name, item.locality, item.department].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                    <div className="shrink-0 text-xs text-muted sm:text-right">
                      <p>Publicada el {formatDate(item.published_at)}</p>
                      {item.closes_at ? <p className="mt-0.5">Cierre: {formatDate(item.closes_at)}</p> : null}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-start justify-between gap-3 space-y-0">
            <div>
              <CardTitle>Alertas y notificaciones</CardTitle>
              <CardDescription>Lo que conviene tener en cuenta hoy.</CardDescription>
            </div>
            <Bell className="size-5 shrink-0 text-forest/60" />
          </CardHeader>
          <CardContent className="space-y-3">
            {!completeness.isComplete ? (
              <div className="flex gap-3 rounded-lg border border-warning/25 bg-warning/8 p-3.5">
                <AlertCircle className="mt-0.5 size-4 shrink-0 text-warning" />
                <div className="text-sm">
                  <p className="font-medium text-ink">Tu perfil está incompleto</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    Te faltan {completeness.missing.length} {completeness.missing.length === 1 ? "dato" : "datos"} para
                    llegar al 100%.
                  </p>
                  <Link
                    href="/dashboard/perfil"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-forest hover:underline"
                  >
                    Completar perfil <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="flex gap-3 rounded-lg border border-success/20 bg-success/8 p-3.5">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
                <div className="text-sm">
                  <p className="font-medium text-ink">
                    {completeness.percent === 100 ? "Perfil completo" : "Datos obligatorios completos"}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {completeness.percent === 100
                      ? "Ya cargaste toda tu información profesional. Mantenela actualizada cuando cambie tu situación."
                      : "Los campos opcionales (teléfono y biografía) suman contexto a tu perfil profesional."}
                  </p>
                </div>
              </div>
            )}

            <div className="flex gap-3 rounded-lg border border-line-soft bg-cream-tint p-3.5">
              <Info className="mt-0.5 size-4 shrink-0 text-forest" />
              <div className="text-sm">
                <p className="font-medium text-ink">Catálogo de oportunidades disponible</p>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Ya podés buscar, filtrar, guardar oportunidades y registrar tu seguimiento personal.
                </p>
                <Link
                  href="/oportunidades"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-forest hover:underline"
                >
                  Explorar oportunidades <ArrowRight className="size-3.5" />
                </Link>
              </div>
            </div>

            <div className="flex gap-3 rounded-lg border border-line-soft bg-cream-tint p-3.5">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-forest" />
              <div className="text-sm">
                <p className="font-medium text-ink">Tus datos son privados</p>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Solo vos podés ver tu perfil. Está protegido con reglas de seguridad a nivel de fila (RLS).
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Módulos */}
      <section aria-labelledby="titulo-modulos">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="titulo-modulos" className="text-base font-semibold tracking-[-0.01em] text-ink">
              Módulos de DOCENTIA
            </h2>
            <p className="mt-1 text-sm text-muted">
              Los módulos marcados como próximos todavía no están operativos: se habilitan según el roadmap.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs text-muted">
            <Sparkles className="size-3.5 text-terracotta" />
            {dashboardModules.filter((module) => module.status === "disponible").length} de {dashboardModules.length}{" "}
            disponibles en esta etapa
          </span>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {dashboardModules.map((module) => {
            const available = module.status === "disponible";
            return (
              <Link
                key={module.key}
                href={module.href}
                className="group flex flex-col rounded-xl border border-line-soft bg-surface p-4 transition-all hover:border-forest/20 hover:shadow-soft"
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={
                      available
                        ? "flex size-9 items-center justify-center rounded-lg bg-forest-tint text-forest"
                        : "flex size-9 items-center justify-center rounded-lg bg-cream text-muted"
                    }
                  >
                    <module.icon className="size-[1.1rem]" />
                  </span>
                  {available ? <Badge variant="success">Disponible</Badge> : <Badge variant="neutral">Próximamente</Badge>}
                </div>
                <p className="mt-3 text-sm font-semibold text-ink">{module.label}</p>
                <p className="mt-1 flex-1 text-xs leading-relaxed text-muted">{module.description}</p>
                <span className="mt-3 inline-flex items-center justify-between gap-2 text-xs font-medium text-forest">
                  {available ? "Abrir" : `Planificado · ${module.roadmapStage}`}
                  <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
