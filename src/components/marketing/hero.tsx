import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  Check,
  FileText,
  LayoutDashboard,
  LockKeyhole,
  MapPin,
  Sparkles,
  UserRound,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { siteConfig } from "@/config/site";

const heroHighlights = [
  "Empezamos en Tucumán",
  "Datos privados por defecto",
  "Sin convocatorias inventadas",
];

const previewRows = [
  { icon: UserRound, label: "Perfil profesional", detail: "Tus datos y especialidad", status: "Disponible" },
  { icon: LayoutDashboard, label: "Panel docente", detail: "Completitud y accesos", status: "Disponible" },
  { icon: Briefcase, label: "Oportunidades", detail: "Con fuente y verificación", status: "Próximamente" },
  { icon: FileText, label: "Legajo digital", detail: "Títulos y experiencia", status: "Próximamente" },
  { icon: Sparkles, label: "Herramientas docentes", detail: "Planificaciones y rúbricas", status: "Próximamente" },
] as const;

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-line-soft">
      <div
        aria-hidden="true"
        className="surface-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]"
      />
      <div className="container-page relative grid gap-14 py-16 md:py-24 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
        <div className="animate-fade-up">
          <Badge variant="outline" className="border-forest/20 bg-surface/70 px-3 py-1 text-forest">
            <MapPin className="text-terracotta" />
            {siteConfig.province}, {siteConfig.country}
          </Badge>

          <h1 className="mt-6 font-display text-[2.75rem] leading-[1.02] tracking-[-0.02em] text-ink sm:text-6xl lg:text-[4.3rem]">
            Tu carrera docente,
            <br />
            <span className="text-forest italic">en un solo lugar.</span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink/70">
            DOCENTIA reúne las oportunidades laborales, tu trayectoria profesional y las herramientas para enseñar
            mejor. Información clara, con su fuente a la vista y tus datos bajo tu control.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link href="/registro" className={buttonVariants({ size: "lg", className: "group" })}>
              Crear mi cuenta
              <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link href="/login" className={buttonVariants({ variant: "outline", size: "lg" })}>
              Ya tengo cuenta
            </Link>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2.5">
            {heroHighlights.map((item) => (
              <li key={item} className="flex items-center gap-2 text-sm text-muted">
                <span className="flex size-4 items-center justify-center rounded-full bg-forest-tint text-forest">
                  <Check className="size-2.5" strokeWidth={3} />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-lg animate-fade-up [animation-delay:120ms]">
          <div
            aria-hidden="true"
            className="absolute -inset-3 -z-10 rounded-[1.75rem] border border-forest/10 bg-cream-tint/70 sm:-rotate-1"
          />
          <div className="overflow-hidden rounded-2xl border border-line bg-surface p-2 shadow-lifted">
            <div className="rounded-xl bg-cream-tint">
              <div className="flex items-center justify-between gap-3 border-b border-line-soft px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="flex size-9 items-center justify-center rounded-lg bg-forest text-cream">
                    <LayoutDashboard className="size-4" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-ink">Panel docente</p>
                    <p className="text-xs text-muted">Vista previa del producto</p>
                  </div>
                </div>
                <Badge variant="neutral">Etapa 1</Badge>
              </div>

              <ul className="space-y-1 p-2.5">
                {previewRows.map((row) => (
                  <li
                    key={row.label}
                    className="flex items-center justify-between gap-3 rounded-lg bg-surface px-3.5 py-3 ring-1 ring-line-soft/70"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-cream text-forest">
                        <row.icon className="size-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium text-ink">{row.label}</span>
                        <span className="block truncate text-xs text-muted">{row.detail}</span>
                      </span>
                    </span>
                    <Badge variant={row.status === "Disponible" ? "success" : "neutral"} className="shrink-0 normal-case">
                      {row.status}
                    </Badge>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-line-soft px-5 py-3.5 text-xs text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="size-3.5 text-terracotta" /> Tucumán
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <LockKeyhole className="size-3.5 text-forest" /> Perfil privado protegido con RLS
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
