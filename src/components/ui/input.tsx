import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export const fieldControlClass =
  "flex h-10 w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink shadow-[inset_0_1px_0_rgba(37,42,39,0.02)] transition-colors placeholder:text-muted/70 focus:border-forest-soft focus:outline-none focus:ring-2 focus:ring-forest/15 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-danger aria-invalid:ring-danger/15";

export type InputProps = InputHTMLAttributes<HTMLInputElement>;

export function Input({ className, ...props }: InputProps) {
  return <input className={cn(fieldControlClass, className)} {...props} />;
}
