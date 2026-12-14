"use client";

import { useActionState } from "react";
import { Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { updatePasswordAction } from "@/lib/auth/actions";
import { initialAuthState } from "@/lib/auth/auth-state";
import { FieldError, FormAlert } from "./form-helpers";
import { PasswordInput } from "./password-input";

export function ResetPasswordForm() {
  const [state, formAction, pending] = useActionState(updatePasswordAction, initialAuthState);
  const errors = state.fieldErrors;

  return (
    <div>
      <p className="text-xs font-semibold tracking-[0.18em] text-terracotta-deep uppercase">Seguridad</p>
      <h1 className="mt-3 font-display text-4xl leading-tight tracking-[-0.015em] text-ink">Creá una contraseña nueva</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Elegí una contraseña que no uses en otros sitios. Al guardarla vas a ingresar directamente a tu panel.
      </p>

      {state.status === "error" && state.message ? (
        <div className="mt-6">
          <FormAlert variant="danger">{state.message}</FormAlert>
        </div>
      ) : null}

      <form action={formAction} className="mt-6 space-y-5" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="password" required>
            Contraseña nueva
          </Label>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="new-password"
            placeholder="Mínimo 8 caracteres, con letras y números"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "password-error" : "password-hint"}
            required
          />
          <FieldError id="password-error" message={errors.password} />
          {!errors.password ? (
            <p id="password-hint" className="text-xs text-muted">
              Al menos 8 caracteres, con una letra y un número.
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="confirmPassword" required>
            Repetí la contraseña
          </Label>
          <PasswordInput
            id="confirmPassword"
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Repetí la contraseña nueva"
            aria-invalid={Boolean(errors.confirmPassword)}
            aria-describedby={errors.confirmPassword ? "confirmPassword-error" : undefined}
            required
          />
          <FieldError id="confirmPassword-error" message={errors.confirmPassword} />
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? (
            <>
              <Loader2 className="animate-spin" /> Guardando contraseña…
            </>
          ) : (
            <>
              <ShieldCheck /> Guardar contraseña nueva
            </>
          )}
        </Button>
      </form>
    </div>
  );
}
