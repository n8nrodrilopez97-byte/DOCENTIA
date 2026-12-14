import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { CATALOG_PAGE_SIZE } from "@/lib/data/opportunities";
import { cn } from "@/lib/utils";
import { buildCatalogQuery, type CatalogSearchParams } from "@/lib/validation/opportunity";

/** Paginación del catálogo público con enlaces compartibles. */
export function CatalogPagination({
  params,
  total,
}: {
  params: CatalogSearchParams;
  total: number;
}) {
  const totalPages = Math.max(1, Math.ceil(total / CATALOG_PAGE_SIZE));
  if (totalPages <= 1) return null;

  const current = Math.min(params.page, totalPages);
  const previous = Math.max(1, current - 1);
  const next = Math.min(totalPages, current + 1);

  return (
    <nav aria-label="Paginación del catálogo" className="flex flex-wrap items-center justify-between gap-3 pt-2">
      <p className="text-sm text-muted">
        Página {current} de {totalPages}
      </p>
      <div className="flex items-center gap-2">
        {current > 1 ? (
          <Link
            href={buildCatalogQuery({ ...params, page: previous })}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-9")}
          >
            <ChevronLeft /> Anterior
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className={cn(buttonVariants({ variant: "outline", size: "sm" }), "pointer-events-none h-9 opacity-50")}
          >
            <ChevronLeft /> Anterior
          </span>
        )}
        {current < totalPages ? (
          <Link
            href={buildCatalogQuery({ ...params, page: next })}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-9")}
          >
            Siguiente <ChevronRight />
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className={cn(buttonVariants({ variant: "outline", size: "sm" }), "pointer-events-none h-9 opacity-50")}
          >
            Siguiente <ChevronRight />
          </span>
        )}
      </div>
    </nav>
  );
}
