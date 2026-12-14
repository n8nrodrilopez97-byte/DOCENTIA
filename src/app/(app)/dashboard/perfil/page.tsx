import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, Check, Lock, ShieldCheck, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ProfileForm } from "@/components/profile/profile-form";
import { PageHeader } from "@/components/dashboard/page-header";
import { getViewer } from "@/lib/auth/session";
import { PROFILE_COMPLETENESS_FIELDS } from "@/lib/services/profile-completeness";
import { profileToFormValues, type ProfileInput } from "@/lib/validation/profile";
import type { ProfileRow } from "@/types/database";

export const metadata: Metadata = {
  title: "Mi perfil",
  description: "Completá y actualizá tu perfil profesional docente.",
};

const EMPTY_VALUES: ProfileInput = {
  firstName: "",
  lastName: "",
  phone: "",
  province: "Tucumán",
  department: "",
  locality: "",
  educationLevel: "",
  specialty: "",
  professionalStatus: "",
  bio: "",
};

function fieldIsFilled(profile: ProfileRow | null, key: keyof ProfileRow): boolean {
  if (!profile) return false;
  const value = profile[key];
  if (value === null || value === undefined) return false;
  return typeof value === "string" ? value.trim().length > 0 : true;
}

export default async function ProfilePage() {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");

  const values = viewer.profile ? profileToFormValues(viewer.profile) : EMPTY_VALUES;
  const percent = viewer.completeness?.percent ?? 0;
  const missingRequired = viewer.completeness?.missing.filter((item) => item.required).length ?? PROFILE_COMPLETENESS_FIELDS.filter((f) => f.required).length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Mi perfil"
        title="Perfil profesional"
        description="Esta información describe tu trayectoria docente dentro de DOCENTIA. Es privada y solo vos podés verla y editarla."
        actions={
          <Badge variant={percent === 100 ? "success" : "warning"} className="h-7 px-3">
            {percent}% completo
          </Badge>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] lg:items-start">
        <Card>
          <CardContent>
            <ProfileForm defaultValues={values} email={viewer.email} />
          </CardContent>
        </Card>

        <aside className="space-y-4 lg:sticky lg:top-24">
          <Card>
            <CardHeader>
              <CardTitle>Estado del perfil</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex items-end justify-between gap-3">
                  <span className="font-display text-4xl leading-none text-forest">{percent}%</span>
                  <span className="text-xs text-muted">
                    {viewer.completeness?.completed ?? 0}/{viewer.completeness?.total ?? PROFILE_COMPLETENESS_FIELDS.length} campos
                  </span>
                </div>
                <Progress value={percent} className="mt-3" label="Completitud del perfil" />
              </div>

              {missingRequired > 0 ? (
                <p className="text-xs leading-relaxed text-warning">
                  Te faltan {missingRequired} {missingRequired === 1 ? "dato obligatorio" : "datos obligatorios"} para
                  completar tu perfil.
                </p>
              ) : (
                <p className="text-xs leading-relaxed text-success">
                  Todos los datos obligatorios están completos. Los campos opcionales suman contexto a tu perfil.
                </p>
              )}

              <ul className="space-y-2 border-t border-line-soft pt-4">
                {PROFILE_COMPLETENESS_FIELDS.map((field) => {
                  const filled = fieldIsFilled(viewer.profile, field.key);
                  return (
                    <li key={field.key} className="flex items-center gap-2.5 text-xs">
                      <span
                        className={
                          filled
                            ? "flex size-4 shrink-0 items-center justify-center rounded-full bg-success/10 text-success"
                            : "flex size-4 shrink-0 items-center justify-center rounded-full bg-cream-deep text-muted"
                        }
                      >
                        {filled ? <Check className="size-2.5" strokeWidth={3} /> : <X className="size-2.5" strokeWidth={3} />}
                      </span>
                      <span className={filled ? "text-ink/80" : "text-muted"}>
                        {field.label}
                        {!field.required ? <span className="text-muted/70"> · opcional</span> : null}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </CardContent>
          </Card>

          <Card className="bg-forest-tint/50">
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-forest" />
                <p className="text-sm font-semibold text-forest-deep">Privacidad por defecto</p>
              </div>
              <p className="text-xs leading-relaxed text-forest-deep/80">
                Tu perfil está protegido con Row Level Security: cada consulta a la base solo puede devolver tu propia
                información. Los datos personales no se publican en búsquedas ni se comparten con terceros.
              </p>
              <p className="flex items-start gap-2 text-xs leading-relaxed text-forest-deep/70">
                <Lock className="mt-0.5 size-3.5 shrink-0" />
                Conforme a la Ley 25.326 de Protección de Datos Personales.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-2">
              <p className="text-sm font-semibold text-ink">¿Buscás tu legajo digital?</p>
              <p className="text-xs leading-relaxed text-muted">
                Títulos, experiencia y documentación se habilitan en la Etapa 2. Podés ver el alcance previsto.
              </p>
              <Link
                href="/dashboard/legajo"
                className="inline-flex items-center gap-1 text-xs font-semibold text-forest hover:underline"
              >
                Ver mi legajo <ArrowUpRight className="size-3.5" />
              </Link>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
