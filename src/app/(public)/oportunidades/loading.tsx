import { Skeleton } from "@/components/ui/skeleton";

/** Estado de carga del catálogo mientras se resuelven los datos en el servidor. */
export default function OportunidadesLoading() {
  return (
    <div className="container-page py-10 lg:py-14" aria-busy="true" aria-live="polite">
      <span className="sr-only">Cargando oportunidades…</span>

      <div className="max-w-2xl" aria-hidden="true">
        <Skeleton className="h-3 w-40" />
        <Skeleton className="mt-4 h-10 w-full max-w-xl" />
        <Skeleton className="mt-4 h-4 w-full" />
        <Skeleton className="mt-2 h-4 w-4/5" />
      </div>

      <Skeleton className="mt-8 h-[13rem] w-full rounded-xl sm:h-[9.5rem]" aria-hidden="true" />

      <div className="mt-7 flex items-center justify-between gap-3" aria-hidden="true">
        <Skeleton className="h-4 w-44" />
        <Skeleton className="hidden h-3 w-64 sm:block" />
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-2 xl:grid-cols-3" aria-hidden="true">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="rounded-xl border border-line-soft bg-surface p-5 shadow-soft">
            <div className="flex flex-wrap gap-1.5">
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-5 w-24 rounded-full" />
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
            <Skeleton className="mt-4 h-5 w-11/12" />
            <Skeleton className="mt-2 h-5 w-2/3" />
            <Skeleton className="mt-4 h-4 w-3/4" />
            <Skeleton className="mt-4 h-4 w-1/2" />
            <Skeleton className="mt-5 h-4 w-full" />
            <div className="mt-5 flex items-center justify-between gap-3 border-t border-line-soft pt-4">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-3 w-20" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
