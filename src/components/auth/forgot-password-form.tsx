"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ArrowLeft, ArrowRight, Loader2, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { forgotPasswordAction } from "@/lib/auth/actions";
import { initialAuthState } from "@/lib/auth/auth-state";
import { FieldError, FormAlert } from "./form-helpers";

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState(forgotPasswordAction, initialAuthState);

  if (state.status === "success") {
    return (
      <div>
        <span className="flex size-12 items-center justify-center rounded-full bg-success/10 text-success">
          <MailCheck className="size-6" />
        </span>
        <h1 className="mt-5 font-display text-3xl leading-tight text-ink">Revisá tu correo</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">{state.message}</p>
        <p className="mt-4 text-xs leading-relaxed text-muted">
          El enlace tiene una vigencia limitada. Si no llega en unos minutos, revisá la carpeta de spam o volvé a
          solicitarlo.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-flex h-10 items-center justify-center gap-2 rounded-md bg-forest px-4 text-sm font-medium text-white hover:bg-forest-deep"
        >
          <ArrowLeft className="size-4" /> Volver a iniciar sesión
        </Link>
      </div>
    );
  }

  return (
    <div>
      <p className="text-xs font-semibold tracking-[0.18em] text-terracotta-deep uppercase">Recuperar acceso</p>
      <h1 className="mt-3 font-display text-4xl leading-tight tracking-[-0.015em] text-ink">
        ¿Olvidaste tu contraseña?
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Ingresá el correo con el que te registraste y te enviamos un enlace para crear una contraseña nueva.
      </p>

      {state.status === "error" && state.message ? (
        <div className="mt-6">
          <FormAlert variant="danger">{state.message}</FormAlert>
        </div>
      ) : null}

      <form action={formAction} className="mt-6 space-y-5" noValidate>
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
            aria-invalid={Boolean(state.fieldErrors.email)}
            aria-describedby={state.fieldErrors.email ? "email-error" : undefined}
            required
          />
          <FieldError id="email-error" message={state.fieldErrors.email} />
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? (
            <>
              <Loader2 className="animate-spin" /> Enviando enlace…
            </>
          ) : (
            <>
              Enviar enlace de recuperación <ArrowRight />
            </>
          )}
        </Button>
      </form>

      <p className="mt-6 text-sm text-muted">
        <Link href="/login" className="inline-flex items-center gap-1.5 font-medium text-forest underline-offset-4 hover:underline">
          <ArrowLeft className="size-4" /> Volver a iniciar sesión
        </Link>
      </p>
    </div>
  );
}
