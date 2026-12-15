import { redirect } from "next/navigation";

/**
 * Compatibilidad: el catálogo de oportunidades ahora es público y vive en
 * /oportunidades. Se conserva esta ruta para no romper enlaces anteriores.
 */
export default function DashboardOportunidadesPage() {
  redirect("/oportunidades");
}
