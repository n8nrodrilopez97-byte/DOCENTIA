import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { ConfigNotice } from "@/components/auth/config-notice";

/**
 * Pantalla mostrada cuando el entorno no tiene Supabase configurado.
 * Evita redirecciones confusas y explica cómo completar la configuración.
 */
export function SetupRequired() {
  return (
    <div className="min-h-dvh bg-cream">
      <header className="border-b border-line-soft bg-cream/90">
        <div className="mx-auto flex h-[4.5rem] max-w-6xl items-center justify-between px-5 sm:px-8">
          <Logo size="sm" />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-forest"
          >
            <ArrowLeft className="size-4" /> Volver al inicio
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-xl px-5 py-14 sm:px-8">
        <ConfigNotice />
      </main>
    </div>
  );
}
