import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/** Bloque de carga con la paleta de la marca. Decorativo: siempre `aria-hidden`. */
export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div aria-hidden="true" className={cn("animate-pulse rounded-md bg-cream-deep/80", className)} {...props} />;
}
