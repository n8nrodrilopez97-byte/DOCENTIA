import type { HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[0.6875rem] font-semibold tracking-[0.04em] uppercase whitespace-nowrap [&_svg]:size-3",
  {
    variants: {
      variant: {
        default: "border-forest/15 bg-forest-tint text-forest",
        accent: "border-terracotta/25 bg-terracotta-tint text-terracotta-deep",
        neutral: "border-line bg-cream text-muted",
        outline: "border-line bg-transparent text-muted",
        success: "border-success/20 bg-success/10 text-success",
        warning: "border-warning/25 bg-warning/10 text-warning",
        danger: "border-danger/20 bg-danger/10 text-danger",
        onDark: "border-white/15 bg-white/10 text-cream",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
