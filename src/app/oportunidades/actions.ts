"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth/session";
import {
  deleteTracking,
  saveOpportunity,
  saveTracking,
  unsaveOpportunity,
} from "@/lib/data/opportunities";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { toFieldErrors } from "@/lib/validation/errors";
import {
  readOpportunityIdentity,
  readTrackingFormData,
  saveToggleSchema,
  trackingFormSchema,
  trackingIdentitySchema,
  type OpportunityActionState,
} from "@/lib/validation/opportunity";

/**
 * Server actions del módulo público de oportunidades.
 *
 * Defensa en profundidad:
 *  1. La identidad sale siempre de la sesión validada en el servidor.
 *  2. Toda entrada se revalida con Zod.
 *  3. RLS vuelve a exigir que el guardado o el seguimiento pertenezcan al usuario.
 */

function revalidateOpportunityViews(slug?: string) {
  revalidatePath("/oportunidades");
  revalidatePath("/oportunidades/guardadas");
  revalidatePath("/dashboard");
  if (slug) revalidatePath(`/oportunidades/${slug}`);
}

function sessionExpired(): OpportunityActionState {
  return {
    status: "error",
    message: "Tu sesión expiró. Volvé a iniciar sesión para continuar.",
    fieldErrors: {},
  };
}

export async function toggleSaveAction(
  _prevState: OpportunityActionState,
  formData: FormData,
): Promise<OpportunityActionState> {
  const user = await getCurrentUser();
  if (!user) return sessionExpired();

  const parsed = saveToggleSchema.safeParse({
    ...readOpportunityIdentity(formData),
    intent: formData.get("intent"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "No pudimos identificar la oportunidad.",
      fieldErrors: toFieldErrors(parsed.error),
    };
  }

  try {
    const supabase = await createSupabaseServerClient();
    if (parsed.data.intent === "save") {
      await saveOpportunity(supabase, user.id, parsed.data.opportunityId);
    } else {
      await unsaveOpportunity(supabase, user.id, parsed.data.opportunityId);
    }
  } catch {
    return {
      status: "error",
      message:
        parsed.data.intent === "save"
          ? "No pudimos guardar la oportunidad. Intentá nuevamente en unos instantes."
          : "No pudimos quitar la oportunidad de tus guardadas.",
      fieldErrors: {},
    };
  }

  revalidateOpportunityViews(parsed.data.slug || undefined);

  return {
    status: "success",
    message:
      parsed.data.intent === "save"
        ? "Guardamos la oportunidad en tu lista personal."
        : "Quitamos la oportunidad de tus guardadas.",
    fieldErrors: {},
  };
}

export async function saveTrackingAction(
  _prevState: OpportunityActionState,
  formData: FormData,
): Promise<OpportunityActionState> {
  const user = await getCurrentUser();
  if (!user) return sessionExpired();

  const identity = trackingIdentitySchema.safeParse(readOpportunityIdentity(formData));
  const values = trackingFormSchema.safeParse(readTrackingFormData(formData));

  if (!identity.success || !values.success) {
    return {
      status: "error",
      message: "Revisá los datos del seguimiento.",
      fieldErrors: values.success ? {} : toFieldErrors(values.error),
    };
  }

  try {
    const supabase = await createSupabaseServerClient();
    await saveTracking(supabase, user.id, identity.data.opportunityId, values.data);
  } catch {
    return {
      status: "error",
      message: "No pudimos guardar el seguimiento. Intentá nuevamente en unos instantes.",
      fieldErrors: {},
    };
  }

  revalidateOpportunityViews(identity.data.slug || undefined);

  return {
    status: "success",
    message: "Guardamos el seguimiento personal de esta oportunidad.",
    fieldErrors: {},
  };
}

export async function deleteTrackingAction(
  _prevState: OpportunityActionState,
  formData: FormData,
): Promise<OpportunityActionState> {
  const user = await getCurrentUser();
  if (!user) return sessionExpired();

  const identity = trackingIdentitySchema.safeParse(readOpportunityIdentity(formData));
  if (!identity.success) {
    return {
      status: "error",
      message: "No pudimos identificar la oportunidad.",
      fieldErrors: {},
    };
  }

  try {
    const supabase = await createSupabaseServerClient();
    await deleteTracking(supabase, user.id, identity.data.opportunityId);
  } catch {
    return {
      status: "error",
      message: "No pudimos quitar el seguimiento. Intentá nuevamente en unos instantes.",
      fieldErrors: {},
    };
  }

  revalidateOpportunityViews(identity.data.slug || undefined);

  return {
    status: "success",
    message: "Quitamos el seguimiento de esta oportunidad.",
    fieldErrors: {},
  };
}
