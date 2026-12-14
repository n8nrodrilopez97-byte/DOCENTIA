"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signInAction } from "@/lib/auth/actions";
import { initialAuthState } from "@/lib/auth/auth-state";
import { FieldError, FormAlert } from "./form-helpers";
import { PasswordInput } from "./password-input";

export function LoginForm({ next, initialMessage }: { next: string; initialMessage?: string | null }) {
  const [state, formAction, pending] = useActionState(signInAction, initialAuthState);
  const errors = state.fieldErrors;

  return (
    <div>
      <p className="text-xs font-semibold tracking-[0.18em] text-terracotta-deep uppercase">Tu cuenta</p>
      <h1 className="mt-3 font-display text-4xl leading-tight tracking-[-0.015em] text-ink">Ingresá a DOCENTIA</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Accedé a tu perfil profesional, tu panel docente y, cuando esté disponible, al catálogo de oportunidades.
      </p>

      <div className="mt-6 space-y-3">
        {initialMessage && !state.message ? <FormAlert variant="warning">{initialMessage}</FormAlert> : null}
        {state.status === "error" && state.message ? <FormAlert variant="danger">{state.message}</FormAlert> : null}
      </div>

      <form action={formAction} className="mt-6 space-y-5" noValidate>
        <input type="hidden" name="next" value={next} />

        <div className="space-y-1.5">
          <Label htmlFor="email" required>
            Correo electrónico
          </Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="nombre@correo.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
            required
          />
          <FieldError id="email-error" message={errors.email} />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="password" required>
              Contraseña
            </Label>
            <Link href="/recuperar" className="text-xs font-medium text-forest underline-offset-4 hover:underline">
              ¿Olvidaste tu contraseña?
            </Link>
          </div>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="current-password"
            placeholder="Tu contraseña"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "password-error" : undefined}
            required
          />
          <FieldError id="password-error" message={errors.password} />
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? (
            <>
              <Loader2 className="animate-spin" /> Ingresando…
            </>
          ) : (
            <>
              Ingresar <ArrowRight />
            </>
          )}
        </Button>
      </form>

      <p className="mt-6 text-sm text-muted">
        ¿Todavía no tenés cuenta?{" "}
        <Link href="/registro" className="font-medium text-forest underline-offset-4 hover:underline">
          Creá tu cuenta gratis
        </Link>
      </p>
    </div>
  );
}
