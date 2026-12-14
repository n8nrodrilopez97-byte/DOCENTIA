import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowLeft, Check, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/dashboard/page-header";

export function ComingSoonPage({
  icon: Icon,
  eyebrow,
  title,
  description,
  stage,
  features,
  note,
}: {
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  description: string;
  stage: string;
  features: readonly string[];
  note: string;
}) {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={eyebrow}
        title={title}
        description={description}
        actions={
          <Link href="/dashboard" className={buttonVariants({ variant: "outline", size: "sm", className: "h-9 px-4" })}>
            <ArrowLeft /> Volver al inicio
          </Link>
        }
      />

      <Card className="overflow-hidden">
        <CardContent className="space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-forest-tint text-forest">
              <Icon className="size-6" />
            </span>
            <div>
              <Badge variant="accent">Próximo desarrollo · {stage}</Badge>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Este módulo todavía no está operativo. Forma parte del roadmap de DOCENTIA y se habilita cuando cumple
                los estándares de verificación y privacidad del producto.
              </p>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold tracking-[0.14em] text-muted uppercase">Qué va a incluir</p>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-2.5 rounded-lg border border-line-soft bg-cream-tint/60 px-4 py-3 text-sm text-ink/80"
                >
                  <Check className="mt-0.5 size-4 shrink-0 text-terracotta" />
                  {feature}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-start gap-3 rounded-lg border border-line bg-cream-tint p-4 text-sm leading-relaxed text-muted">
            <Info className="mt-0.5 size-4 shrink-0 text-forest" />
            <p>{note}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
