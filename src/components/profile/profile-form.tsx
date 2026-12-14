"use client";

import { useActionState, useState } from "react";
import { CheckCircle2, Loader2, Lock, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { updateProfileAction } from "@/app/(app)/dashboard/perfil/actions";
import { toFieldErrors } from "@/lib/validation/errors";
import { PROFILE_LIMITS, profileSchema, type ProfileInput } from "@/lib/validation/profile";
import {
  initialProfileState,
  readProfileFormData,
  type ProfileFormState,
} from "@/lib/validation/profile-form";
import {
  EDUCATION_LEVELS,
  PROFESSIONAL_STATUSES,
  PROVINCES,
  SPECIALTY_SUGGESTIONS,
  TUCUMAN_DEPARTMENTS,
  getLocalitiesForDepartment,
} from "@/lib/domain/education";
import { FieldError, FormAlert } from "@/components/auth/form-helpers";

/**
 * Valida en el navegador con el mismo esquema Zod que usa el servidor y luego
 * envía la acción. El servidor vuelve a validar siempre.
 */
async function validateAndSave(prevState: ProfileFormState, formData: FormData): Promise<ProfileFormState> {
  const parsed = profileSchema.safeParse(readProfileFormData(formData));
  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisá los campos marcados para continuar.",
      fieldErrors: toFieldErrors(parsed.error),
    };
  }
  return updateProfileAction(prevState, formData);
}

