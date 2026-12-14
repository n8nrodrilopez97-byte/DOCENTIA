import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export function CtaBand() {
  return (
    <section className="bg-cream py-16 md:py-24">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-2xl bg-forest px-6 py-12 shadow-lifted sm:px-10 md:px-14 md:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full border border-white/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -bottom-32 size-72 rounded-full bg-terracotta/15 blur-2xl"
          />

          <div className="relative grid items-center gap-9 lg:grid-cols-[1.35fr_auto]">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.2em] text-terracotta-tint uppercase">Empezá hoy</p>
              <h2 className="mt-4 font-display text-3xl leading-[1.1] tracking-[-0.015em] text-cream sm:text-4xl md:text-[2.6rem]">
                Tu próxima etapa profesional empieza con un perfil ordenado.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-cream/70">
                Creá tu cuenta, completá tu perfil docente y preparate para el catálogo de oportunidades. El registro
                ya está disponible y es gratuito.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
              <Link href="/registro" className={buttonVariants({ variant: "accent", size: "lg", className: "group" })}>
                Crear mi cuenta
                <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/login"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className: "border-white/25 bg-transparent text-cream hover:border-white/45 hover:bg-white/10",
                })}
              >
                Ingresar
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
