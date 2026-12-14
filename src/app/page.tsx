import { SiteHeader } from "@/components/marketing/site-header";
import { Hero } from "@/components/marketing/hero";
import { Capabilities } from "@/components/marketing/capabilities";
import { OpportunitiesPreview } from "@/components/marketing/opportunities-preview";
import { ToolsPreview } from "@/components/marketing/tools-preview";
import { Benefits } from "@/components/marketing/benefits";
import { CtaBand } from "@/components/marketing/cta-band";
import { SiteFooter } from "@/components/marketing/site-footer";

export default function LandingPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-cream">
      <SiteHeader />
      <main className="flex-1">
        <Hero />
        <Capabilities />
        <OpportunitiesPreview />
        <ToolsPreview />
        <Benefits />
        <CtaBand />
      </main>
      <SiteFooter />
    </div>
  );
}
