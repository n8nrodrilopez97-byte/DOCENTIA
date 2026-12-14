import { SectionHeading } from "./section-heading";

const benefits = [
  {
    number: "01",
    title: "Información con origen",
    description:
      "Cada oportunidad conserva su fuente original, su enlace y la fecha de última verificación. Sabés exactamente qué estás mirando antes de postularte.",
  },
  {
    number: "02",
    title: "Privacidad por defecto",
    description:
      "Tu perfil y tu legajo son privados. Solo vos accedés a tus datos personales y nunca aparecen en búsquedas públicas ni se usan para entrenar modelos.",
  },
  {
    number: "03",
    title: "Hecho para Tucumán, pensado para Argentina",
    description:
      "Empezamos por las particularidades de la provincia y diseñamos la plataforma para sumar jurisdicciones sin mezclar procedimientos ni normativas.",
  },
  {
    number: "04",
    title: "Sin datos inventados",
    description:
      "No publicamos convocatorias sin respaldo ni atribuimos puntajes oficiales sin evidencia. Lo que todavía no está disponible, se informa con claridad.",
  },
];

export function Benefits() {
  return (
    <section id="para-docentes" className="scroll-mt-24 border-b border-line-soft bg-cream py-16 md:py-24">
      <div className="container-page">
        <SectionHeading
          align="center"
          eyebrow="Para docentes"
          title="Confianza, orden y tiempo para lo que importa."
          description="DOCENTIA está pensada para docentes, estudiantes avanzados de profesorados y profesionales de la educación que quieren desarrollar su carrera con información seria."
        />

        <div className="mt-12 grid gap-px overflow-hidden rounded-xl border border-line-soft bg-line-soft sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((benefit) => (
            <article key={benefit.number} className="flex flex-col bg-surface p-6 sm:p-7">
              <span className="font-display text-3xl text-terracotta">{benefit.number}</span>
              <h3 className="mt-4 text-base font-semibold tracking-[-0.01em] text-ink">{benefit.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{benefit.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
