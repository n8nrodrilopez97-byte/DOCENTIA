# Arquitectura de DOCENTIA

Documento técnico del incremento 1. Describe cómo está construida la aplicación, por qué se tomaron las decisiones y dónde vive cada responsabilidad.

---

## 1. Stack y versiones

| Capa | Tecnología | Versión |
| --- | --- | --- |
| Framework | Next.js (App Router, Turbopack) | 16.5.1 |
| UI | React + React Server Components | 19.3.1 |
| Lenguaje | TypeScript (strict) | 5.9.3 |
| Estilos | Tailwind CSS 4 (tokens `@theme`) | 4.3.5 |
| Componentes | UI propia estilo shadcn/ui + CVA | — |
| Íconos | lucide-react | 1.91 |
| Backend | Supabase (PostgreSQL + Auth) | @supabase/ssr 0.12.7 / supabase-js 2.120.0 |
| Validación | Zod | 4.6.7 |
| Pruebas | Vitest (entorno node) | 5.1.2 |
| Lint | ESLint 9 (flat config) + eslint-config-next | 9.39 / 16.5.1 |

No se usa ORM: las consultas pasan por `supabase-js` con tipos declarados a mano en `src/types/database.ts`.

---

## 2. Estructura del proyecto

```
C:\DOCENTIA
├── src/
│   ├── app/
│   │   ├── layout.tsx                  # Layout raíz, fuentes, metadata
│   │   ├── page.tsx                    # Landing pública
│   │   ├── globals.css                 # Tokens, base y utilidades
│   │   ├── not-found.tsx               # 404 institucional
│   │   ├── auth/callback/route.ts      # Intercambio de código/token de Supabase
│   │   ├── (auth)/                     # Grupo público de autenticación
│   │   │   ├── layout.tsx              # Shell visual + verificación de config
│   │   │   ├── login/page.tsx
│   │   │   ├── registro/page.tsx
│   │   │   ├── recuperar/page.tsx
│   │   │   └── actualizar-password/page.tsx
│   │   └── (app)/                      # Grupo privado
│   │       ├── layout.tsx              # Guard de sesión + shell del panel
│   │       └── dashboard/
│   │           ├── page.tsx            # Panel docente
│   │           ├── perfil/             # page.tsx + actions.ts
│   │           ├── configuracion/page.tsx
│   │           ├── oportunidades/page.tsx
│   │           ├── legajo/page.tsx
│   │           ├── herramientas/page.tsx
│   │           ├── formacion/page.tsx
│   │           └── marketplace/page.tsx
│   ├── components/
│   │   ├── ui/                         # Primitivas (button, input, card, ...)
│   │   ├── brand/                      # Logo e identidad
│   │   ├── marketing/                  # Secciones de la landing
│   │   ├── auth/                       # Formularios y shell de autenticación
│   │   ├── dashboard/                  # Sidebar, header, overview, coming-soon
│   │   └── profile/                    # Formulario de perfil
│   ├── config/                         # site.ts, navigation.ts
│   ├── lib/
│   │   ├── domain/                     # Reglas puras del negocio
│   │   ├── validation/                 # Esquemas Zod compartidos
│   │   ├── data/                       # Acceso a datos (Supabase)
│   │   ├── services/                   # Cálculos derivados (completitud)
│   │   ├── auth/                       # Sesión, actions, redirects, errores
│   │   ├── supabase/                   # Clientes server/browser/config
│   │   └── utils.ts
│   ├── types/database.ts               # Tipos de las tablas
│   └── proxy.ts                        # Protección de rutas y refresh de sesión
├── supabase/migrations/                # Esquema versionado + RLS
├── vitest.config.mts
├── next.config.ts
├── postcss.config.mjs
├── eslint.config.mjs
├── tsconfig.json
└── .env.example
```

### Convención de grupos de rutas

- `(auth)` y `(app)` no agregan segmento a la URL: existen para separar layouts.
- Todo lo privado cuelga de `/dashboard/*`.
- Las páginas "próximas" reutilizan `ComingSoonPage` y declaran su etapa del roadmap.

---

## 3. Capas y reglas de dependencia

```
UI (app/ + components/)
        ↓
Server Actions / Route Handlers
        ↓
lib/data (acceso a Supabase)
        ↓
PostgreSQL + RLS
```

Reglas:

