import type { Metadata } from "next";
import { FileText } from "lucide-react";
import { ComingSoonPage } from "@/components/dashboard/coming-soon";

export const metadata: Metadata = {
  title: "Mi legajo",
  description: "Títulos, experiencia y documentación profesional del docente.",
};

export default function LegajoPage() {
  return (
    <ComingSoonPage
      icon={FileText}
      eyebrow="Mi legajo"
      title="Legajo profesional digital"
      description="Reuní en un solo lugar tu formación, tu experiencia y la documentación que respalda tu trayectoria docente."
      stage="Etapa 2"
      features={[
        "Títulos y certificaciones con institución formadora",
        "Experiencia docente por institución, nivel y período",
        "Documentación adjunta en almacenamiento privado",
        "Exportación del legajo profesional en un documento ordenado",
      ]}
      note="El legajo va a ser privado y controlado por vos. La documentación se guardará en buckets privados de Supabase Storage, accesibles solo con tu sesión. No se almacenan credenciales de plataformas gubernamentales."
    />
  );
}
