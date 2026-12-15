# Registro de decisiones (ADR)

Cada decisión relevante de los incrementos 1 y 2, con su contexto, la alternativa descartada y las consecuencias.

---

## ADR-001 — Inicializar Next.js manualmente en lugar de `create-next-app`

**Fecha:** incremento 1
**Estado:** aceptada

**Contexto.** El repositorio solo contenía `PRODUCT_SPEC.md`. Se necesitaba control exacto de versiones y estructura.

**Decisión.** Se creó la base a mano: `package.json`, `tsconfig.json`, `next.config.ts`, PostCSS y ESLint flat config. Se instalaron Next 16.5, React 19.3, Tailwind 4, Supabase SDK, Zod 4 y Vitest.

**Consecuencias.** Sin archivos ni ejemplos no usados; las versiones quedan fijadas por `package-lock.json`. Se descartaron TypeScript 7 y ESLint 10 por incompatibilidad con `eslint-config-next`.

---

## ADR-002 — `src/proxy.ts` en lugar de `middleware.ts`

**Estado:** aceptada

**Contexto.** Next.js 16 deprecó la convención `middleware` en favor de `proxy`.

**Decisión.** La sesión se refresca y se protegen las rutas privadas en `src/proxy.ts`, exportando la función `proxy`.

**Consecuencias.** La verificación del proxy es optimista. La autorización definitiva se hace en `(app)/layout.tsx` con `getUser()`, como recomienda la guía de autenticación de Next 16.

---

## ADR-003 — Componentes shadcn/ui escritos a mano sin CLI ni Radix

**Estado:** aceptada

**Decisión.** Se implementaron las primitivas necesarias (`button`, `input`, `textarea`, `label`, `select`, `card`, `badge`, `alert`, `progress`, `avatar`, `separator`) con CVA, `clsx` y `tailwind-merge`, siguiendo la estética shadcn. Los selects son nativos.

**Motivo.** Menos dependencias, menor peso de bundle y accesibilidad nativa en móvil. No se necesitaban overlays ni componentes complejos en este incremento.

**Consecuencias.** Si en etapas futuras se requieren diálogos, popovers o menús accesibles, se evaluará incorporar Radix puntualmente o implementar patrones WAI-ARIA.

---

## ADR-004 — Tokens de diseño en Tailwind 4 con `@theme`

**Estado:** aceptada

**Decisión.** La paleta obligatoria se definió como variables de `@theme` (`forest`, `cream`, `terracotta`, `ink`, `muted`, etc.) y se consumió con utilidades estándar (`bg-forest`, `text-ink`, `border-line-soft`). Las fuentes Inter e Instrument Serif se cargan con `next/font/google`.

**Consecuencias.** No hay colores hex sueltos en los componentes salvo casos justificados. Un cambio de marca se hace en un solo archivo.

---

## ADR-005 — Validación con Zod 4 compartida y revalidada en servidor

**Estado:** aceptada

**Decisión.** Un mismo esquema (`lib/validation/auth.ts`, `profile.ts`, `domain/opportunities.ts`) valida en el cliente y en la server action. La acción de perfil exige sesión, valida de nuevo y escribe solo con el `user.id` del servidor; el `FormData` nunca aporta `id` ni `email`.

**Consecuencias.** El feedback es inmediato en el navegador y la integridad no depende del cliente. Zod 4 usa `{ message }` en lugar de `{ errorMap }`.

---

## ADR-006 — Alta automática de perfil con trigger y guardado tolerante

**Estado:** aceptada

**Decisión.** La migración `0001` define `handle_new_user()` sobre `auth.users` para crear la fila de `profiles` al registrarse. `saveProfile` usa `upsert` sobre el `id` del usuario, de modo que el guardado funcione incluso si el trigger no estuviera aplicado en un entorno.

**Consecuencias.** No hay estados intermedios sin perfil. El email se sincroniza desde Auth en cada guardado y la UI lo muestra de solo lectura.

---

## ADR-007 — Sin credenciales no hay modo demo simulado

**Estado:** aceptada

**Decisión.** Si `NEXT_PUBLIC_SUPABASE_URL` o `NEXT_PUBLIC_SUPABASE_ANON_KEY` faltan, `isSupabaseConfigured()` devuelve `false`. La landing sigue funcionando (es estática y no depende de sesión). Las pantallas de auth y dashboard muestran `ConfigNotice` / `SetupRequired` con las variables faltantes.

**Motivo.** El requisito prohíbe autenticación simulada y pide que la app no se rompa sin configuración.

**Consecuencias.** El build y la exploración local funcionan sin `.env.local`, pero no se puede iniciar sesión hasta configurar Supabase.

---

## ADR-008 — Contenido vacío honesto en oportunidades

**Estado:** aceptada

**Decisión.** Las tablas del catálogo se crean sin datos. El dashboard consulta `listRecentOpportunities` y, si no hay filas o la consulta falla, muestra un estado vacío que explica que el catálogo llega en la Etapa 2. `/dashboard/oportunidades` describe tipos, estados y fuentes previstas sin inventar convocatorias.

