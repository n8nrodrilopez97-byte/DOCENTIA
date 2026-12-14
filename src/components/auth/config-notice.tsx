import { AlertTriangle, Terminal } from "lucide-react";

const requiredVars = ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY"];

/**
 * Aviso mostrado cuando el entorno no tiene credenciales de Supabase.
 * Explica exactamente qué configurar sin inventar credenciales.
 */
export function ConfigNotice() {
  return (
    <div className="rounded-xl border border-warning/30 bg-surface p-6 shadow-soft sm:p-7">
      <span className="flex size-11 items-center justify-center rounded-lg bg-warning/10 text-warning">
        <AlertTriangle className="size-5" />
      </span>
      <h1 className="mt-4 text-xl font-semibold tracking-[-0.01em] text-ink">
        La autenticación todavía no está conectada
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        La interfaz de DOCENTIA está lista, pero este entorno no tiene las credenciales públicas de Supabase. Para
        habilitar el registro, el inicio de sesión y la recuperación de contraseña:
      </p>

      <ol className="mt-5 space-y-3 text-sm leading-relaxed text-ink/80">
        <li className="flex gap-3">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-forest-tint text-xs font-semibold text-forest">
            1
          </span>
          <span>
            Creá un proyecto en Supabase (o usá uno existente) y copiá <code className="rounded bg-cream px-1.5 py-0.5 text-xs">.env.example</code> a{" "}
            <code className="rounded bg-cream px-1.5 py-0.5 text-xs">.env.local</code>.
          </span>
        </li>
        <li className="flex gap-3">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-forest-tint text-xs font-semibold text-forest">
            2
          </span>
          <span>Completá estas variables con los valores de Project Settings → API:</span>
        </li>
        <li className="flex gap-3">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-forest-tint text-xs font-semibold text-forest">
            3
          </span>
          <span>
            Aplicá las migraciones de <code className="rounded bg-cream px-1.5 py-0.5 text-xs">supabase/migrations</code> y configurá la URL de redirección{" "}
            <code className="rounded bg-cream px-1.5 py-0.5 text-xs">/auth/callback</code>.
          </span>
        </li>
      </ol>

      <div className="mt-5 rounded-lg bg-forest-deep p-4 font-mono text-xs leading-relaxed text-cream/90">
        <p className="flex items-center gap-2 text-cream/60">
          <Terminal className="size-3.5" /> Variables requeridas
        </p>
        {requiredVars.map((name) => (
          <p key={name} className="mt-1.5">
            <span className="text-terracotta-tint">{name}</span>
            <span className="text-cream/50">=...</span>
          </p>
        ))}
      </div>

      <p className="mt-4 text-xs leading-relaxed text-muted">
        El paso a paso completo está en <code className="rounded bg-cream px-1.5 py-0.5">README.md</code>. Las claves
        privadas nunca se configuran en el cliente.
      </p>
    </div>
  );
}
