import { ArrowUpRight, Briefcase, FileText, GraduationCap, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { SectionHeading } from "./section-heading";

const modules = [
  {
    icon: Briefcase,
    title: "Oportunidades laborales",
    status: "Etapa 2 · En preparación",
    statusVariant: "accent" as const,
    description:
      "Cargos, horas cátedra, suplencias, convocatorias oficiales y vacantes de instituciones privadas de Tucumán.",
    points: [
      "Fuente y enlace original en cada publicación",
      "Fecha de publicación, cierre y última verificación",
      "Búsqueda por localidad, nivel y especialidad",
    ],
  },
  {
    icon: FileText,
    title: "Perfil y legajo profesional",
    status: "Perfil disponible",
    statusVariant: "success" as const,
    description:
      "Tu trayectoria ordenada en un perfil profesional y un legajo digital que crece con cada etapa de tu carrera.",
    points: [
      "Perfil docente con nivel de completitud",
      "Títulos y experiencia en un solo legajo (Etapa 2)",
      "Información privada, sin exposición pública por defecto",
    ],
  },
  {
    icon: Sparkles,
    title: "Herramientas docentes",
    status: "Etapa 5",
    statusVariant: "neutral" as const,
    description:
      "Un asistente para preparar planificaciones, secuencias didácticas, actividades, evaluaciones y rúbricas.",
    points: [
      "Contextualizado por nivel y materia",
      "Adaptaciones pedagógicas y recursos",
      "Sin atribuir puntajes oficiales sin respaldo",
    ],
  },
  {
    icon: GraduationCap,
    title: "Formación y marketplace",
    status: "Etapa 6",
    statusVariant: "neutral" as const,
    description:
      "Cursos, capacitaciones y espacios para ofrecer clases particulares, talleres y recursos educativos.",
    points: [
      "Formación con información verificable",
      "Historial de aprendizaje personal",
      "Publicación de servicios profesionales",
    ],
  },
];

export function Capabilities() {
  return (
    <section id="producto" className="scroll-mt-24 border-b border-line-soft bg-cream py-16 md:py-24">
      <div className="container-page">
        <SectionHeading
          eyebrow="Qué es DOCENTIA"
          title="Todo lo que necesitás para avanzar en tu carrera, ordenado en un solo panel."
          description="Dejá de buscar entre grupos, comunicados y documentos dispersos. DOCENTIA organiza tu información profesional y te muestra qué oportunidades existen, de dónde provienen y qué te falta para aprovecharlas."
        />

        <div className="mt-12 grid gap-4 md:grid-cols-2">
          {modules.map((module, index) => (
            <article
              key={module.title}
              className="group relative flex flex-col rounded-xl border border-line-soft bg-surface p-6 transition-shadow hover:shadow-soft sm:p-7"
            >
              <div className="flex items-start justify-between gap-4">
                <span
                  className={
                    index % 3 === 1
                      ? "flex size-11 items-center justify-center rounded-lg bg-terracotta-tint text-terracotta-deep"
                      : "flex size-11 items-center justify-center rounded-lg bg-forest-tint text-forest"
                  }
                >
                  <module.icon className="size-5" />
                </span>
                <Badge variant={module.statusVariant}>{module.status}</Badge>
              </div>

              <h3 className="mt-5 text-lg font-semibold tracking-[-0.01em] text-ink">{module.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{module.description}</p>

              <ul className="mt-5 space-y-2.5 border-t border-line-soft pt-5">
                {module.points.map((point) => (
                  <li key={point} className="flex gap-2.5 text-sm text-ink/75">
                    <ArrowUpRight aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-terracotta" />
                    {point}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <p className="mt-6 text-xs leading-relaxed text-muted">
          Las etapas indicadas corresponden al roadmap público del producto. Los módulos marcados como próximos
          todavía no están operativos y se habilitan a medida que cumplen los estándares de verificación de DOCENTIA.
        </p>
      </div>
    </section>
  );
}
