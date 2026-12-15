# DOCENTIA

**Tu carrera docente, en un solo lugar.**

Plataforma profesional para docentes argentinos. El primer mercado es **Tucumán** y la arquitectura está preparada para incorporar nuevas jurisdicciones.

DOCENTIA centraliza oportunidades laborales, el legajo profesional y herramientas para la práctica docente, con información que identifica su origen y datos personales protegidos por defecto.

---

## Estado actual — Incrementos 1 y 2

| Área | Estado |
| --- | --- |
| Landing pública (`/`) | ✅ Implementada |
| Identidad visual (verde, crema, terracota) | ✅ Implementada |
| Registro, login y logout con Supabase Auth | ✅ Implementado (requiere credenciales) |
| Recuperación y actualización de contraseña | ✅ Implementado (requiere credenciales) |
| Protección de rutas privadas | ✅ Proxy + validación en servidor |
| Perfil profesional con validación Zod | ✅ Implementado |
| Dashboard docente responsive | ✅ Implementado |
| Catálogo público `/oportunidades` | ✅ Implementado (requiere migraciones 0005 a 0007) |
| Detalle, guardados y seguimiento personal | ✅ Implementado |
| Panel administrativo de oportunidades y fuentes | ✅ Implementado, con rol asignado por SQL |
| Migraciones y políticas RLS | ✅ Generadas (aplicar en Supabase) |
| Typecheck, lint, tests y build | ✅ Verificados |

El catálogo se muestra vacío hasta que exista información real verificada. No se cargan convocatorias de ejemplo ni se presentan publicaciones de terceros como oficiales. Legajo, alertas, herramientas, formación y marketplace siguen marcados como **próximos desarrollos**.

---

## Stack

- **Next.js 16.5** (App Router, React Server Components, Server Actions, Turbopack)
- **React 19.3** + **TypeScript 5.9** (modo estricto)
- **Tailwind CSS 4** con tokens de diseño propios
- **Componentes UI** estilo shadcn/ui escritos sobre Tailwind (sin dependencias Radix innecesarias)
- **Supabase**: PostgreSQL, Auth y Storage (Storage se habilita junto al legajo)
- **Zod 4** para validaciones compartidas cliente/servidor
- **Vitest** para pruebas de dominio y validaciones

---

## Puesta en marcha

### 1. Requisitos

- Node.js 20.9 o superior (probado con Node 24)
- npm 10 o superior
- Un proyecto de Supabase (gratuito alcanza para desarrollo)

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

```bash
cp .env.example .env.local
```

Completar en `.env.local`:

| Variable | Tipo | Descripción |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Pública | Project URL de Supabase (Project Settings → API) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Pública | Anon public key (Project Settings → API) |
| `SUPABASE_SERVICE_ROLE_KEY` | **Secreta** | Solo para tareas administrativas fuera de la UI. No se usa en las páginas ni en las server actions |
| `NEXT_PUBLIC_SITE_URL` | Pública | `http://localhost:3000` en desarrollo |

> Las variables `NEXT_PUBLIC_*` se incorporan al bundle en tiempo de build. Definilas antes de compilar para producción.
> La service role key nunca debe llevar el prefijo `NEXT_PUBLIC_`.

Sin credenciales, la app funciona en **modo demostración de interfaz**: la landing es navegable y las pantallas de autenticación/dashboard muestran una guía de configuración en lugar de simular sesiones.

### 4. Crear el esquema en Supabase

Aplicar las migraciones en orden. Dos alternativas:

**Opción A — Supabase CLI (recomendada)**

```bash
npx supabase login
npx supabase link --project-ref <project-ref>
npx supabase db push
```

**Opción B — SQL Editor**

Abrir cada archivo de `supabase/migrations/` y ejecutarlo en orden:

1. `20260101000001_profiles.sql`
2. `20260101000002_teacher_titles.sql`
3. `20260101000003_teacher_experience.sql`
4. `20260101000004_opportunities.sql`
5. `20260101000005_opportunity_catalog.sql`
6. `20260101000006_saved_opportunities_tracking.sql`
7. `20260101000007_tracking_vigency_guards.sql`

Las migraciones ya aplicadas **no se modifican**: todo cambio de esquema requiere un archivo nuevo.

### 4.1. Asignar el primer administrador

El catálogo se opera con un rol administrativo que no se puede autoasignar desde la aplicación. Después de registrarte y confirmar tu cuenta, ejecutá en el SQL Editor de Supabase:

```sql
insert into public.user_roles (user_id, role)
select id, 'admin' from auth.users where email = 'tu-correo@ejemplo.com'
on conflict (user_id, role) do nothing;
```

Verificá que el rol quedó asignado:

```sql
select u.email, r.role
from public.user_roles r
join auth.users u on u.id = r.user_id;
```

No existe una pantalla para otorgar roles y el cliente no puede escribir en `user_roles`.

### 5. Configurar Auth en Supabase

En **Authentication → URL Configuration**:

- **Site URL:** `http://localhost:3000`
- **Redirect URLs:**
  - `http://localhost:3000/auth/callback`
  - `https://<tu-dominio>/auth/callback` (producción)

En **Authentication → Providers → Email**, dejá habilitado el proveedor de email. Se recomienda mantener activa la confirmación de correo.

