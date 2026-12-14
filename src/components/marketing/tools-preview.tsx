import { CalendarRange, ClipboardCheck, FileStack, Layers, Puzzle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { SectionHeading } from "./section-heading";

const tools = [
  {
    icon: CalendarRange,
    title: "Planificaciones anuales",
    description: "Organizá el año escolar con objetivos, contenidos y criterios de evaluación.",
  },
  {
    icon: Layers,
    title: "Secuencias didácticas",
    description: "Armá secuencias coherentes con actividades y tiempos realistas.",
  },
  {
    icon: FileStack,
    title: "Actividades y recursos",
    description: "Generá propuestas para el aula adaptadas al nivel y la materia.",
  },
  {
    icon: ClipboardCheck,
    title: "Evaluaciones y rúbricas",
    description: "Diseñá instrumentos de evaluación con criterios claros.",
  },
  {
    icon: Puzzle,
    title: "Adaptaciones pedagógicas",
    description: "Pensá ajustes razonables para trayectorias diversas.",
  },
];

export function ToolsPreview() {
  return (
    <section id="herramientas" className="scroll-mt-24 border-b border-line-soft bg-cream-tint py-16 md:py-24">
      <div className="container-page grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div>
          <SectionHeading
            eyebrow="Herramientas docentes"
            title="Menos horas armando papeles. Más tiempo para enseñar."
            description="El asistente docente de DOCENTIA va a acompañar tu práctica con herramientas concretas, pensadas para la escuela argentina y contextualizadas por nivel, materia y jurisdicción."
          />
          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-medium text-muted">
            <span className="size-1.5 rounded-full bg-terracotta" />
            En desarrollo · Etapa 5 del roadmap
          </div>
        </div>

        <div className="space-y-3">
          {tools.map((tool) => (
            <div
              key={tool.title}
              className="flex items-start gap-4 rounded-xl border border-line-soft bg-surface p-5"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-forest-tint text-forest">
                <tool.icon className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-[0.9375rem] font-semibold text-ink">{tool.title}</h3>
                  <Badge variant="neutral">Próximamente</Badge>
                </div>
                <p className="mt-1 text-sm leading-relaxed text-muted">{tool.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
