"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { dashboardModules } from "@/config/navigation";
import { cn } from "@/lib/utils";

export interface SidebarProfile {
  displayName: string;
  email: string;
  initials: string;
  completenessPercent: number;
  isAdmin?: boolean;
}

function isActivePath(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === "/dashboard";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SidebarContent({
  profile,
  onNavigate,
}: {
  profile: SidebarProfile;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col bg-forest-deep text-cream">
      <div className="flex h-[4.5rem] shrink-0 items-center border-b border-white/8 px-5">
        <Logo variant="light" size="sm" href="/dashboard" />
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-5">
        <p className="px-3 text-[0.625rem] font-semibold tracking-[0.2em] text-cream/40 uppercase">Espacio docente</p>
        <nav aria-label="Secciones del panel" className="mt-3 space-y-0.5">
          {dashboardModules.map((item) => {
            const active = isActivePath(pathname, item.href);
            const isSoon = item.status === "proximo";

            return (
              <Link
                key={item.key}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors",
                  active
                    ? "bg-cream/10 font-medium text-cream"
                    : "text-cream/65 hover:bg-white/5 hover:text-cream",
                )}
              >
                {active ? (
                  <span
                    aria-hidden="true"
                    className="absolute top-1/2 left-0 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-terracotta"
                  />
                ) : null}
                <item.icon
                  aria-hidden="true"
                  className={cn("size-[1.1rem] shrink-0", active ? "text-terracotta-tint" : "text-cream/50 group-hover:text-cream/80")}
                />
                <span className="flex-1 truncate">{item.label}</span>
                {isSoon ? (
                  <span title="Próximamente" className="size-1.5 shrink-0 rounded-full bg-terracotta/80">
                    <span className="sr-only">Próximamente</span>
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="shrink-0 border-t border-white/8 p-3">
        {profile.isAdmin ? (
          <Link
            href="/admin/oportunidades"
            onClick={onNavigate}
            className="mb-2 flex items-center gap-2.5 rounded-lg border border-terracotta/25 bg-terracotta/10 px-3 py-2.5 text-xs font-medium text-terracotta-tint transition-colors hover:bg-terracotta/15"
          >
            <ShieldCheck aria-hidden="true" className="size-4 shrink-0" />
            Administración
          </Link>
        ) : null}

        <Link
          href="/dashboard/perfil"
          onClick={onNavigate}
          className="block rounded-xl border border-white/10 bg-white/[0.04] p-4 transition-colors hover:bg-white/[0.07]"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-cream/80">Perfil completado</p>
            <Badge variant="onDark" className="normal-case">
              {profile.completenessPercent}%
            </Badge>
          </div>
          <Progress
            value={profile.completenessPercent}
            className="mt-3 h-1.5 bg-white/10"
            indicatorClassName="bg-terracotta"
            label="Completitud del perfil"
          />
          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium text-cream">{profile.displayName}</span>
              <span className="block truncate text-[0.6875rem] text-cream/45">{profile.email}</span>
            </span>
            <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-cream/40" />
          </div>
        </Link>
      </div>
    </div>
  );
}
