"use client";

import { useActionState } from "react";
import { Loader2, Save, Trash2 } from "lucide-react";
import { deleteTrackingAction, saveTrackingAction } from "@/app/oportunidades/actions";
import { FieldError, FormAlert } from "@/components/auth/form-helpers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  TRACKING_STATUSES,
  TRACKING_STATUS_LABELS,
  type TrackingStatusValue,
} from "@/lib/domain/opportunities";
import { initialOpportunityActionState } from "@/lib/validation/opportunity";
import type { OpportunityTrackingRow } from "@/types/database";

/**
 * Seguimiento personal y privado de una oportunidad. No envía postulaciones:
 * solo registra el estado que el propio docente decide guardar.
 */
export function TrackingForm({
  opportunityId,
  slug,
  tracking,
}: {
  opportunityId: string;
  slug: string;
  tracking: OpportunityTrackingRow | null;
}) {
  const [state, formAction, pending] = useActionState(saveTrackingAction, initialOpportunityActionState);
  const [deleteState, deleteFormAction, deletePending] = useActionState(
    deleteTrackingAction,
    initialOpportunityActionState,
  );
  const errors = state.fieldErrors;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-semibold tracking-[-0.01em] text-ink">Tu seguimiento personal</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted">
          Es privado: solo vos podés verlo. DOCENTIA no envía tu postulación; el trámite se hace en el organismo de la
          fuente original.
        </p>
      </div>

      {state.status === "error" && state.message ? <FormAlert variant="danger">{state.message}</FormAlert> : null}
      {state.status === "success" && state.message ? <FormAlert variant="success">{state.message}</FormAlert> : null}
      {deleteState.status === "error" && deleteState.message ? (
        <FormAlert variant="danger">{deleteState.message}</FormAlert>
      ) : null}
      {deleteState.status === "success" && deleteState.message ? (
        <FormAlert variant="info">{deleteState.message}</FormAlert>
      ) : null}

      <form action={formAction} className="space-y-4" noValidate>
        <input type="hidden" name="opportunityId" value={opportunityId} />
        <input type="hidden" name="slug" value={slug} />

        <div className="space-y-1.5">
          <Label htmlFor="tracking-status" required>
            Estado
          </Label>
          <Select
            id="tracking-status"
            name="status"
            defaultValue={(tracking?.status as TrackingStatusValue | undefined) ?? "me_interesa"}
            aria-invalid={Boolean(errors.status)}
            aria-describedby={errors.status ? "tracking-status-error" : undefined}
          >
            {TRACKING_STATUSES.map((status) => (
              <option key={status} value={status}>
                {TRACKING_STATUS_LABELS[status]}
              </option>
            ))}
          </Select>
          <FieldError id="tracking-status-error" message={errors.status} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="tracking-applied">Fecha de postulación</Label>
            <Input
              id="tracking-applied"
              name="appliedAt"
              type="date"
              defaultValue={tracking?.applied_at ?? ""}
              aria-invalid={Boolean(errors.appliedAt)}
              aria-describedby={errors.appliedAt ? "tracking-applied-error" : undefined}
            />
            <FieldError id="tracking-applied-error" message={errors.appliedAt} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="tracking-next">Próximo paso</Label>
            <Input
              id="tracking-next"
              name="nextStepAt"
              type="date"
              defaultValue={tracking?.next_step_at ?? ""}
              aria-invalid={Boolean(errors.nextStepAt)}
              aria-describedby={errors.nextStepAt ? "tracking-next-error" : undefined}
            />
            <FieldError id="tracking-next-error" message={errors.nextStepAt} />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="tracking-note">Nota personal</Label>
          <Textarea
            id="tracking-note"
            name="note"
            defaultValue={tracking?.note ?? ""}
            placeholder="Documentación que preparaste, contacto, observaciones…"
            maxLength={2000}
            aria-invalid={Boolean(errors.note)}
            aria-describedby={errors.note ? "tracking-note-error" : undefined}
          />
          <FieldError id="tracking-note-error" message={errors.note} />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" size="sm" className="h-9 px-4" disabled={pending}>
            {pending ? <Loader2 className="animate-spin" /> : <Save />}
            {tracking ? "Actualizar seguimiento" : "Guardar seguimiento"}
          </Button>
          <span className="text-xs text-muted">Máximo 2000 caracteres en la nota.</span>
        </div>
      </form>

      {tracking ? (
        <form action={deleteFormAction}>
          <input type="hidden" name="opportunityId" value={opportunityId} />
          <input type="hidden" name="slug" value={slug} />
          <Button type="submit" variant="ghost" size="sm" className="h-9 px-3 text-danger" disabled={deletePending}>
            {deletePending ? <Loader2 className="animate-spin" /> : <Trash2 />}
            Quitar seguimiento
          </Button>
        </form>
      ) : null}
    </div>
  );
}
