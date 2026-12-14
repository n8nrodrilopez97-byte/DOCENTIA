<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# DOCENTIA — reglas para agentes y colaboradores

Plataforma profesional para docentes argentinos. Mercado inicial: **Tucumán**. Idioma de producto, UI, documentación y commits: **español rioplatense con voseo**.

Antes de escribir código, leer `PRODUCT_SPEC.md` (alcance), `ARCHITECTURE.md` (capas), `ROADMAP.md` (etapa vigente) y `DECISIONS.md` (ADR).

## Comandos obligatorios antes de cerrar cualquier cambio

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

Los cuatro deben pasar. No se declara una funcionalidad terminada sin verificarla en el navegador en 1440 px y 390 px, sin scroll horizontal.

## Reglas de producto

1. **No inventar datos oficiales.** Nada de convocatorias, puntajes, fechas ni fuentes ficticias. El catálogo está vacío hasta que existan registros reales verificados.
2. **No presentar módulos futuros como operativos.** Toda pantalla no implementada usa `ComingSoonPage` con su etapa del roadmap y badge "Próximamente". El sidebar distingue disponible vs. planificado.
3. **No simular autenticación.** Sin variables de Supabase se muestra `ConfigNotice` / `SetupRequired`; nunca una sesión falsa.
4. **No desactivar RLS.** Toda tabla nueva en `public` requiere `enable row level security`, políticas y prueba de acceso.
5. **No modificar migraciones ya aplicadas.** Todo cambio de esquema va en un archivo nuevo con timestamp.
6. **Privacidad por defecto.** Datos personales privados, mención a la Ley 25.326, sin credenciales de plataformas gubernamentales.
7. **Honestidad sobre puntaje.** Ninguna capacitación ni herramienta otorga puntaje oficial sin evidencia verificable.

## Reglas técnicas

- **Next 16:** la convención es `src/proxy.ts` (no `middleware.ts`). Consultar `node_modules/next/dist/docs/` ante dudas de API. `typedRoutes` está desactivado a propósito.
- **Server Components por defecto.** `"use client"` solo cuando se necesita estado, efectos o eventos.
- **La UI no consulta Supabase.** Páginas server resuelven datos; `lib/data` encapsula consultas; componentes presentacionales reciben props.
- **Validación:** un esquema Zod por dominio en `lib/validation` o `lib/domain`; se usa en cliente y se **revalida siempre** en la server action.
- **Identidad del usuario:** siempre desde `getCurrentUser()` / `getViewer()` en servidor. Nunca desde un campo del formulario.
- **Lógica pura en `lib/domain` y `lib/services`:** sin React, sin Supabase, cubierta por Vitest.
- **Estilos:** tokens de `globals.css` (`bg-forest`, `text-ink`, `border-line-soft`, `rounded-xl`). No introducir hex sueltos ni componentes de otra librería visual.
- **Formularios:** errores con `aria-invalid` + `aria-describedby`; labels explícitos; foco visible.
- **Rutas privadas:** todo cuelga de `/dashboard/*`; los layouts `(auth)` y `(app)` son `force-dynamic`.
- **Redirecciones:** usar `safeNextPath` para cualquier `next` proveniente de la URL.
- **Dependencias:** justificar cada una. Evitar Radix, librerías de estado y ORMs mientras no sean necesarios.
- **Secretos:** solo en variables de entorno. `SUPABASE_SERVICE_ROLE_KEY` jamás con prefijo `NEXT_PUBLIC_` ni en componentes cliente.

## Convenciones de código

- Archivos y carpetas en `kebab-case`; componentes en `PascalCase`; funciones y variables en `camelCase`.
- Imports absolutos con alias `@/`.
- Comentarios en español, solo cuando explican una decisión no obvia.
- Textos de UI en voseo, sin tecnicismos innecesarios, con tuteo neutro prohibido.
- Fechas y números con `Intl` y zona `America/Argentina/Tucuman`.

## Definición de terminado

Ver `ROADMAP.md` → "Definición de terminado". En resumen: checks en verde, rutas verificadas, estados vacíos/error/carga resueltos, RLS probado, documentación actualizada y sin promesas falsas en los textos.
