"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { buttonVariants } from "@/components/ui/button";
import { marketingNav } from "@/config/site";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-line-soft bg-cream/90 backdrop-blur-md">
      <div className="container-page flex h-[4.5rem] items-center justify-between gap-6">
        <Logo size="md" />

        <nav aria-label="Navegación principal" className="hidden items-center gap-8 lg:flex">
          {marketingNav.map((item) => (
            <Link
              key={item.label}
              href={item.href.startsWith("/") ? item.href : `/${item.href}`}
              className="text-sm font-medium text-ink/75 transition-colors hover:text-forest"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Link href="/login" className={buttonVariants({ variant: "ghost", size: "sm", className: "h-9 px-3.5" })}>
            Ingresar
          </Link>
          <Link href="/registro" className={buttonVariants({ size: "sm", className: "h-9 px-4" })}>
            Crear cuenta
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="menu-movil"
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
          className="inline-flex size-10 items-center justify-center rounded-md border border-line bg-surface text-forest lg:hidden"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      <div
        id="menu-movil"
        className={cn(
          "overflow-hidden border-t border-line-soft bg-cream transition-[max-height] duration-300 lg:hidden",
          open ? "max-h-[26rem]" : "max-h-0 border-t-0",
        )}
      >
        <nav aria-label="Navegación móvil" className="container-page flex flex-col gap-1 py-4">
          {marketingNav.map((item) => (
            <Link
              key={item.label}
              href={item.href.startsWith("/") ? item.href : `/${item.href}`}
              onClick={() => setOpen(false)}
              className="rounded-md px-2 py-2.5 text-[0.9375rem] font-medium text-ink/80 hover:bg-cream-deep hover:text-forest"
            >
              {item.label}
            </Link>
          ))}
          <div className="mt-3 grid grid-cols-2 gap-3 border-t border-line-soft pt-4">
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className={buttonVariants({ variant: "outline", className: "w-full" })}
            >
              Ingresar
            </Link>
            <Link
              href="/registro"
              onClick={() => setOpen(false)}
              className={buttonVariants({ className: "w-full" })}
            >
              Crear cuenta
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
