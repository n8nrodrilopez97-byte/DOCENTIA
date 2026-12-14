import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarDays, CheckCircle2, Database, KeyRound, LogOut, Mail, ShieldCheck } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { PageHeader } from "@/components/dashboard/page-header";
import { getViewer } from "@/lib/auth/session";
import { sendPasswordResetLinkAction, signOutAction } from "@/lib/auth/actions";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Configuración",
  description: "Cuenta, privacidad y preferencias de tu espacio en DOCENTIA.",
};

export default async function ConfiguracionPage({
  searchParams,
}: {
  searchParams: Promise<{ enlace?: string }>;
}) {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");

  const params = await searchParams;
  const profile = viewer.profile;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Configuración"
        title="Tu cuenta"
        description="Administrá el acceso a tu cuenta y revisá cómo se protegen tus datos personales."
      />

      {params.enlace === "enviado" ? (
        <Alert variant="success">
          <CheckCircle2 />
          <div>
            <AlertTitle>Enlace enviado</AlertTitle>
            <AlertDescription>
              Si tu correo está disponible, vas a recibir un enlace para definir una contraseña nueva. Tiene vigencia
              limitada.
            </AlertDescription>
          </div>
        </Alert>
      ) : null}

      {params.enlace === "error" ? (
        <Alert variant="warning">
          <Mail />
          <div>
            <AlertTitle>No pudimos enviar el enlace</AlertTitle>
            <AlertDescription>
              Esperá unos minutos y volvé a intentarlo. Si el problema continúa, revisá que el envío de correos esté
              habilitado en Supabase.
            </AlertDescription>
          </div>
        </Alert>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
        <Card>
          <CardHeader>
            <CardTitle>Datos de la cuenta</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <dl className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">Correo electrónico</dt>
                <dd className="truncate font-medium text-ink" title={viewer.email}>
                  {viewer.email}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">Plan</dt>
                <dd>
                  <Badge variant="default">Gratuito</Badge>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">Estado</dt>
                <dd className="inline-flex items-center gap-2 font-medium text-success">
                  <span className="size-1.5 rounded-full bg-success" /> Activa
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted">Alta</dt>
                <dd className="inline-flex items-center gap-1.5 font-medium text-ink">
                  <CalendarDays className="size-3.5 text-muted" />
                  {profile?.created_at ? formatDate(profile.created_at) : "—"}
                </dd>
              </div>
            </dl>

            <Separator />

            <div className="space-y-3">
              <form action={sendPasswordResetLinkAction}>
                <Button type="submit" variant="outline" className="w-full justify-start sm:w-auto">
                  <KeyRound /> Enviar enlace para cambiar contraseña
                </Button>
              </form>
              <form action={signOutAction}>
                <Button type="submit" variant="ghost" className="w-full justify-start text-danger hover:bg-danger/5 sm:w-auto">
                  <LogOut /> Cerrar sesión en este dispositivo
                </Button>
              </form>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-5">
          <Card>
            <CardHeader className="flex-row items-start justify-between space-y-0">
              <CardTitle>Privacidad y datos</CardTitle>
              <ShieldCheck className="size-5 text-forest/60" />
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-relaxed text-muted">
              <p className="flex items-start gap-2.5">
                <Database className="mt-0.5 size-4 shrink-0 text-forest" />
                DOCENTIA guarda únicamente los datos que cargás en tu perfil profesional. No se almacenan credenciales
                de plataformas gubernamentales.
              </p>
              <p className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-forest" />
                El acceso está protegido con Row Level Security: cada usuario solo puede leer y escribir su propia
                información.
              </p>
              <div className="flex items-center justify-between gap-3 rounded-lg border border-line-soft bg-cream-tint/60 px-3.5 py-3">
                <span className="text-xs">Exportar o eliminar mis datos</span>
                <Badge variant="neutral">Próximamente</Badge>
              </div>
              <p className="text-xs">
                Tratamiento conforme a la Ley 25.326. Podés solicitar la supresión de tu cuenta y sus datos asociados.
              </p>
              <Link href="/dashboard/perfil" className="inline-block text-xs font-semibold text-forest hover:underline">
                Revisar los datos de mi perfil →
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-start justify-between space-y-0">
              <CardTitle>Notificaciones</CardTitle>
              <Mail className="size-5 text-forest/60" />
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm leading-relaxed text-muted">
                Las alertas de oportunidades, los recordatorios de seguimiento y el resumen semanal se habilitan junto
                con el catálogo.
              </p>
              <div className="flex items-center justify-between gap-3 rounded-lg border border-line-soft bg-cream-tint/60 px-3.5 py-3">
                <span className="text-xs text-ink/80">Alertas por correo y en la plataforma</span>
                <Badge variant="neutral">Etapa 3</Badge>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
