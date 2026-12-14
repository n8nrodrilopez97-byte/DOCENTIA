import { cn } from "@/lib/utils";

export function Avatar({
  initials,
  className,
}: {
  initials: string;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-forest text-xs font-semibold tracking-wide text-cream ring-1 ring-forest/20",
        className,
      )}
    >
      {initials}
    </span>
  );
}
