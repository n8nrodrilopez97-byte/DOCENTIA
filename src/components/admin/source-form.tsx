"use client";

import { useActionState } from "react";
import { Loader2, Plus } from "lucide-react";
import { createSourceAction } from "@/app/admin/actions";
import { FieldError, FormAlert } from "@/components/auth/form-helpers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  OPPORTUNITY_SOURCE_TYPES,
  OPPORTUNITY_SOURCE_TYPE_LABELS,
} from "@/lib/domain/opportunities";
import { initialOpportunityActionState } from "@/lib/validation/opportunity";

/** Registro de fuentes reutilizables por las publicaciones del catálogo. */
export function SourceForm() {
  const [state, formAction, pending] = useActionState(createSourceAction, initialOpportunityActionState);
  const values = state.values ?? {};
  const errors = state.fieldErrors;

  return (
    <form action={formAction} className="space-y-4" noValidate>
      {state.status === "error" && state.message ? (
        <FormAlert variant="danger">{state.message}</FormAlert>
      ) : null}
      {state.status === "success" && state.message ? (
        <FormAlert variant="success">{state.message}</FormAlert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="source-name" required>
            Nombre de la fuente
          </Label>
          <Input
            id="source-name"
            name="name"
            defaultValue={values.name ?? ""}
            maxLength={140}
            placeholder="Ej.: Ministerio de Educación de Tucumán"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "source-name-error" : undefined}
            required
          />
          <FieldError id="source-name-error" message={errors.name} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="source-type" required>
            Tipo de fuente
          </Label>
          <Select
            id="source-type"
            name="sourceType"
            defaultValue={values.sourceType || "oficial"}
            aria-invalid={Boolean(errors.sourceType)}
            aria-describedby={errors.sourceType ? "source-type-error" : undefined}
          >
            {OPPORTUNITY_SOURCE_TYPES.map((type) => (
              <option key={type} value={type}>
                {OPPORTUNITY_SOURCE_TYPE_LABELS[type]}
              </option>
            ))}
          </Select>
          <FieldError id="source-type-error" message={errors.sourceType} />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="source-url" required>
            URL
          </Label>
          <Input
            id="source-url"
            name="url"
            type="url"
            defaultValue={values.url ?? ""}
            placeholder="https://…"
            aria-invalid={Boolean(errors.url)}
            aria-describedby={errors.url ? "source-url-error" : undefined}
            required
          />
          <FieldError id="source-url-error" message={errors.url} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="source-jurisdiction" required>
            Jurisdicción
          </Label>
          <Input
            id="source-jurisdiction"
            name="jurisdiction"
            defaultValue={values.jurisdiction ?? "Tucumán"}
            maxLength={80}
            aria-invalid={Boolean(errors.jurisdiction)}
            aria-describedby={errors.jurisdiction ? "source-jurisdiction-error" : undefined}
            required
          />
          <FieldError id="source-jurisdiction-error" message={errors.jurisdiction} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="source-department">Departamento</Label>
          <Input
            id="source-department"
            name="department"
            defaultValue={values.department ?? ""}
            maxLength={80}
            placeholder="Opcional"
            aria-invalid={Boolean(errors.department)}
            aria-describedby={errors.department ? "source-department-error" : undefined}
          />
          <FieldError id="source-department-error" message={errors.department} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="source-method">Medio de consulta</Label>
          <Input
            id="source-method"
            name="consultationMethod"
            defaultValue={values.consultationMethod ?? ""}
            maxLength={140}
            placeholder="Ej.: sitio web, comunicado PDF"
            aria-invalid={Boolean(errors.consultationMethod)}
            aria-describedby={errors.consultationMethod ? "source-method-error" : undefined}
          />
          <FieldError id="source-method-error" message={errors.consultationMethod} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="source-frequency">Frecuencia de revisión</Label>
          <Input
            id="source-frequency"
            name="reviewFrequency"
            defaultValue={values.reviewFrequency ?? ""}
            maxLength={80}
            placeholder="Ej.: semanal"
            aria-invalid={Boolean(errors.reviewFrequency)}
            aria-describedby={errors.reviewFrequency ? "source-frequency-error" : undefined}
          />
          <FieldError id="source-frequency-error" message={errors.reviewFrequency} />
        </div>

        <label className="flex items-start gap-2.5 rounded-lg border border-line-soft bg-cream-tint/60 px-3.5 py-3 text-sm sm:col-span-2">
          <input
            type="checkbox"
            name="isActive"
            defaultChecked={state.values ? values.isActive === "on" : true}
            className="mt-0.5 size-4 rounded border-line accent-forest"
          />
          <span>
            <span className="font-medium text-ink">Fuente activa</span>
            <span className="mt-0.5 block text-xs leading-relaxed text-muted">
              Solo las fuentes activas son visibles para visitantes en el catálogo público.
            </span>
          </span>
        </label>
      </div>

      <Button type="submit" disabled={pending}>
        {pending ? <Loader2 className="animate-spin" /> : <Plus />}
        Registrar fuente
      </Button>
    </form>
  );
}
