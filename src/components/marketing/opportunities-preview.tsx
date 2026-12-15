import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  Clock,
  Lightbulb,
  Megaphone,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { SectionHeading } from "./section-heading";

const opportunityTypes = [
  { icon: Briefcase, label: "Cargo docente", detail: "Horas y cátedras de planta" },
  { icon: Clock, label: "Horas cátedra", detail: "Vacantes por espacio curricular" },
  { icon: UserCheck, label: "Suplencia", detail: "Coberturas transitorias" },
  { icon: Megaphone, label: "Convocatoria", detail: "Llamados y concursos oficiales" },
  { icon: Building2, label: "Institución privada", detail: "Vacantes de colegios e institutos" },
  { icon: BookOpen, label: "Clases particulares", detail: "Oportunidades de apoyo escolar" },
  { icon: Lightbulb, label: "Talleres y proyectos", detail: "Propuestas educativas y extracurriculares" },
] as const;

export function OpportunitiesPreview() {
  return (
    <section id="oportunidades" className="relative scroll-mt-24 overflow-hidden bg-forest text-cream">
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.08] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:56px_56px]"
      />
      <div className="container-page relative grid gap-12 py-16 md:py-24 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div>
          <SectionHeading
            tone="dark"
            eyebrow="Oportunidades laborales"
            title="Encontrá dónde enseñar, sabiendo de dónde viene cada oportunidad."
            description="El corazón de DOCENTIA es el catálogo de oportunidades. Cada publicación identifica su origen, conserva el enlace a la fuente original y registra cuándo fue verificada por última vez."
          />

          <div className="mt-8 rounded-xl border border-white/12 bg-white/[0.05] p-5 sm:p-6">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="size-5 text-terracotta-tint" />
              <p className="font-semibold text-cream">Catálogo abierto con información verificada</p>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-cream/70">
              Solo publicamos oportunidades con fuente identificable, fecha de publicación y verificación registrada.
              Si todavía no hay publicaciones reales de Tucumán, vas a ver el catálogo vacío: no vamos a inventar
              convocatorias ni a presentar publicaciones de terceros como oficiales.
            </p>
            <Link
              href="/oportunidades"
              className={buttonVariants({ variant: "accent", size: "sm", className: "mt-4 h-9 px-4" })}
            >
              Explorar oportunidades <ArrowRight />
            </Link>
          </div>
        </div>

        <div>
          <div className="grid gap-3 sm:grid-cols-2">
            {opportunityTypes.map((type) => (
              <div
                key={type.label}
                className="flex items-start gap-3.5 rounded-xl border border-white/10 bg-white/[0.04] p-4 transition-colors hover:bg-white/[0.08]"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-cream/10 text-cream">
                  <type.icon className="size-4" />
                </span>
                <span>
                  <span className="block text-sm font-medium text-cream">{type.label}</span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-cream/60">{type.detail}</span>
                </span>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2.5 text-xs text-cream/65">
            <Badge variant="onDark">Origen visible</Badge>
            <Badge variant="onDark">Enlace original</Badge>
            <Badge variant="onDark">Última verificación</Badge>
            <Badge variant="onDark">Estado de vigencia</Badge>
          </div>
        </div>
      </div>
    </section>
  );
}
