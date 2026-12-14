import { SidebarContent, type SidebarProfile } from "./sidebar-content";

/** Sidebar fija para escritorio. */
export function AppSidebar({ profile }: { profile: SidebarProfile }) {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 lg:block">
      <SidebarContent profile={profile} />
    </aside>
  );
}
