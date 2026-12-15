"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import {
  applyOpportunityAction,
  createOpportunity,
  createSource,
  getOpportunityById,
  isUserAdmin,
  updateOpportunity,
} from "@/lib/data/opportunities";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";
import { toFieldErrors } from "@/lib/validation/errors";
import {
  adminOpportunityFormSchema,
  applyAdminActionSchema,
  formDataToRecord,
  opportunityFormIdSchema,
  readAdminOpportunityFormData,
  readSourceFormData,
  sourceFormSchema,
  type OpportunityActionState,
} from "@/lib/validation/opportunity";
import { OPPORTUNITY_STATUS_LABELS, getAllowedAdminActions } from "@/lib/domain/opportunities";

type AdminContext =
  | { ok: true; userId: string; supabase: Awaited<ReturnType<typeof createSupabaseServerClient>> }
  | { ok: false; message: string };

/**
 * Autorización administrativa del lado servidor. Además, cada política RLS
 * vuelve a exigir el rol `admin` en PostgreSQL: ocultar botones no alcanza.
 */
async function getAdminContext(): Promise<AdminContext> {
  const user = await getCurrentUser();
  if (!user) {
    return { ok: false, message: "Tu sesión expiró. Volvé a iniciar sesión." };
  }

  const supabase = await createSupabaseServerClient();
  const isAdmin = await isUserAdmin(supabase, user.id);

  if (!isAdmin) {
    return { ok: false, message: "Tu cuenta no tiene permisos de administración." };
  }

  return { ok: true, userId: user.id, supabase };
}

function revalidateCatalog() {
  revalidatePath("/admin/oportunidades");
  revalidatePath("/oportunidades", "layout");
  revalidatePath("/dashboard");
}

/** Crea o actualiza una oportunidad. El estado solo cambia con una acción explícita. */
export async function saveOpportunityAction(
  _prevState: OpportunityActionState,
  formData: FormData,
): Promise<OpportunityActionState> {
  const values = formDataToRecord(formData);
  const context = await getAdminContext();
  if (!context.ok) {
    return { status: "error", message: context.message, fieldErrors: {}, values };
  }

  const parsedId = opportunityFormIdSchema.safeParse(values.id ?? "");
  if (!parsedId.success) {
    return { status: "error", message: "La oportunidad indicada no es válida.", fieldErrors: {}, values };
  }

  const parsed = adminOpportunityFormSchema.safeParse(readAdminOpportunityFormData(formData));
  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisá los campos marcados para guardar la oportunidad.",
      fieldErrors: toFieldErrors(parsed.error),
      values,
    };
  }

  let createdId: string | null = null;

  try {
    if (parsedId.data) {
      await updateOpportunity(context.supabase, parsedId.data, parsed.data);
    } else {
      const created = await createOpportunity(
        context.supabase,
        parsed.data,
        context.userId,
        slugify(parsed.data.title),
      );
      createdId = created.id;
    }
  } catch {
    return {
      status: "error",
      message: "No pudimos guardar la oportunidad. Revisá la fuente y los datos ingresados.",
      fieldErrors: {},
      values,
    };
  }

  revalidateCatalog();

  if (createdId) {
    redirect(`/admin/oportunidades/${createdId}?creada=1`);
  }

  return {
    status: "success",
    message: "Guardamos los cambios de la oportunidad.",
    fieldErrors: {},
    values,
  };
}

/** Aplica una transición editorial (publicar, actualizar, rechazar, cerrar, vencer). */
export async function applyOpportunityStatusAction(
  _prevState: OpportunityActionState,
  formData: FormData,
): Promise<OpportunityActionState> {
  const context = await getAdminContext();
  if (!context.ok) {
    return { status: "error", message: context.message, fieldErrors: {} };
  }

  const parsed = applyAdminActionSchema.safeParse({
    id: formData.get("id"),
    action: formData.get("action"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "No pudimos identificar la oportunidad o la acción solicitada.",
      fieldErrors: toFieldErrors(parsed.error),
    };
  }

  try {
    const current = await getOpportunityById(context.supabase, parsed.data.id);
    if (!current) {
      return {
        status: "error",
        message: "La oportunidad indicada ya no existe.",
        fieldErrors: {},
      };
    }

    if (!getAllowedAdminActions(current.status).includes(parsed.data.action)) {
      return {
        status: "error",
        message: `La acción solicitada no está permitida desde el estado «${OPPORTUNITY_STATUS_LABELS[current.status]}».`,
        fieldErrors: {},
      };
    }

    const updated = await applyOpportunityAction(
      context.supabase,
      parsed.data.id,
      parsed.data.action,
      context.userId,
    );

    revalidateCatalog();

    return {
      status: "success",
      message: `Estado actualizado: ${OPPORTUNITY_STATUS_LABELS[updated.status]}.`,
      fieldErrors: {},
    };
  } catch {
    return {
      status: "error",
      message: "No pudimos actualizar el estado de la oportunidad.",
      fieldErrors: {},
    };
  }
}

/** Registra una fuente de información reutilizable por futuras publicaciones. */
export async function createSourceAction(
  _prevState: OpportunityActionState,
  formData: FormData,
): Promise<OpportunityActionState> {
  const values = formDataToRecord(formData);
  const context = await getAdminContext();
  if (!context.ok) {
    return { status: "error", message: context.message, fieldErrors: {}, values };
  }

  const parsed = sourceFormSchema.safeParse(readSourceFormData(formData));
  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisá los datos de la fuente.",
      fieldErrors: toFieldErrors(parsed.error),
      values,
    };
  }

  try {
    await createSource(context.supabase, parsed.data, slugify(parsed.data.name));
  } catch {
    return {
      status: "error",
      message: "No pudimos registrar la fuente. Verificá que el nombre y el enlace no estén repetidos.",
      fieldErrors: {},
      values,
    };
  }

  revalidatePath("/admin/fuentes");

  return {
    status: "success",
    message: "Registramos la fuente de información.",
    fieldErrors: {},
    values: {},
  };
}
