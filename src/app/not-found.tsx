import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-cream px-5 text-center">
      <Logo size="md" />
      <p className="mt-10 text-xs font-semibold tracking-[0.2em] text-terracotta-deep uppercase">Error 404</p>
      <h1 className="mt-3 font-display text-4xl leading-tight tracking-[-0.015em] text-ink sm:text-5xl">
        No encontramos esta página
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-muted sm:text-base">
        Puede que el enlace haya cambiado o que la sección todavía no esté disponible. Volvé al inicio para seguir
        explorando DOCENTIA.
      </p>
      <Link href="/" className={buttonVariants({ size: "lg", className: "mt-8" })}>
        <ArrowLeft /> Volver al inicio
      </Link>
    </div>
  );
}
