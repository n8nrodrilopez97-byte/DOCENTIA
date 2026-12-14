import type { Metadata } from "next";
import { GraduationCap } from "lucide-react";
import { ComingSoonPage } from "@/components/dashboard/coming-soon";

export const metadata: Metadata = {
  title: "Formación",
  description: "Cursos, capacitaciones y desarrollo profesional docente.",
};

export default function FormacionPage() {
  return (
    <ComingSoonPage
      icon={GraduationCap}
      eyebrow="Formación"
      title="Formación profesional docente"
      description="Cursos, capacitaciones y eventos para seguir creciendo, con información clara sobre sus características y requisitos."
      stage="Etapa 6"
      features={[
        "Cursos y diplomaturas con información verificable",
        "Capacitaciones y eventos educativos",
        "Recursos de formación para el aula",
        "Historial de aprendizaje personal",
      ]}
      note="DOCENTIA no atribuye puntaje oficial ni reconocimiento ministerial a una capacitación sin evidencia verificable. Cada propuesta deberá indicar su institución, modalidad y condiciones."
    />
  );
}