**Motivo.** No inventar datos oficiales ni presentar módulos futuros como operativos.

---

## ADR-009 — Módulos próximos con páginas de alcance

**Estado:** aceptada

**Decisión.** Legajo, herramientas, formación y marketplace tienen rutas propias con `ComingSoonPage`, etapa del roadmap y una nota de responsabilidad (puntaje oficial, privacidad de documentos, comisiones). El sidebar y la grilla del dashboard los distinguen con badges "Próximamente" y "Planificado · Etapa N".

**Consecuencias.** La navegación no tiene enlaces muertos y el usuario entiende el alcance real del producto.

---

## ADR-010 — `dynamic = "force-dynamic"` en los grupos `(auth)` y `(app)`

**Estado:** aceptada

**Decisión.** Ambos layouts declaran `force-dynamic`. La landing y las páginas "coming soon" pueden prerenderizarse.

**Motivo.** El panel y las pantallas de auth dependen de cookies y de la disponibilidad de Supabase en runtime; prerenderizarlas produciría HTML cacheado con sesión incorrecta o avisos de configuración desactualizados.

---

## ADR-011 — `typedRoutes` desactivado

**Estado:** aceptada

**Decisión.** `next.config.ts` no activa `typedRoutes`.

**Motivo.** La navegación se construye desde `src/config/navigation.ts` con hrefs tipados como string; activarlo en este momento no aportaba seguridad real y agregaba fricción con enlaces dinámicos.

**Revisión.** Reevaluar cuando la navegación deje de ser estática.

---

## ADR-012 — RLS como última línea de defensa

**Estado:** aceptada

**Decisión.** Todas las tablas expuestas tienen RLS habilitado:

- `profiles`, `teacher_titles`, `teacher_experience`: solo el titular (`auth.uid() = id` / `user_id`).
- `opportunity_sources` y `opportunities`: lectura pública solo de registros activos / publicados o actualizados; escritura reservada a `service_role`.

**Consecuencias.** Aunque una consulta del cliente tenga un filtro incorrecto, PostgreSQL no devuelve filas ajenas. Las pruebas de RLS deberán hacerse en la Etapa 2 contra un proyecto real.

---

## ADR-013 — Landing estática y agnóstica de sesión

**Estado:** aceptada

**Decisión.** La landing no consulta la sesión en el servidor. El header ofrece siempre "Iniciar sesión" y "Crear cuenta". Si el usuario ya tiene sesión, el proxy lo redirige al panel cuando intenta entrar a `/login` o `/registro`; el callback de auth y las rutas privadas se encargan del resto.

**Motivo.** Mantener la landing cacheable y rápida, y evitar diferencias de render entre entornos sin Supabase.

**Consecuencias.** Un usuario logueado que vuelve a `/` ve los CTA públicos. Se acepta como comportamiento simple para el incremento 1; puede mejorarse con sesión opcional en el futuro.

---

## ADR-014 — Vitest en entorno Node y configuración `.mts`

**Estado:** aceptada

**Decisión.** Las pruebas cubren dominio, validaciones, completitud y redirecciones, todas funciones puras. `vitest.config.mts` evita el warning de Vite al cargar un `.ts` como CommonJS sin `"type": "module"`.

**Consecuencias.** Pruebas rápidas y sin navegador. Los flujos con Supabase requieren tests de integración en la Etapa 2.

---

## ADR-015 — Voseo argentino y privacidad explícita

**Estado:** aceptada

**Decisión.** Toda la interfaz usa voseo ("Completá", "Podés", "Revisá"). El perfil y la configuración mencionan la Ley 25.326 y explican que el perfil es privado y protegido por RLS. La exportación y eliminación de datos aparece como "Próximamente" porque no está implementada.

**Consecuencias.** Consistencia cultural con el público objetivo y transparencia sobre capacidades reales.

---

## ADR-016 — Rol administrativo en base y asignación manual

**Estado:** aceptada

**Contexto.** El panel de oportunidades necesita escritura editorial sin convertir a usuarios comunes en administradores ni confiar en roles enviados por el cliente.

**Decisión.** La migración `0005` crea `public.user_roles` y la función `public.is_admin()` con `SECURITY DEFINER` y `search_path = public`. La tabla no tiene políticas de escritura para `anon` ni `authenticated`; el rol se asigna solo desde SQL Editor o `service_role`. La UI consulta el rol al servidor con `isUserAdmin`, y las políticas RLS lo vuelven a exigir.

**Consecuencias.** Ocultar un botón no es la única defensa: aunque alguien forje una petición, PostgreSQL rechaza la escritura. La asignación sigue siendo una operación manual documentada.

---

## ADR-017 — Oportunidades y fuentes no se borran

**Estado:** aceptada

**Decisión.** No se crean políticas de DELETE sobre `opportunities` ni `opportunity_sources`. El circuito editorial usa `rechazada`, `cerrada` o `vencida`, y la desactivación de fuentes mediante `is_active`.

**Motivo.** Conservar trazabilidad de lo publicado y evitar que un error administrativo elimine evidencia de una convocatoria.

