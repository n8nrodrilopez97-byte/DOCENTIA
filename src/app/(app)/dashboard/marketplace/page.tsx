import type { Metadata } from "next";
import { Store } from "lucide-react";
import { ComingSoonPage } from "@/components/dashboard/coming-soon";

export const metadata: Metadata = {
  title: "Marketplace",
  description: "Clases particulares, talleres y recursos educativos de docentes.",
};

export default function MarketplacePage() {
  return (
    <ComingSoonPage
      icon={Store}
      eyebrow="Marketplace"
      title="Marketplace docente"
      description="Un espacio para ofrecer clases particulares, talleres, recursos y servicios profesionales a la comunidad educativa."
      stage="Etapa 6"
      features={[
        "Publicación de clases particulares y talleres",
        "Recursos y material didáctico",
        "Servicios profesionales docentes",
        "Reservas, pagos y calificaciones verificadas",
      ]}
      note="El marketplace se desarrolla después de validar el núcleo de oportunidades laborales. Los ingresos de DOCENTIA en este módulo provendrán de comisiones por operaciones concretadas, nunca del acceso básico a información pública."
    />
  );
}