1. **La UI no consulta la base directamente.** Las páginas server resuelven datos y pasan props a componentes presentacionales (por ejemplo `DashboardOverview`).
2. **La lógica pura vive en `lib/domain` y `lib/services`.** No importa React ni Supabase; es testeable en Node.
3. **Los esquemas Zod son la única fuente de verdad de validación.** Se usan en cliente (feedback inmediato) y se revalidan en el servidor (autoridad).
4. **`lib/data` encapsula las consultas.** Una página no arma queries sueltas.
5. **`lib/auth` centraliza sesión y acciones.** Ninguna acción de negocio confía en el cliente para identificar al usuario.

---

## 4. Flujo de autenticación

```
Registro  → supabase.auth.signUp (email + password)
          → trigger handle_new_user crea fila en profiles
          → callback /auth/callback (si hay confirmación por email)
          → /dashboard?bienvenida=1

Login     → supabase.auth.signInWithPassword
          → redirect sanitizado con safeNextPath()

Sesión    → cookies gestionadas por @supabase/ssr
          → src/proxy.ts refresca tokens y bloquea /dashboard sin usuario
          → layout privado vuelve a validar con getUser() (defensa en profundidad)

Recuperar → resetPasswordForEmail con redirectTo /auth/callback?next=/actualizar-password
          → callback intercambia code o token_hash por sesión
          → /actualizar-password exige sesión de recuperación y actualiza la clave

Logout    → supabase.auth.signOut + redirect a /
```

Decisiones clave:

- El proxy hace una verificación **optimista** (rápida, basada en cookies). La autorización real ocurre en el servidor con `getUser()`.
- `safeNextPath` impide open redirects: solo acepta rutas internas que empiecen con `/` y no con `//` ni `/\\`.
- Si faltan variables de entorno, `isSupabaseConfigured()` devuelve `false` y las pantallas de auth/dashboard muestran `ConfigNotice` / `SetupRequired` en lugar de simular una sesión.

---

## 5. Proxy (equivalente a middleware en Next 16)

`src/proxy.ts` exporta `proxy(request)`:

1. Si Supabase no está configurado, deja pasar la petición (la app muestra el aviso de configuración).
2. Si la ruta es privada (`/dashboard`) y no hay usuario, redirige a `/login?next=...`.
3. Si hay usuario y visita `/login` o `/registro`, redirige a `/dashboard`.
4. Refresca la sesión y propaga cookies en la respuesta.

En Next 16 la convención `middleware` está deprecada y fue renombrada a `proxy`; por eso el archivo se llama `src/proxy.ts`.

---

## 6. Modelo de datos

### `profiles`

| Columna | Tipo | Notas |
| --- | --- | --- |
| `id` | uuid PK | FK a `auth.users(id)` con `on delete cascade` |
| `first_name`, `last_name` | text | `not null`, checks de longitud |
| `email` | text | sincronizado desde Auth, único |
| `phone` | text null | opcional |
| `province` | text | default `Tucumán` |
| `department`, `locality` | text | `not null` |
| `education_level`, `specialty`, `professional_status` | text | `not null` |
| `bio` | text null | límite 1200 caracteres |
| `created_at`, `updated_at` | timestamptz | `updated_at` por trigger |

### `teacher_titles`

Títulos declarados: institución, denominación, nivel, año, estado de verificación, timestamps. FK a `profiles`.

### `teacher_experience`

Experiencia declarada: institución, cargo, nivel, período (`started_on` / `ended_on`), descripción, timestamps. FK a `profiles`.

### `opportunity_sources`

Fuentes del catálogo: nombre, tipo (`oficial`, `institucion_privada`, `comunidad`, `particular`), URL base, frecuencia de revisión, activa/inactiva.

### `opportunities`

Oportunidades: título, descripción, tipo, institución, nivel, especialidad, ubicación (provincia/departamento/localidad), fechas de publicación y cierre, origen, URL de origen, estado (`pendiente_revision`, `publicada`, `actualizada`, `vencida`, `cerrada`, `rechazada`), verificación y `search_vector` con índice GIN.

Las cuatro migraciones son idempotentes en lo posible (`if not exists`, `drop policy if exists`) y no contienen datos de ejemplo.

---

## 7. Row Level Security

