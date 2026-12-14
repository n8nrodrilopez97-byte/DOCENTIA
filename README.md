# DOCENTIA

**Tu carrera docente, en un solo lugar.**

Plataforma profesional para docentes argentinos. El primer mercado es **Tucumán** y la arquitectura está preparada para incorporar nuevas jurisdicciones.

DOCENTIA centraliza oportunidades laborales, el legajo profesional y herramientas para la práctica docente, con información que identifica su origen y datos personales protegidos por defecto.

---

## Estado actual — Incremento 1

| Área | Estado |
| --- | --- |
| Landing pública (`/`) | ✅ Implementada |
| Identidad visual (verde, crema, terracota) | ✅ Implementada |
| Registro, login y logout con Supabase Auth | ✅ Implementado (requiere credenciales) |
| Recuperación y actualización de contraseña | ✅ Implementado (requiere credenciales) |
| Protección de rutas privadas | ✅ Proxy + validación en servidor |
| Perfil profesional con validación Zod | ✅ Implementado |
| Dashboard docente responsive | ✅ Implementado |
| Fundamentos del módulo de oportunidades | ✅ Dominio + esquema SQL (sin catálogo) |
| Migraciones y políticas RLS | ✅ Generadas (aplicar en Supabase) |
| Typecheck, lint, tests y build | ✅ Verificados |

Los módulos de oportunidades, legajo, herramientas, formación y marketplace se muestran en el panel marcados como **próximos desarrollos**. No se presentan como funcionalidades operativas y no contienen datos ficticios.

---

## Stack

- **Next.js 16.5** (App Router, React Server Components, Server Actions, Turbopack)
- **React 19.3** + **TypeScript 5.9** (modo estricto)
- **Tailwind CSS 4** con tokens de diseño propios
- **Componentes UI** estilo shadcn/ui escritos sobre Tailwind (sin dependencias Radix innecesarias)
- **Supabase**: PostgreSQL, Auth y Storage (Storage se habilita en la Etapa 2)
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
| `SUPABASE_SERVICE_ROLE_KEY` | **Secreta** | Solo para scripts administrativos del servidor. No se usa en este incremento |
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

Las migraciones ya aplicadas **no se modifican**: todo cambio de esquema requiere un archivo nuevo.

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
| `/registro` | Creación de cuenta |
| `/login` | Inicio de sesión |
| `/recuperar` | Solicitud de enlace de recuperación |
| `/actualizar-password` | Definición de contraseña nueva (requiere sesión de recuperación) |
| `/auth/callback` | Route Handler de Supabase Auth (PKCE / token de email) |

### Privadas (`/dashboard`)

| Ruta | Estado |
| --- | --- |
| `/dashboard` | Panel docente |
| `/dashboard/perfil` | Perfil profesional editable |
| `/dashboard/configuracion` | Cuenta, seguridad y privacidad |
| `/dashboard/oportunidades` | Estructura del catálogo (Etapa 2) |
| `/dashboard/legajo` | Alcance del legajo (Etapa 2) |
| `/dashboard/herramientas` | Alcance de herramientas (Etapa 5) |
| `/dashboard/formacion` | Alcance de formación (Etapa 6) |
| `/dashboard/marketplace` | Alcance del marketplace (Etapa 6) |

Todo `/dashboard/*` está protegido por el proxy de sesión y, además, por validación de usuario en el servidor.

---

## Base de datos

| Tabla | Propósito | RLS |
| --- | --- | --- |
| `profiles` | Perfil profesional 1:1 con `auth.users` | Solo el titular (select/insert/update) |
| `teacher_titles` | Títulos declarados (legajo) | Solo el titular (CRUD) |
| `teacher_experience` | Experiencia declarada (legajo) | Solo el titular (CRUD) |
| `opportunity_sources` | Fuentes del catálogo | Lectura de fuentes activas; escritura solo `service_role` |
| `opportunities` | Catálogo de oportunidades | Lectura pública solo de `publicada`/`actualizada`; escritura solo `service_role` |

El alta del perfil se crea automáticamente con el trigger `on_auth_user_created` al registrarse un usuario. El email del perfil se sincroniza desde Auth y no es editable por el usuario.

---

## Seguridad

- Row Level Security activo en todas las tablas expuestas.
- El rol `anon` no tiene acceso a `profiles`, `teacher_titles` ni `teacher_experience`.
- Las consultas del servidor usan la sesión del usuario (anon key + cookies), nunca `service_role`.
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

- El catálogo de oportunidades no está disponible: solo existe su estructura de dominio y SQL.
- No hay panel administrativo ni carga de fuentes (Etapa 3).
- La exportación y eliminación de datos personales está prevista, pero no implementada.
- El envío de correos depende de la configuración de SMTP de Supabase; en el plan gratuito hay límites de frecuencia.
- No hay tests end-to-end de navegador; las pruebas cubren dominio y validaciones.
