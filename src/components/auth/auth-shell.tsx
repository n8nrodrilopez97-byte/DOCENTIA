import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { siteConfig } from "@/config/site";

const highlights = [
  "Oportunidades con fuente y verificación",
  "Perfil y legajo profesional privados",
  "Herramientas para tu práctica docente",
];

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh bg-cream lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
      {/* Panel institucional (escritorio) */}
      <aside className="relative hidden overflow-hidden bg-forest text-cream lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:52px_52px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -left-24 size-80 rounded-full border border-white/10"
        />

        <div className="relative">
          <Logo variant="light" size="md" />
        </div>

        <div className="relative max-w-md">
          <p className="text-xs font-semibold tracking-[0.2em] text-terracotta-tint uppercase">Plataforma docente</p>
          <p className="mt-5 font-display text-[2.75rem] leading-[1.05] tracking-[-0.015em]">
            {siteConfig.tagline.split(",")[0]},
            <br />
            <span className="text-terracotta-tint italic">{siteConfig.tagline.split(",")[1]?.trim()}</span>
          </p>
          <p className="mt-5 text-[0.9375rem] leading-relaxed text-cream/70">
            DOCENTIA organiza tu trayectoria profesional y te acerca las oportunidades y herramientas para crecer
            como docente. Empezamos en {siteConfig.province}.
          </p>
        </div>

        <ul className="relative space-y-3">
          {highlights.map((item) => (
            <li key={item} className="flex items-center gap-3 text-sm text-cream/80">
              <span className="flex size-5 items-center justify-center rounded-full bg-white/10">
                <Check className="size-3" strokeWidth={3} />
              </span>
              {item}
            </li>
          ))}
        </ul>
      </aside>

      {/* Contenido */}
      <main className="flex min-h-dvh flex-col">
        <div className="flex items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
          <div className="lg:hidden">
            <Logo size="sm" />
          </div>
          <Link
            href="/"
            className="ml-auto inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-forest"
          >
            <ArrowLeft className="size-4" />
            Volver al inicio
          </Link>
        </div>

        <div className="flex flex-1 items-start justify-center px-5 pt-4 pb-12 sm:items-center sm:px-8 lg:px-12">
          <div className="w-full max-w-md">{children}</div>
        </div>

        <div className="px-5 pb-6 text-center text-xs text-muted sm:px-8 lg:px-12">
          Tus datos personales son privados y están protegidos. DOCENTIA no reemplaza a los organismos oficiales.
        </div>
      </main>
    </div>
  );
}
