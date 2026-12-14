"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { SidebarContent, type SidebarProfile } from "./sidebar-content";

/** Menú lateral deslizable para móviles y tablets. */
export function MobileNav({ profile }: { profile: SidebarProfile }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Abrir menú de navegación"
        aria-expanded={open}
        aria-controls="menu-lateral-docente"
        className="inline-flex size-10 items-center justify-center rounded-md border border-line bg-surface text-forest transition-colors hover:bg-cream-tint lg:hidden"
      >
        <Menu className="size-5" />
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navegación">
          <button
            type="button"
            aria-label="Cerrar menú"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-ink/50 backdrop-blur-[2px]"
          />
          <div
            id="menu-lateral-docente"
            className="absolute inset-y-0 left-0 w-[min(19rem,86vw)] shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar menú"
              className="absolute top-4 right-3 z-10 inline-flex size-9 items-center justify-center rounded-md text-cream/80 hover:bg-white/10 hover:text-cream"
            >
              <X className="size-5" />
            </button>
            <SidebarContent profile={profile} onNavigate={() => setOpen(false)} />
          </div>
        </div>
      ) : null}
    </>
  );
}
