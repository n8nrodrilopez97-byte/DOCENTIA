import { Skeleton } from "@/components/ui/skeleton";

/** Estado de carga de la lista privada de oportunidades guardadas. */
export default function GuardadasLoading() {
  return (
    <div className="container-page py-8 lg:py-12" aria-busy="true" aria-live="polite">
      <span className="sr-only">Cargando tus oportunidades guardadas…</span>

      <Skeleton className="h-4 w-36" aria-hidden="true" />
      <div className="mt-6 max-w-2xl" aria-hidden="true">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="mt-3 h-10 w-72" />
        <Skeleton className="mt-3 h-4 w-full" />
        <Skeleton className="mt-2 h-4 w-4/5" />
      </div>

      <div className="mt-8 space-y-4" aria-hidden="true">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="rounded-xl border border-line-soft bg-surface p-5 shadow-soft sm:p-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:justify-between">
              <div className="flex-1">
                <div className="flex flex-wrap gap-1.5">
                  <Skeleton className="h-5 w-16 rounded-full" />
                  <Skeleton className="h-5 w-24 rounded-full" />
                  <Skeleton className="h-5 w-20 rounded-full" />
                </div>
                <Skeleton className="mt-4 h-6 w-3/4" />
                <Skeleton className="mt-3 h-4 w-1/2" />
                <Skeleton className="mt-4 h-16 w-full rounded-lg" />
              </div>
              <div className="w-full space-y-2 lg:w-60">
                <Skeleton className="h-10 w-full rounded-lg" />
                <Skeleton className="h-10 w-full rounded-lg" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
