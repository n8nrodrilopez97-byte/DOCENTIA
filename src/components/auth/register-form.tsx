"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signUpAction } from "@/lib/auth/actions";
import { initialAuthState } from "@/lib/auth/auth-state";
import { FieldError, FormAlert } from "./form-helpers";
import { PasswordInput } from "./password-input";

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(signUpAction, initialAuthState);
  const errors = state.fieldErrors;

  if (state.status === "success") {
    return (
      <div className="rounded-xl border border-line-soft bg-surface p-6 shadow-soft sm:p-8">
        <span className="flex size-12 items-center justify-center rounded-full bg-success/10 text-success">
          <CheckCircle2 className="size-6" />
        </span>
        <h1 className="mt-5 font-display text-3xl leading-tight text-ink">Revisá tu correo</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">{state.message}</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link href="/login" className="inline-flex h-10 items-center justify-center rounded-md bg-forest px-4 text-sm font-medium text-white hover:bg-forest-deep">
            Ir a iniciar sesión
          </Link>
          <Link
            href="/"
            className="inline-flex h-10 items-center justify-center rounded-md border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-cream-tint"
          >
            Volver al inicio
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <p className="text-xs font-semibold tracking-[0.18em] text-terracotta-deep uppercase">Empezá gratis</p>
      <h1 className="mt-3 font-display text-4xl leading-tight tracking-[-0.015em] text-ink">Creá tu cuenta</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        En pocos minutos tenés tu perfil profesional listo para empezar a ordenar tu carrera docente.
      </p>

      {state.status === "error" && state.message ? (
        <div className="mt-6">
          <FormAlert variant="danger">{state.message}</FormAlert>
        </div>
      ) : null}

      <form action={formAction} className="mt-6 space-y-5" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="firstName" required>
              Nombre
            </Label>
            <Input
              id="firstName"
              name="firstName"
              autoComplete="given-name"
              placeholder="María"
              aria-invalid={Boolean(errors.firstName)}
              aria-describedby={errors.firstName ? "firstName-error" : undefined}
              required
            />
            <FieldError id="firstName-error" message={errors.firstName} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="lastName" required>
              Apellido
            </Label>
            <Input
              id="lastName"
              name="lastName"
              autoComplete="family-name"
              placeholder="Pérez"
              aria-invalid={Boolean(errors.lastName)}
              aria-describedby={errors.lastName ? "lastName-error" : undefined}
              required
            />
            <FieldError id="lastName-error" message={errors.lastName} />
          </div>
        </div>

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
          <Label htmlFor="password" required>
            Contraseña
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
            placeholder="Repetí tu contraseña"
            aria-invalid={Boolean(errors.confirmPassword)}
            aria-describedby={errors.confirmPassword ? "confirmPassword-error" : undefined}
            required
          />
          <FieldError id="confirmPassword-error" message={errors.confirmPassword} />
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? (
            <>
              <Loader2 className="animate-spin" /> Creando tu cuenta…
            </>
          ) : (
            <>
              Crear mi cuenta <ArrowRight />
            </>
          )}
        </Button>

        <p className="text-xs leading-relaxed text-muted">
          Al crear tu cuenta aceptás el tratamiento de tus datos personales conforme a la Ley 25.326. Tu perfil es
          privado: no se publica en búsquedas ni se comparte con terceros.
        </p>
      </form>

      <p className="mt-6 text-sm text-muted">
        ¿Ya tenés cuenta?{" "}
        <Link href="/login" className="font-medium text-forest underline-offset-4 hover:underline">
          Iniciá sesión
        </Link>
      </p>
    </div>
  );
}
