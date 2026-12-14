"use client";

import { useActionState } from "react";
import { Bookmark, BookmarkCheck, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toggleSaveAction } from "@/app/oportunidades/actions";
import { initialOpportunityActionState } from "@/lib/validation/opportunity";

/** Botón de guardado personal. Requiere sesión: la identidad se resuelve en el servidor. */
export function SaveOpportunityButton({
  opportunityId,
  slug,
  isSaved,
}: {
  opportunityId: string;
  slug: string;
  isSaved: boolean;
}) {
  const [state, formAction, pending] = useActionState(toggleSaveAction, initialOpportunityActionState);

  return (
    <form action={formAction} className="space-y-2">
      <input type="hidden" name="opportunityId" value={opportunityId} />
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="intent" value={isSaved ? "unsave" : "save"} />

      <Button type="submit" variant={isSaved ? "outline" : "default"} className="w-full" disabled={pending}>
        {pending ? (
          <Loader2 className="animate-spin" />
        ) : isSaved ? (
          <BookmarkCheck />
        ) : (
          <Bookmark />
        )}
        {isSaved ? "Guardada en tu lista" : "Guardar oportunidad"}
      </Button>

      {state.status === "error" && state.message ? (
        <p role="alert" className="text-xs leading-relaxed font-medium text-danger">
          {state.message}
        </p>
      ) : null}
      {state.status === "success" && state.message ? (
        <p role="status" className="text-xs leading-relaxed font-medium text-success">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
