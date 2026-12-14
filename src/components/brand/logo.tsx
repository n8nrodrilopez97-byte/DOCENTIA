import Link from "next/link";
import { cn } from "@/lib/utils";
import { siteConfig } from "@/config/site";

type LogoVariant = "dark" | "light";
type LogoSize = "sm" | "md" | "lg";

const sizeMap: Record<LogoSize, { mark: number; text: string; gap: string }> = {
  sm: { mark: 30, text: "text-sm tracking-[0.2em]", gap: "gap-2.5" },
  md: { mark: 36, text: "text-base tracking-[0.22em]", gap: "gap-3" },
  lg: { mark: 44, text: "text-lg tracking-[0.24em]", gap: "gap-3.5" },
};

/** Marca de DOCENTIA: monograma institucional + wordmark. */
export function Logo({
  variant = "dark",
  size = "md",
  withWordmark = true,
  className,
  href = "/",
}: {
  variant?: LogoVariant;
  size?: LogoSize;
  withWordmark?: boolean;
  className?: string;
  href?: string | null;
}) {
  const s = sizeMap[size];
  const content = (
    <span className={cn("inline-flex items-center", s.gap, className)}>
      <LogoMark size={s.mark} variant={variant} />
      {withWordmark ? (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              "font-semibold uppercase",
              s.text,
              variant === "light" ? "text-cream" : "text-forest",
            )}
          >
            {siteConfig.name}
          </span>
        </span>
      ) : null}
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} aria-label={`${siteConfig.name} — inicio`} className="rounded-md">
      {content}
    </Link>
  );
}

function LogoMark({ size, variant }: { size: number; variant: LogoVariant }) {
  const background = variant === "light" ? "#F4F1E9" : "#244B3B";
  const stroke = variant === "light" ? "#244B3B" : "#F4F1E9";
  const accent = "#C17B55";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      role="img"
      aria-label="Monograma DOCENTIA"
      className="shrink-0"
    >
      <rect width="40" height="40" rx="11" fill={background} />
      <path
        d="M13.5 10.75v18.5h5.6c5.35 0 9.15-3.75 9.15-9.25s-3.8-9.25-9.15-9.25h-5.6Z"
        fill="none"
        stroke={stroke}
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <circle cx="29.4" cy="29.4" r="2.6" fill={accent} />
    </svg>
  );
}
