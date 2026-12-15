"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Loader2, Save } from "lucide-react";
import { saveOpportunityAction } from "@/app/admin/actions";
import { FieldError, FormAlert } from "@/components/auth/form-helpers";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { EDUCATION_LEVELS } from "@/lib/domain/education";
import {
  OPPORTUNITY_SOURCE_TYPES,
  OPPORTUNITY_SOURCE_TYPE_LABELS,
  OPPORTUNITY_TYPES,
  OPPORTUNITY_TYPE_LABELS,
} from "@/lib/domain/opportunities";
import { initialOpportunityActionState } from "@/lib/validation/opportunity";
import type { AdminOpportunityFormValues } from "./form-values";

export interface AdminSourceOption {
  id: string;
  name: string;
  url: string;
  sourceType: string;
}

/**
 * Formulario administrativo de alta y edición. Toda oportunidad nueva nace
 * como "pendiente de revisión"; publicar o rechazar se hace desde la ficha.
 */
export function AdminOpportunityForm({
  mode,
  opportunityId,
  defaults,
  sources,
}: {
  mode: "create" | "edit";
  opportunityId?: string;
  defaults: AdminOpportunityFormValues;
  sources: readonly AdminSourceOption[];
}) {
  const [state, formAction, pending] = useActionState(saveOpportunityAction, initialOpportunityActionState);
  const values = { ...defaults, ...(state.values ?? {}) };
  const errors = state.fieldErrors;

  return (
    <form action={formAction} className="space-y-6" noValidate>
      {opportunityId ? <input type="hidden" name="id" value={opportunityId} /> : null}

      {state.status === "error" && state.message ? (
        <FormAlert variant="danger" title="No pudimos guardar">
          {state.message}
        </FormAlert>
      ) : null}
      {state.status === "success" && state.message ? (
        <FormAlert variant="success">{state.message}</FormAlert>
      ) : null}

      <section className="rounded-xl border border-line-soft bg-surface p-5 shadow-soft sm:p-6">
        <h2 className="text-base font-semibold tracking-[-0.01em] text-ink">Publicación</h2>
        <p className="mt-1 text-sm text-muted">
          Transcribí la información tal como figura en la fuente original. No completes requisitos ni fechas por
          inferencia.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="opp-title" required>
              Título
            </Label>
            <Input
              id="opp-title"
              name="title"
              defaultValue={values.title}
              maxLength={140}
              placeholder="Ej.: Suplencia de Matemática para 3.º año"
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? "opp-title-error" : undefined}
              required
            />
            <FieldError id="opp-title-error" message={errors.title} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="opp-type" required>
              Tipo de oportunidad
            </Label>
            <Select
              id="opp-type"
              name="opportunityType"
              defaultValue={values.opportunityType || "suplencia"}
              aria-invalid={Boolean(errors.opportunityType)}
              aria-describedby={errors.opportunityType ? "opp-type-error" : undefined}
            >
              {OPPORTUNITY_TYPES.map((type) => (
                <option key={type} value={type}>
                  {OPPORTUNITY_TYPE_LABELS[type]}
                </option>
              ))}
            </Select>
            <FieldError id="opp-type-error" message={errors.opportunityType} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="opp-contract">Tipo de cargo o contratación</Label>
            <Input
              id="opp-contract"
              name="contractType"
              defaultValue={values.contractType}
              maxLength={100}
              placeholder="Ej.: Suplencia, horas cátedra, contrato privado"
              aria-invalid={Boolean(errors.contractType)}
              aria-describedby={errors.contractType ? "opp-contract-error" : undefined}
            />
            <FieldError id="opp-contract-error" message={errors.contractType} />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="opp-description" required>
              Descripción
            </Label>
            <Textarea
              id="opp-description"
              name="description"
              defaultValue={values.description}
              rows={5}
              maxLength={5000}
              placeholder="Descripción de la oportunidad según la fuente original."
              aria-invalid={Boolean(errors.description)}
              aria-describedby={errors.description ? "opp-description-error" : undefined}
              required
            />
            <FieldError id="opp-description-error" message={errors.description} />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="opp-requirements">Requisitos</Label>
            <Textarea
              id="opp-requirements"
              name="requirements"
              defaultValue={values.requirements}
              rows={4}
              maxLength={5000}
              placeholder="Solo si la fuente los informa."
              aria-invalid={Boolean(errors.requirements)}
              aria-describedby={errors.requirements ? "opp-requirements-error" : undefined}
            />
            <FieldError id="opp-requirements-error" message={errors.requirements} />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="opp-documentation">Documentación requerida</Label>
            <Textarea
              id="opp-documentation"
              name="documentation"
              defaultValue={values.documentation}
              rows={3}
              maxLength={3000}
              placeholder="Solo si la fuente la detalla."
              aria-invalid={Boolean(errors.documentation)}
              aria-describedby={errors.documentation ? "opp-documentation-error" : undefined}
            />
            <FieldError id="opp-documentation-error" message={errors.documentation} />
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-line-soft bg-surface p-5 shadow-soft sm:p-6">
        <h2 className="text-base font-semibold tracking-[-0.01em] text-ink">Ubicación y clasificación</h2>
        <p className="mt-1 text-sm text-muted">
          El modelo admite cualquier provincia de Argentina. Tucumán es el mercado inicial.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1.5 lg:col-span-2">
            <Label htmlFor="opp-institution">Institución o entidad convocante</Label>
            <Input
              id="opp-institution"
              name="institutionName"
              defaultValue={values.institutionName}
              maxLength={140}
              placeholder="Nombre de la escuela, instituto u organismo"
              aria-invalid={Boolean(errors.institutionName)}
              aria-describedby={errors.institutionName ? "opp-institution-error" : undefined}
            />
            <FieldError id="opp-institution-error" message={errors.institutionName} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="opp-level">Nivel educativo</Label>
            <Select id="opp-level" name="educationLevel" defaultValue={values.educationLevel}>
              <option value="">Sin especificar</option>
              {EDUCATION_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </Select>
            <FieldError id="opp-level-error" message={errors.educationLevel} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="opp-specialty">Especialidad o área</Label>
            <Input
              id="opp-specialty"
              name="specialty"
              defaultValue={values.specialty}
              maxLength={80}
              placeholder="Ej.: Matemática"
              aria-invalid={Boolean(errors.specialty)}
              aria-describedby={errors.specialty ? "opp-specialty-error" : undefined}
            />
            <FieldError id="opp-specialty-error" message={errors.specialty} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="opp-province" required>
              Provincia / jurisdicción
            </Label>
            <Input
              id="opp-province"
              name="province"
              defaultValue={values.province}
              maxLength={80}
              aria-invalid={Boolean(errors.province)}
              aria-describedby={errors.province ? "opp-province-error" : undefined}
              required
            />
            <FieldError id="opp-province-error" message={errors.province} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="opp-department">Departamento</Label>
            <Input
              id="opp-department"
              name="department"
              defaultValue={values.department}
              maxLength={80}
              placeholder="Ej.: Capital"
              aria-invalid={Boolean(errors.department)}
              aria-describedby={errors.department ? "opp-department-error" : undefined}
            />
            <FieldError id="opp-department-error" message={errors.department} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="opp-locality">Localidad</Label>
            <Input
              id="opp-locality"
              name="locality"
              defaultValue={values.locality}
              maxLength={80}
              placeholder="Ej.: San Miguel de Tucumán"
              aria-invalid={Boolean(errors.locality)}
              aria-describedby={errors.locality ? "opp-locality-error" : undefined}
            />
            <FieldError id="opp-locality-error" message={errors.locality} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="opp-published" required>
              Fecha de publicación
            </Label>
            <Input
              id="opp-published"
              name="publishedAt"
              type="date"
              defaultValue={values.publishedAt}
              aria-invalid={Boolean(errors.publishedAt)}
              aria-describedby={errors.publishedAt ? "opp-published-error" : undefined}
              required
            />
            <FieldError id="opp-published-error" message={errors.publishedAt} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="opp-closes">Fecha de cierre</Label>
            <Input
              id="opp-closes"
              name="closesAt"
              type="date"
              defaultValue={values.closesAt}
              aria-invalid={Boolean(errors.closesAt)}
              aria-describedby={errors.closesAt ? "opp-closes-error" : undefined}
            />
            <FieldError id="opp-closes-error" message={errors.closesAt} />
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-line-soft bg-surface p-5 shadow-soft sm:p-6">
        <h2 className="text-base font-semibold tracking-[-0.01em] text-ink">Fuente y trazabilidad</h2>
        <p className="mt-1 text-sm text-muted">
          Sin fuente verificable no se publica. El origen «oficial» solo debe usarse para organismos oficiales.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="opp-source-id">Fuente registrada (opcional)</Label>
            <Select id="opp-source-id" name="sourceId" defaultValue={values.sourceId}>
              <option value="">Sin vincular a una fuente del registro</option>
              {sources.map((source) => (
                <option key={source.id} value={source.id}>
                  {source.name}
                </option>
              ))}
            </Select>
            <p className="text-xs text-muted">
              Vincular una fuente del registro ayuda a mantener la trazabilidad. Igual tenés que completar los datos de
              origen de esta publicación.
            </p>
            <FieldError id="opp-source-id-error" message={errors.sourceId} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="opp-source-type" required>
              Origen de la información
            </Label>
            <Select
              id="opp-source-type"
              name="sourceType"
              defaultValue={values.sourceType || "oficial"}
              aria-invalid={Boolean(errors.sourceType)}
              aria-describedby={errors.sourceType ? "opp-source-type-error" : undefined}
            >
              {OPPORTUNITY_SOURCE_TYPES.map((type) => (
                <option key={type} value={type}>
                  {OPPORTUNITY_SOURCE_TYPE_LABELS[type]}
                </option>
              ))}
            </Select>
            <FieldError id="opp-source-type-error" message={errors.sourceType} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="opp-source-name" required>
              Nombre de la fuente
            </Label>
            <Input
              id="opp-source-name"
              name="sourceName"
              defaultValue={values.sourceName}
              maxLength={140}
              placeholder="Ej.: Comunicado oficial N.º …"
              aria-invalid={Boolean(errors.sourceName)}
              aria-describedby={errors.sourceName ? "opp-source-name-error" : undefined}
              required
            />
            <FieldError id="opp-source-name-error" message={errors.sourceName} />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="opp-source-url" required>
              URL de la fuente original
            </Label>
            <Input
              id="opp-source-url"
              name="sourceUrl"
              type="url"
              defaultValue={values.sourceUrl}
              placeholder="https://…"
              aria-invalid={Boolean(errors.sourceUrl)}
              aria-describedby={errors.sourceUrl ? "opp-source-url-error" : undefined}
              required
            />
            <FieldError id="opp-source-url-error" message={errors.sourceUrl} />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-line-soft pt-5">
          <Button type="submit" disabled={pending}>
            {pending ? <Loader2 className="animate-spin" /> : <Save />}
            {mode === "create" ? "Guardar como pendiente de revisión" : "Guardar cambios"}
          </Button>
          <Link
            href={opportunityId ? `/admin/oportunidades/${opportunityId}` : "/admin/oportunidades"}
            className={buttonVariants({ variant: "ghost" })}
          >
            Cancelar
          </Link>
        </div>
      </section>
    </form>
  );
}
