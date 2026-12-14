import { LogOut } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { signOutAction } from "@/lib/auth/actions";
import { MobileNav } from "./mobile-nav";
import type { SidebarProfile } from "./sidebar-content";

export function DashboardHeader({ profile }: { profile: SidebarProfile }) {
  return (
    <header className="sticky top-0 z-30 border-b border-line-soft bg-cream/90 backdrop-blur-md">
      <div className="flex h-[4.5rem] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <MobileNav profile={profile} />

        <div className="hidden min-w-0 lg:block">
          <p className="text-sm font-medium text-ink">Panel docente</p>
          <p className="text-xs text-muted">Tucumán, Argentina</p>
        </div>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <Badge variant="default" className="hidden sm:inline-flex">
            Plan gratuito
          </Badge>

          <div className="flex items-center gap-2.5 rounded-full border border-line bg-surface py-1 pr-1 pl-1 sm:pl-3">
            <span className="hidden max-w-36 text-right sm:block">
              <span className="block truncate text-xs leading-tight font-medium text-ink">{profile.displayName}</span>
              <span className="block text-[0.625rem] leading-tight text-muted">Cuenta docente</span>
            </span>
            <Avatar initials={profile.initials} className="size-8" />
          </div>

          <form action={signOutAction}>
            <Button type="submit" variant="ghost" size="icon" aria-label="Cerrar sesión" title="Cerrar sesión">
              <LogOut />
            </Button>
          </form>
        </div>
      </div>
    </header>
  );
}