**Consecuencias.** La base conserva histórico; una limpieza futura requerirá un procedimiento operativo explícito y auditado.

---

## ADR-018 — Vigencia calculada por fecha de cierre en hora de Tucumán

**Estado:** aceptada

**Contexto.** El estado editorial puede quedar desactualizado aunque la fecha de cierre ya haya pasado. Mostrar una oportunidad vencida como vigente afecta la confianza del producto.

**Decisión.** `getTodayInTucuman` y `getOpportunityVigency` calculan la fecha en `America/Argentina/Tucuman`. El catálogo excluye por consulta las publicaciones con `closes_at` anterior a hoy; el detalle conserva la ficha como referencia, pero deshabilita guardado y seguimiento. Las políticas de guardado y seguimiento también exigen que la oportunidad esté abierta.

**Consecuencias.** Una oportunidad vencida nunca se presenta como vigente, incluso si el administrador todavía no actualizó su estado.

---

## ADR-019 — Catálogo público fuera del dashboard

**Estado:** aceptada

**Decisión.** `/oportunidades` y `/oportunidades/[slug]` viven en el grupo `(public)` con header y footer institucionales. `/dashboard/oportunidades` queda como redirección para no romper enlaces anteriores. `/oportunidades/guardadas` y `/admin/*` se agregan a las rutas protegidas del proxy y se validan otra vez en el servidor.

**Motivo.** El catálogo es información pública y no debe exigir sesión; guardadas y administración sí son privadas.

**Consecuencias.** Mejor descubrimiento y SEO del catálogo, con una separación clara entre lectura pública y operaciones privadas.

---

## ADR-020 — Filtros GET nativos y búsqueda con `ilike` saneada

**Estado:** aceptada

**Decisión.** El catálogo usa un formulario GET nativo para que los filtros funcionen sin JavaScript y queden en la URL. La búsqueda se resuelve con `ilike` sobre título, institución y especialidad; `sanitizeSearchTerm` elimina caracteres reservados de PostgREST. Los filtros de localidad y especialidad ofrecen `datalist` con valores reales del catálogo.

**Alternativas descartadas.** Enviar la búsqueda full-text como parámetro libre a PostgREST o depender de un cliente interactivo para filtrar.

**Consecuencias.** Enlaces compartibles, navegación accesible y consultas predecibles. El `search_vector` queda disponible para una futura búsqueda avanzada, pero no es la fuente principal de este incremento.

---

## ADR-021 — Guardados y seguimiento privados con restricción de oportunidad abierta

**Estado:** aceptada

**Decisión.** `saved_opportunities` y `opportunity_tracking` tienen RLS de propietario y unicidad por `(user_id, opportunity_id)`. Las políticas de alta y actualización exigen que la oportunidad siga en estado público y con cierre vigente. La identidad siempre proviene de `getCurrentUser()`; el formulario solo envía el id de la oportunidad.

**Consecuencias.** El seguimiento es un registro personal del docente, no una postulación oficial. DOCENTIA no envía datos a organismos ni afirma haber realizado trámites.

---

## ADR-022 — Transiciones editoriales explícitas y validadas en servidor

**Estado:** aceptada

**Decisión.** Publicar, marcar como actualizada, rechazar, cerrar y vencer son acciones separadas. El servidor consulta el estado actual, comprueba `getAllowedAdminActions` y recién después aplica el cambio. Publicar o actualizar registran `last_verified_at` y `verified_by` automáticamente.

**Motivo.** Evitar que una petición forjada saltee el circuito de revisión y publique una oportunidad sin verificación.

**Consecuencias.** El panel es predecible y el estado editorial conserva su significado. La edición de contenido no cambia el estado por sí sola.

---

## ADR-023 — Las políticas de vigencia se corrigen con una migración nueva

**Estado:** aceptada

**Contexto.** Las políticas de guardados y seguimiento de la migración `0006` exigían que la oportunidad estuviera publicada, pero no que su fecha de cierre siguiera vigente: una publicación vencida por fecha podía guardarse o seguirse si el administrador todavía no había actualizado su estado. Durante la revisión del incremento se detectó que `0006` ya estaba aplicada en el proyecto de Supabase.

**Decisión.** `0006` se deja intacta y el endurecimiento va en `20260101000007_tracking_vigency_guards.sql`, que reemplaza las políticas de alta de `saved_opportunities` y de alta/actualización de `opportunity_tracking`, y agrega la restricción `opportunity_tracking_dates_valid` de forma condicional (`pg_constraint`). Las políticas de borrado no cambian: el docente siempre puede quitar de su lista una publicación vencida.

**Alternativa descartada.** Editar `0006` en el lugar. Habría dejado la base real y el repositorio en estados distintos, y una reaplicación del archivo no habría corregido las políticas existentes.

**Consecuencias.** El historial de migraciones refleja lo que efectivamente se ejecutó. Cualquier ajuste futuro de políticas sigue la misma regla: archivo nuevo con timestamp, idempotente y sin datos de ejemplo.
