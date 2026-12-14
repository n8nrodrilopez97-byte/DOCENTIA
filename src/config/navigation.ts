import {
  Briefcase,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Settings,
  Sparkles,
  Store,
  UserRound,
  type LucideIcon,
} from "lucide-react";

export type ModuleStatus = "disponible" | "proximo";

export interface DashboardModule {
  key: string;
  label: string;
  href: string;
  icon: LucideIcon;
  description: string;
  status: ModuleStatus;
  /** Etapa del roadmap en la que se habilita (solo para módulos próximos). */
  roadmapStage?: string;
}

/**
 * Navegación del dashboard docente.
 * Los módulos no implementados se marcan como "próximo" y no se presentan
 * como funcionalidades operativas.
 */
export const dashboardModules: readonly DashboardModule[] = [
  {
    key: "inicio",
    label: "Inicio",
    href: "/dashboard",
    icon: LayoutDashboard,
    description: "Resumen de tu actividad y accesos rápidos.",
    status: "disponible",
  },
  {
    key: "oportunidades",
    label: "Oportunidades",
    href: "/oportunidades",
    icon: Briefcase,
    description: "Cargos, horas cátedra, suplencias y convocatorias con fuente verificada.",
    status: "disponible",
  },
  {
    key: "perfil",
    label: "Mi perfil",
    href: "/dashboard/perfil",
    icon: UserRound,
    description: "Tus datos profesionales y la completitud de tu perfil.",
    status: "disponible",
  },
  {
    key: "legajo",
    label: "Mi legajo",
    href: "/dashboard/legajo",
    icon: FileText,
    description: "Títulos, experiencia y documentación profesional.",
    status: "proximo",
    roadmapStage: "Etapa 2",
  },
  {
    key: "herramientas",
    label: "Herramientas docentes",
    href: "/dashboard/herramientas",
    icon: Sparkles,
    description: "Planificaciones, secuencias, rúbricas y adaptaciones.",
    status: "proximo",
    roadmapStage: "Etapa 5",
  },
  {
    key: "formacion",
    label: "Formación",
    href: "/dashboard/formacion",
    icon: GraduationCap,
    description: "Cursos, capacitaciones y tu historial de aprendizaje.",
    status: "proximo",
    roadmapStage: "Etapa 6",
  },
  {
    key: "marketplace",
    label: "Marketplace",
    href: "/dashboard/marketplace",
    icon: Store,
    description: "Clases particulares, talleres y recursos educativos.",
    status: "proximo",
    roadmapStage: "Etapa 6",
  },
  {
    key: "configuracion",
    label: "Configuración",
    href: "/dashboard/configuracion",
    icon: Settings,
    description: "Cuenta, privacidad y preferencias de notificaciones.",
    status: "disponible",
  },
] as const;

export function getModuleByKey(key: string): DashboardModule | undefined {
  return dashboardModules.find((item) => item.key === key);
}
