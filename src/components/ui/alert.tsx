import type { HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const alertVariants = cva(
  "relative flex w-full items-start gap-3 rounded-lg border px-4 py-3 text-sm leading-relaxed [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:shrink-0",
  {
    variants: {
      variant: {
        info: "border-forest/15 bg-forest-tint/70 text-forest-deep [&>svg]:text-forest",
        warning: "border-warning/25 bg-warning/8 text-warning-ink [&>svg]:text-warning",
        success: "border-success/20 bg-success/8 text-success-ink [&>svg]:text-success",
        danger: "border-danger/25 bg-danger/8 text-danger-ink [&>svg]:text-danger",
      },
    },
    defaultVariants: { variant: "info" },
  },
);

export interface AlertProps extends HTMLAttributes<HTMLDivElement>, VariantProps<typeof alertVariants> {}

export function Alert({ className, variant, ...props }: AlertProps) {
  return <div role="status" className={cn(alertVariants({ variant }), className)} {...props} />;
}

export function AlertTitle({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("font-semibold", className)} {...props} />;
}

export function AlertDescription({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("text-[0.8125rem] leading-relaxed opacity-90", className)} {...props} />;
}