export function ProfileForm({
  defaultValues,
  email,
}: {
  defaultValues: ProfileInput;
  email: string;
}) {
  const [state, formAction, pending] = useActionState(validateAndSave, initialProfileState);
  const [department, setDepartment] = useState(defaultValues.department);
  const [bioLength, setBioLength] = useState(defaultValues.bio.length);
  const errors = state.fieldErrors;

  const localities = getLocalitiesForDepartment(department);
  const datalistId = "localidades-sugeridas";

  const describedBy = (field: string, hintId?: string) => {
    const ids = [errors[field] ? `${field}-error` : null, hintId ?? null].filter(Boolean);
    return ids.length > 0 ? ids.join(" ") : undefined;
  };

  return (
    <form action={formAction} className="space-y-6" noValidate>
      {state.status === "error" && state.message ? <FormAlert variant="danger">{state.message}</FormAlert> : null}
      {state.status === "success" && state.message ? (
        <FormAlert variant="success">
          <span className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
            <span>{state.message}</span>
          </span>
        </FormAlert>
      ) : null}

      {/* Datos personales ------------------------------------------------- */}
      <section className="space-y-5" aria-labelledby="datos-personales-titulo">
        <h2 id="datos-personales-titulo" className="text-sm font-semibold text-ink">
          Datos personales
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="firstName" required>
              Nombre
            </Label>
            <Input
              id="firstName"
              name="firstName"
              autoComplete="given-name"
              defaultValue={defaultValues.firstName}
              aria-invalid={Boolean(errors.firstName)}
              aria-describedby={describedBy("firstName")}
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
              defaultValue={defaultValues.lastName}
              aria-invalid={Boolean(errors.lastName)}
              aria-describedby={describedBy("lastName")}
              required
            />
            <FieldError id="lastName-error" message={errors.lastName} />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="email">Correo electrónico</Label>
            <div className="relative">
              <Input id="email" type="email" value={email} readOnly disabled className="pr-9" />
              <Lock aria-hidden="true" className="absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted" />
            </div>
            <p className="text-xs text-muted">Es el correo de tu cuenta y no se edita desde el perfil.</p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="phone">Teléfono</Label>
            <Input
              id="phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="Ej.: 381 555 1234"
              defaultValue={defaultValues.phone}
              maxLength={PROFILE_LIMITS.phoneMax}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={describedBy("phone", "phone-hint")}
            />
            <FieldError id="phone-error" message={errors.phone} />
            {!errors.phone ? (
              <p id="phone-hint" className="text-xs text-muted">
                Opcional. Solo se usa para contacto profesional dentro de la plataforma.
              </p>
            ) : null}
          </div>
        </div>
      </section>

      {/* Ubicación ------------------------------------------------------- */}
      <section className="space-y-5 border-t border-line-soft pt-6" aria-labelledby="ubicacion-titulo">
        <h2 id="ubicacion-titulo" className="text-sm font-semibold text-ink">
          Ubicación
        </h2>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="province" required>
              Provincia
            </Label>
            <Select
              id="province"
              name="province"
              defaultValue={defaultValues.province}
              aria-invalid={Boolean(errors.province)}
              aria-describedby={describedBy("province", "province-hint")}
            >
              {PROVINCES.map((province) => (
                <option key={province} value={province}>
                  {province}
                </option>
              ))}
            </Select>
            <FieldError id="province-error" message={errors.province} />
            <p id="province-hint" className="text-xs text-muted">
              Por ahora solo Tucumán. Otras provincias, en la Etapa 7.
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="department" required>
              Departamento
            </Label>
            <Select
              id="department"
              name="department"
              value={department}
              onChange={(event) => setDepartment(event.target.value)}
              aria-invalid={Boolean(errors.department)}
              aria-describedby={describedBy("department")}
              required
            >
              <option value="" disabled>
                Seleccioná tu departamento
              </option>
              {TUCUMAN_DEPARTMENTS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
            <FieldError id="department-error" message={errors.department} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="locality" required>
              Localidad
            </Label>
            <Input
              id="locality"
              name="locality"
              autoComplete="address-level2"
              placeholder={department ? "Escribí tu localidad" : "Elegí primero el departamento"}
              defaultValue={defaultValues.locality}
              list={datalistId}
              maxLength={PROFILE_LIMITS.localityMax}
              aria-invalid={Boolean(errors.locality)}
              aria-describedby={describedBy("locality", "locality-hint")}
              required
            />
            <datalist id={datalistId}>
              {localities.map((locality) => (
                <option key={locality} value={locality} />
              ))}
            </datalist>
            <FieldError id="locality-error" message={errors.locality} />
            <p id="locality-hint" className="text-xs text-muted">
              {localities.length > 0
                ? "Podés elegir una sugerencia o escribir otra localidad."
                : "Escribí el nombre de tu localidad."}
            </p>
          </div>
        </div>
      </section>

      {/* Trayectoria ----------------------------------------------------- */}
      <section className="space-y-5 border-t border-line-soft pt-6" aria-labelledby="trayectoria-titulo">
        <h2 id="trayectoria-titulo" className="text-sm font-semibold text-ink">
          Trayectoria profesional
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="educationLevel" required>
              Nivel educativo
            </Label>
            <Select
              id="educationLevel"
              name="educationLevel"
              defaultValue={defaultValues.educationLevel}
              aria-invalid={Boolean(errors.educationLevel)}
              aria-describedby={describedBy("educationLevel")}
              required
            >
              <option value="" disabled>
                Seleccioná tu nivel
              </option>
              {EDUCATION_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </Select>
            <FieldError id="educationLevel-error" message={errors.educationLevel} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="specialty" required>
              Especialidad o área de enseñanza
            </Label>
            <Input
              id="specialty"
              name="specialty"
              placeholder="Ej.: Matemática, Lengua y Literatura…"
              defaultValue={defaultValues.specialty}
              list="especialidades-sugeridas"
              maxLength={PROFILE_LIMITS.specialtyMax}
              aria-invalid={Boolean(errors.specialty)}
              aria-describedby={describedBy("specialty", "specialty-hint")}
              required
            />
            <datalist id="especialidades-sugeridas">
              {SPECIALTY_SUGGESTIONS.map((item) => (
                <option key={item} value={item} />
              ))}
            </datalist>
            <FieldError id="specialty-error" message={errors.specialty} />
            <p id="specialty-hint" className="text-xs text-muted">
              Podés elegir una sugerencia o escribir tu especialidad.
            </p>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="professionalStatus" required>
            Situación profesional
          </Label>
          <Select
            id="professionalStatus"
            name="professionalStatus"
            defaultValue={defaultValues.professionalStatus}
            aria-invalid={Boolean(errors.professionalStatus)}
            aria-describedby={describedBy("professionalStatus")}
            required
          >
            <option value="" disabled>
              Seleccioná tu situación actual
            </option>
            {PROFESSIONAL_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </Select>
          <FieldError id="professionalStatus-error" message={errors.professionalStatus} />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="bio">Biografía profesional</Label>
            <span className="text-xs text-muted">
              {bioLength}/{PROFILE_LIMITS.bioMax}
            </span>
          </div>
          <Textarea
            id="bio"
            name="bio"
            rows={5}
            placeholder="Contá brevemente tu trayectoria, tus áreas de interés y qué tipo de oportunidades buscás."
            defaultValue={defaultValues.bio}
            maxLength={PROFILE_LIMITS.bioMax}
            onChange={(event) => setBioLength(event.target.value.length)}
            aria-invalid={Boolean(errors.bio)}
            aria-describedby={describedBy("bio", "bio-hint")}
          />
          <FieldError id="bio-error" message={errors.bio} />
          <p id="bio-hint" className="text-xs text-muted">
            Opcional. Se muestra únicamente dentro de tu espacio privado.
          </p>
        </div>
      </section>

      <div className="flex flex-col gap-3 border-t border-line-soft pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs leading-relaxed text-muted">
          Tu perfil es privado y solo vos podés verlo y editarlo.
        </p>
        <Button type="submit" size="lg" disabled={pending} className="sm:min-w-48">
          {pending ? (
            <>
              <Loader2 className="animate-spin" /> Guardando cambios…
            </>
          ) : (
            <>
              <Save /> Guardar cambios
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
