import type { ReactNode } from "react";

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="text-xs leading-relaxed font-medium text-danger">
      {message}
    </p>
  );
}

export function FormAlert({
  variant,
  title,
  children,
}: {
  variant: "danger" | "success" | "warning" | "info";
  title?: string;
  children: ReactNode;
}) {
  const styles: Record<typeof variant, string> = {
    danger: "border-danger/25 bg-danger/8 text-danger-ink",
    success: "border-success/20 bg-success/8 text-success-ink",
    warning: "border-warning/25 bg-warning/8 text-warning-ink",
    info: "border-forest/15 bg-forest-tint/70 text-forest-deep",
  };

  return (
    <div role="alert" className={`rounded-lg border px-4 py-3 text-sm leading-relaxed ${styles[variant]}`}>
      {title ? <p className="font-semibold">{title}</p> : null}
      <div className={title ? "mt-1" : undefined}>{children}</div>
    </div>
  );
}
