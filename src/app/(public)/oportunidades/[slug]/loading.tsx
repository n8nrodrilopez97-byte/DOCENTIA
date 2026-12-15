import { Skeleton } from "@/components/ui/skeleton";

/** Estado de carga de la ficha de una oportunidad. */
export default function OportunidadDetalleLoading() {
  return (
    <div className="container-page py-8 lg:py-12" aria-busy="true" aria-live="polite">
      <span className="sr-only">Cargando oportunidad…</span>

      <Skeleton className="h-4 w-36" aria-hidden="true" />

      <div className="mt-6 max-w-4xl" aria-hidden="true">
        <div className="flex flex-wrap gap-1.5">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-24 rounded-full" />
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
        <Skeleton className="mt-4 h-10 w-full max-w-2xl" />
        <Skeleton className="mt-3 h-4 w-72" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]" aria-hidden="true">
        <div className="space-y-6">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="rounded-xl border border-line-soft bg-surface p-5 shadow-soft sm:p-6">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="mt-4 h-4 w-full" />
              <Skeleton className="mt-2 h-4 w-11/12" />
              <Skeleton className="mt-2 h-4 w-3/4" />
            </div>
          ))}
        </div>
        <div className="space-y-6">
          <div className="rounded-xl border border-line-soft bg-surface p-5 shadow-soft sm:p-6">
            <Skeleton className="h-5 w-28" />
            <div className="mt-5 space-y-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="flex justify-between gap-4">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-28" />
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-line-soft bg-surface p-5 shadow-soft sm:p-6">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="mt-3 h-4 w-full" />
            <Skeleton className="mt-2 h-4 w-4/5" />
            <Skeleton className="mt-5 h-10 w-full rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}
