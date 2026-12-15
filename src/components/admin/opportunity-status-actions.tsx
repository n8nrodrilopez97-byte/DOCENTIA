"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { applyOpportunityStatusAction } from "@/app/admin/actions";
import { FormAlert } from "@/components/auth/form-helpers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  OPPORTUNITY_ADMIN_ACTION_LABELS,
  OPPORTUNITY_STATUS_LABELS,
  getAllowedAdminActions,
  getOpportunityStatusTone,
} from "@/lib/domain/opportunities";
import { initialOpportunityActionState } from "@/lib/validation/opportunity";
import type { OpportunityStatus } from "@/types/database";

const actionVariants: Record<string, "default" | "outline" | "danger" | "ghost"> = {
  publicar: "default",
  actualizar: "outline",
  rechazar: "danger",
  cerrar: "ghost",
  vencer: "ghost",
};

/** Acciones editoriales explícitas sobre una oportunidad existente. */
export function OpportunityStatusActions({
  opportunityId,
  status,
}: {
  opportunityId: string;
  status: OpportunityStatus;
}) {
  const [state, formAction, pending] = useActionState(
    applyOpportunityStatusAction,
    initialOpportunityActionState,
  );
  const actions = getAllowedAdminActions(status);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted">Estado actual:</span>
        <Badge variant={getOpportunityStatusTone(status)}>{OPPORTUNITY_STATUS_LABELS[status]}</Badge>
      </div>

      {state.status === "error" && state.message ? <FormAlert variant="danger">{state.message}</FormAlert> : null}
      {state.status === "success" && state.message ? <FormAlert variant="success">{state.message}</FormAlert> : null}

      <form action={formAction} className="flex flex-wrap items-center gap-2">
        <input type="hidden" name="id" value={opportunityId} />
        {actions.map((action) => (
          <Button
            key={action}
            type="submit"
            name="action"
            value={action}
            variant={actionVariants[action] ?? "outline"}
            size="sm"
            className="h-9 px-4"
            disabled={pending}
          >
            {pending ? <Loader2 className="animate-spin" /> : null}
            {OPPORTUNITY_ADMIN_ACTION_LABELS[action]}
          </Button>
        ))}
      </form>

      <p className="text-xs leading-relaxed text-muted">
        Publicar y marcar como actualizada registran automáticamente la fecha de verificación y el responsable. Cerrar o
        marcar vencida retiran la publicación del catálogo público sin borrar el historial.
      </p>
    </div>
  );
}