| Tabla | `anon` | `authenticated` | `service_role` |
| --- | --- | --- | --- |
| `profiles` | sin acceso | select/insert/update solo `auth.uid() = id` | total |
| `teacher_titles` | sin acceso | CRUD solo del titular | total |
| `teacher_experience` | sin acceso | CRUD solo del titular | total |
| `opportunity_sources` | lectura de activas | lectura de activas | total |
| `opportunities` | lectura de `publicada` / `actualizada` | lectura de `publicada` / `actualizada` | total |

Los inserts de catálogo se harán con `service_role` desde procesos administrativos (Etapa 3). El cliente público nunca escribe oportunidades.

---

## 8. Sistema de diseño

Definido en `src/app/globals.css` con `@theme` de Tailwind 4:

| Token | Valor | Uso |
| --- | --- | --- |
| `forest` | `#244B3B` | Marca, acciones primarias |
| `forest-deep` | `#1B3A2D` | Superficies oscuras |
| `forest-tint` | `#E6EDE8` | Fondos suaves |
| `cream` | `#F4F1E9` | Fondo base |
| `cream-deep` / `cream-tint` | `#EDE8DA` / `#FAF8F2` | Capas y tarjetas |
| `terracotta` | `#C17B55` | Acentos, badges de etapa |
| `ink` | `#252A27` | Texto principal |
| `muted` | `#737A75` | Texto secundario |
| `line`, `line-soft` | bordes | Separadores y contornos |
| `success`, `warning`, `danger` | estados | Alertas y validación |

Tipografía: **Inter** para UI e **Instrument Serif** para títulos display, ambas vía `next/font/google` (sin descargas externas en runtime).

Los componentes de `src/components/ui` siguen la API de shadcn (`variant`, `size`, `asChild` no implementado) usando CVA + `cn()` (`clsx` + `tailwind-merge`). Se evitan Radix y dependencias pesadas: los `select` son nativos para garantizar accesibilidad y compatibilidad móvil.

Accesibilidad:

- Foco visible en todos los controles.
- Errores asociados con `aria-describedby` y `aria-invalid`.
- Etiquetas explícitas, `fieldset`/`legend` reemplazados por `section` + `aria-labelledby`.
- Respeto a `prefers-reduced-motion`.

---

## 9. Manejo de errores

- **Auth:** `translateAuthError` traduce los mensajes de Supabase al español sin filtrar si un correo existe.
- **Perfil:** Zod devuelve `fieldErrors` por campo; la acción responde con estado `error`/`success` y mensaje en español.
- **Datos:** `DataAccessError` envuelve fallos de Supabase; el dashboard degrada a un estado vacío honesto en lugar de romper.
- **Supabase no configurado:** aviso explícito, nunca autenticación simulada.
- **404:** página institucional con retorno al inicio.

---

## 10. Pruebas

Vitest en entorno node, sin DOM:

| Archivo | Cobertura |
| --- | --- |
| `lib/validation/auth.test.ts` | contraseñas, registro, login |
| `lib/validation/profile.test.ts` | perfil, normalización, límites |
| `lib/domain/opportunities.test.ts` | contrato de oportunidad, filtros, vigencia, origen |
| `lib/services/profile-completeness.test.ts` | cálculo de completitud |
| `lib/auth/redirect.test.ts` | sanitización de redirecciones |

Comando: `npm test`. No hay tests E2E de navegador en este incremento; la verificación visual se hizo manualmente con capturas en 390 px y 1440 px.

---

## 11. Build y despliegue

- `npm run build` compila con Turbopack y prerenderiza la landing y las páginas informativas.
- Los grupos `(auth)` y `(app)` se marcan `dynamic = "force-dynamic"`: dependen de cookies y configuración en runtime, nunca se cachean.
- Las variables `NEXT_PUBLIC_*` se inlinean en build; los secretos (`SUPABASE_SERVICE_ROLE_KEY`) solo se leen en servidor y no se usan en este incremento.
- En Vercel (u otro host Node), configurar las variables y las Redirect URLs de Supabase antes del primer deploy.

---

## 12. Deuda técnica conocida

1. No hay generación automática de tipos desde Supabase (`supabase gen types`); `src/types/database.ts` es manual.
2. No hay panel de administración ni ingesta de oportunidades (Etapa 3).
3. El catálogo no tiene búsqueda ni filtros operativos todavía.
4. No hay tests E2E ni de integración contra una instancia real de Supabase.
5. La exportación/eliminación de datos personales está declarada en la UI como próxima, no implementada.
