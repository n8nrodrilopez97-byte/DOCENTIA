import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { ComingSoonPage } from "@/components/dashboard/coming-soon";

export const metadata: Metadata = {
  title: "Herramientas docentes",
  description: "Planificaciones, secuencias didácticas, evaluaciones y adaptaciones para la práctica docente.",
};

export default function HerramientasPage() {
  return (
    <ComingSoonPage
      icon={Sparkles}
      eyebrow="Herramientas docentes"
      title="Un asistente para tu práctica diaria"
      description="Planificar, secuenciar y evaluar lleva tiempo. Estas herramientas van a acompañarte con propuestas editables y contextualizadas."
      stage="Etapa 5"
      features={[
        "Planificaciones anuales por nivel y materia",
        "Secuencias didácticas con actividades y tiempos",
        "Evaluaciones y rúbricas con criterios claros",
        "Adaptaciones pedagógicas para trayectorias diversas",
        "Recursos educativos listos para adaptar",
      ]}
      note="Las respuestas se contextualizarán por nivel, materia y jurisdicción cuando exista documentación curricular confiable. DOCENTIA no atribuye puntajes oficiales a las propuestas generadas ni reemplaza el criterio profesional del docente."
    />
  );
}
