import Link from "next/link";
import { Search, X } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import type { CatalogFacets } from "@/lib/data/opportunities";
import { EDUCATION_LEVELS, SPECIALTY_SUGGESTIONS } from "@/lib/domain/education";
import { OPPORTUNITY_TYPE_LABELS, OPPORTUNITY_TYPES } from "@/lib/domain/opportunities";
import {
  CATALOG_ORDER_LABELS,
  CATALOG_ORDERS,
  hasActiveCatalogFilters,
  type CatalogSearchParams,
} from "@/lib/validation/opportunity";

function uniqueSorted(values: readonly string[]) {
  return Array.from(new Set(values.map((value) => value.trim()).filter(Boolean))).sort((a, b) =>
    a.localeCompare(b, "es"),
  );
}

/**
 * Filtros del catálogo público. Formulario GET nativo: funciona sin JavaScript
 * y deja los filtros en la URL para compartir o volver atrás.
 */
export function CatalogFilters({
  params,
  facets,
}: {
  params: CatalogSearchParams;
  facets: CatalogFacets;
}) {
  const levels = uniqueSorted([...EDUCATION_LEVELS, ...facets.educationLevels]);
  const specialties = uniqueSorted([...SPECIALTY_SUGGESTIONS, ...facets.specialties]);
  const hasFilters = hasActiveCatalogFilters(params) || params.orden !== "recientes";

  return (
    <form
      method="get"
      action="/oportunidades"
      role="search"
      aria-label="Filtrar oportunidades"
      className="rounded-xl border border-line-soft bg-surface p-4 shadow-soft sm:p-5"
    >
      <div className="grid gap-4 md:grid-cols-12">
        <div className="space-y-1.5 md:col-span-6">
          <Label htmlFor="filtro-q">Buscar</Label>
          <Input
            id="filtro-q"
            name="q"
            type="search"
            defaultValue={params.q}
            placeholder="Título, institución o especialidad"
            maxLength={120}
          />
        </div>

        <div className="space-y-1.5 md:col-span-3">
          <Label htmlFor="filtro-tipo">Tipo de oportunidad</Label>
          <Select id="filtro-tipo" name="tipo" defaultValue={params.tipo}>
            <option value="">Todos los tipos</option>
            {OPPORTUNITY_TYPES.map((type) => (
              <option key={type} value={type}>
                {OPPORTUNITY_TYPE_LABELS[type]}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-1.5 md:col-span-3">
          <Label htmlFor="filtro-orden">Ordenar por</Label>
          <Select id="filtro-orden" name="orden" defaultValue={params.orden}>
            {CATALOG_ORDERS.map((order) => (
              <option key={order} value={order}>
                {CATALOG_ORDER_LABELS[order]}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-1.5 md:col-span-3">
          <Label htmlFor="filtro-nivel">Nivel educativo</Label>
          <Select id="filtro-nivel" name="nivel" defaultValue={params.nivel}>
            <option value="">Todos los niveles</option>
            {levels.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-1.5 md:col-span-3">
          <Label htmlFor="filtro-especialidad">Especialidad o área</Label>
          <Input
            id="filtro-especialidad"
            name="especialidad"
            defaultValue={params.especialidad}
            placeholder="Ej.: Matemática"
            list="lista-especialidades"
            maxLength={80}
          />
          <datalist id="lista-especialidades">
            {specialties.map((specialty) => (
              <option key={specialty} value={specialty} />
            ))}
          </datalist>
        </div>

        <div className="space-y-1.5 md:col-span-3">
          <Label htmlFor="filtro-localidad">Localidad</Label>
          <Input
            id="filtro-localidad"
            name="localidad"
            defaultValue={params.localidad}
            placeholder="Ej.: San Miguel de Tucumán"
            list="lista-localidades"
            maxLength={80}
          />
          <datalist id="lista-localidades">
            {facets.localities.map((locality) => (
              <option key={locality} value={locality} />
            ))}
          </datalist>
        </div>

        <div className="flex items-end gap-2 md:col-span-3">
          <Button type="submit" className="flex-1">
            <Search /> Buscar
          </Button>
          {hasFilters ? (
            <Link
              href="/oportunidades"
              className={buttonVariants({ variant: "ghost", className: "px-3" })}
              aria-label="Limpiar filtros"
            >
              <X /> Limpiar
            </Link>
          ) : null}
        </div>
      </div>
    </form>
  );
}
