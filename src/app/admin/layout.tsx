import Link from "next/link";
import { LogOut } from "lucide-react";
import type { ReactNode } from "react";
import { Logo } from "@/components/brand/logo";
import { Button, buttonVariants } from "@/components/ui/button";
import { SetupRequired } from "@/components/dashboard/setup-required";
import { signOutAction } from "@/lib/auth/actions";
import { requireAdmin } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/config";

// El panel administrativo depende de la sesión y del rol: nunca se prerenderiza.
export const dynamic = "force-dynamic";

const adminNav = [
  { label: "Oportunidades", href: "/admin/oportunidades" },
  { label: "Fuentes", href: "/admin/fuentes" },
] as const;

export default async function AdminLayout({ children }: { children: ReactNode }) {
  if (!isSupabaseConfigured()) {
    return <SetupRequired />;
  }

  const user = await requireAdmin("/admin/oportunidades");

  return (
    <div className="min-h-dvh bg-cream">
      <header className="sticky top-0 z-40 border-b border-line-soft bg-surface/95 backdrop-blur-md">
        <div className="container-page flex h-[4.5rem] items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            <Logo size="sm" />
            <span className="hidden rounded-full border border-terracotta/25 bg-terracotta-tint px-2.5 py-0.5 text-[0.6875rem] font-semibold tracking-[0.12em] text-terracotta-deep uppercase sm:inline-flex">
              Administración
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="hidden max-w-48 truncate text-xs text-muted xl:block">{user.email}</span>
            <Link
              href="/dashboard"
              className={buttonVariants({ variant: "outline", size: "sm", className: "h-9 px-3.5" })}
            >
              Volver al panel
            </Link>
            <form action={signOutAction}>
              <Button type="submit" variant="ghost" size="icon" aria-label="Cerrar sesión" title="Cerrar sesión">
                <LogOut />
              </Button>
            </form>
          </div>
        </div>
        <div className="border-t border-line-soft">
          <nav aria-label="Navegación administrativa" className="container-page flex items-center gap-1 py-1.5">
            {adminNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-md px-3 py-1.5 text-sm font-medium text-ink/75 transition-colors hover:bg-cream-tint hover:text-forest"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main className="container-page py-6 lg:py-8">{children}</main>
    </div>
  );
}