El flujo de recuperación usa la plantilla de email de Supabase. No es necesario modificar el template si se conserva `{{ .ConfirmationURL }}`, porque el callback acepta tanto `code` (PKCE) como `token_hash`.

### 6. Ejecutar

```bash
npm run dev
```

Abrir <http://localhost:3000>.

### 7. Verificar y compilar

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

---

## Rutas

### Públicas

| Ruta | Descripción |
| --- | --- |
| `/` | Landing institucional |
| `/oportunidades` | Catálogo con búsqueda, filtros, orden y paginación |
| `/oportunidades/[slug]` | Detalle con fuente original, verificación y vigencia |
| `/registro` | Creación de cuenta |
| `/login` | Inicio de sesión |
| `/recuperar` | Solicitud de enlace de recuperación |
| `/actualizar-password` | Definición de contraseña nueva (requiere sesión de recuperación) |
| `/auth/callback` | Route Handler de Supabase Auth (PKCE / token de email) |

### Privadas

| Ruta | Estado |
| --- | --- |
| `/dashboard` | Panel docente |
| `/dashboard/perfil` | Perfil profesional editable |
| `/dashboard/configuracion` | Cuenta, seguridad y privacidad |
| `/dashboard/oportunidades` | Redirección compatible a `/oportunidades` |
| `/oportunidades/guardadas` | Lista privada y seguimiento personal |
| `/dashboard/legajo` | Alcance del legajo (próxima etapa) |
| `/dashboard/herramientas` | Alcance de herramientas (Etapa 5) |
| `/dashboard/formacion` | Alcance de formación (Etapa 6) |
| `/dashboard/marketplace` | Alcance del marketplace (Etapa 6) |

### Administración

| Ruta | Descripción |
| --- | --- |
| `/admin/oportunidades` | Revisión, alta, edición y transiciones editoriales |
| `/admin/oportunidades/nueva` | Carga manual de una oportunidad |
| `/admin/fuentes` | Registro y listado de fuentes |
| `/admin/oportunidades/[id]` | Edición de una oportunidad |

Todo `/dashboard/*`, `/oportunidades/guardadas` y `/admin/*` está protegido por el proxy de sesión, validado otra vez en el servidor y respaldado por RLS. El rol administrativo se verifica en la base.

---

## Base de datos

| Tabla | Propósito | RLS |
| --- | --- | --- |
| `profiles` | Perfil profesional 1:1 con `auth.users` | Solo el titular (select/insert/update) |
| `teacher_titles` | Títulos declarados (legajo) | Solo el titular (CRUD) |
| `teacher_experience` | Experiencia declarada (legajo) | Solo el titular (CRUD) |
| `opportunity_sources` | Fuentes del catálogo | Lectura de activas; admin puede ver todas y escribir |
| `opportunities` | Catálogo de oportunidades | Lectura pública de `publicada`/`actualizada`; admin puede ver todas y escribir |
| `user_roles` | Roles administrativos | Lectura propia; escritura solo SQL/service_role |
| `saved_opportunities` | Lista personal de guardadas | Solo el titular |
| `opportunity_tracking` | Seguimiento personal | Solo el titular |

El alta del perfil se crea automáticamente con el trigger `on_auth_user_created` al registrarse un usuario. El email del perfil se sincroniza desde Auth y no es editable por el usuario.

---

## Seguridad

- Row Level Security activo en todas las tablas expuestas.
- El rol `anon` no tiene acceso a `profiles`, `teacher_titles`, `teacher_experience`, `user_roles`, `saved_opportunities` ni `opportunity_tracking`.
- El rol administrativo se guarda en `user_roles` y se verifica con `public.is_admin()`; nunca se acepta un rol del cliente.
- Las consultas de la UI usan la sesión del usuario (anon key + cookies), nunca `service_role`.
- Guardados y seguimiento solo son visibles para su titular y exigen una oportunidad abierta.
- Validación Zod en cliente y revalidación obligatoria en el servidor.
- Redirecciones post-login restringidas a rutas internas (`safeNextPath`).
- Secretos solo en variables de entorno; `.env.local` excluido de Git.

---

## Documentación

- [`PRODUCT_SPEC.md`](./PRODUCT_SPEC.md) — visión, modelo de negocio y roadmap oficial
- [`ARCHITECTURE.md`](./ARCHITECTURE.md) — arquitectura, capas y modelo de datos
- [`ROADMAP.md`](./ROADMAP.md) — etapas y criterios de aceptación
- [`DECISIONS.md`](./DECISIONS.md) — registro de decisiones arquitectónicas
- [`AGENTS.md`](./AGENTS.md) — reglas de trabajo para agentes y colaboradores técnicos

---

## Problemas conocidos de este incremento

- El catálogo está operativo, pero permanece vacío hasta que se carguen oportunidades reales desde `/admin/oportunidades`.
- Las migraciones `0005` a `0007` deben aplicarse antes de usar guardados, seguimiento y administración.
- No hay alertas, notificaciones ni ingesta automática de fuentes (Etapa 3).
- La exportación y eliminación de datos personales está prevista, pero no implementada.
- El envío de correos depende de la configuración de SMTP de Supabase; en el plan gratuito hay límites de frecuencia.
- No hay tests end-to-end automatizados de navegador; las pruebas cubren dominio, validaciones y datos puros, y la verificación visual se hace manualmente en 390 px y 1440 px.
