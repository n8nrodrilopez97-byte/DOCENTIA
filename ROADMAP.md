# Roadmap de DOCENTIA

El roadmap sigue las siete etapas del documento maestro. Cada etapa se entrega como incremento verificable: typecheck, lint, tests y build en verde, sin funcionalidades declaradas como operativas antes de estarlo.

**Leyenda:** ✅ entregado · 🟡 parcial · ⬜ pendiente

---

## Etapa 1 — Identidad, autenticación, perfil y legajo básico

**Estado general:** 🟡 entregada la base de identidad, autenticación y perfil. El legajo queda para una etapa posterior.

| Entregable | Estado | Detalle |
| --- | --- | --- |
| Landing institucional | ✅ | `/` con propuesta de valor, módulos, beneficios y CTA |
| Identidad visual | ✅ | Verde `#244B3B`, crema `#F4F1E9`, terracota `#C17B55`, tipografía display |
| Registro con email y contraseña | ✅ | Supabase Auth + validación Zod + confirmación por correo |
| Login / logout | ✅ | Sesión con cookies `@supabase/ssr` |
| Recuperación de contraseña | ✅ | Enlace por email + `/actualizar-password` |
| Protección de rutas | ✅ | `src/proxy.ts` + validación en layout privado |
| Perfil profesional | ✅ | Formulario, Zod, RLS, completitud |
| Dashboard docente | ✅ | Bienvenida, completitud, cuenta, oportunidades, alertas, módulos |
| Legajo básico (títulos y experiencia) | ⬜ | Tablas y RLS creadas; UI pendiente |

**Criterios de aceptación cumplidos**

- Un usuario puede registrarse, confirmar su correo, iniciar sesión y cerrar sesión.
- Sin sesión, `/dashboard/*` redirige a `/login` conservando el destino.
- Un usuario solo puede leer y editar su propio perfil (RLS verificado en migración).
- El perfil muestra completitud real, calculada sobre datos persistidos.
- La app no se rompe si faltan credenciales de Supabase: muestra una guía de configuración.

---

## Etapa 2 — Oportunidades, filtros, guardados y seguimiento

**Estado:** 🟡 entregado el motor de oportunidades (catálogo, detalle, guardados, seguimiento y administración editorial básica). Quedan pendientes las alertas y el legajo.

Entregado en el Incremento 2:

- [x] Modelo de dominio tipado (`lib/domain/opportunities.ts`), vigencia en hora de Tucumán y verificación editorial.
- [x] Migraciones `0005` a `0007`: slugs, campos editoriales, roles, guardados y seguimiento con RLS, y bloqueo de vigencia en guardados y seguimiento.
- [x] Catálogo público `/oportunidades` con buscador, filtros por tipo, nivel, especialidad y localidad, orden, paginación y estados vacío/error/carga.
- [x] Detalle `/oportunidades/[slug]` con requisitos, documentación, ubicación, fuente original, verificación y aviso de vencimiento.
- [x] Guardado y seguimiento privados por usuario en `/oportunidades/guardadas`.
- [x] Panel administrativo `/admin/oportunidades` y `/admin/fuentes`, protegido en servidor y en base con `is_admin()`.
- [x] Pruebas unitarias de vigencia, verificación, transiciones, sanitización y esquemas Zod.

Pendiente:

- [ ] Alertas por coincidencia de perfil.
- [ ] Legajo: alta/edición de títulos y experiencia, adjuntos en Storage privado.
- [ ] Panel de usuarios y métricas operativas del catálogo.

---

## Etapa 3 — Fuentes de información, administración y alertas

**Estado:** 🟡 entregada la administración editorial básica. Faltan alertas e ingesta.

- [x] Panel de administración con roles (`user_roles`, `is_admin()`).
- [x] Circuito de verificación explícito: pendiente → publicada / rechazada, y cierre/vencimiento sin borrado.
- [x] Registro manual de fuentes en `/admin/fuentes`.
- [x] Relevamiento de fuentes oficiales de Tucumán documentado como tarea operativa, sin cargar datos ficticios.
- [ ] Ingesta automática solo donde esté permitido; mientras tanto, carga manual verificada.
- [ ] Alertas por correo y en plataforma con preferencias.
- [ ] Métricas operativas del catálogo.

---

## Etapa 4 — Suscripciones y DOCENTIA PRO

**Estado:** ⬜

- [ ] Plan gratuito vs. PRO con límites explícitos.
- [ ] Facturación y gestión de suscripción.
- [ ] Funciones premium: alertas avanzadas, historial, exportaciones.
- [ ] Página de planes y comparativa.

Regla vigente: el acceso básico a información pública no se cobra.

---

## Etapa 5 — Asistente docente con IA

**Estado:** ⬜ (página informativa publicada)

- [ ] Planificaciones y secuencias contextualizadas por nivel y jurisdicción.
- [ ] Evaluaciones y rúbricas editables.
- [ ] Adaptaciones para trayectorias diversas.
- [ ] Control de costos de IA y límites por plan.
- [ ] Mensajes claros: las propuestas no otorgan puntaje oficial.

---

## Etapa 6 — Formación y marketplace

**Estado:** ⬜ (páginas informativas publicadas)

- [ ] Catálogo de cursos y capacitaciones con información verificable.
- [ ] Historial de formación.
- [ ] Publicación de clases particulares, talleres y recursos.
- [ ] Reservas, pagos y calificaciones.
- [ ] Comisiones como modelo de ingresos del marketplace.

---

## Etapa 7 — Expansión a otras provincias

**Estado:** ⬜

- [ ] Catálogo de jurisdicciones y normativa por provincia.
- [ ] Filtros y fuentes por jurisdicción.
- [ ] Contenido y herramientas adaptados a cada sistema educativo.

---

## Deuda registrada del incremento 2

| Ítem | Impacto | Etapa prevista |
| --- | --- | --- |
| Tipos de base generados a mano | Mantenimiento | 3 |
| Sin tests E2E automatizados | Cobertura de flujos | 3 |
| Exportar/eliminar datos personales | Cumplimiento operativo | 3 |
| Sin notificaciones ni alertas | Retención | 3 |
| Sin historial de auditoría de acciones admin | Trazabilidad | 3 |
| Ingesta automática de fuentes | Operación del catálogo | 3 |

---

## Definición de terminado (aplica a toda etapa)

1. `npm run typecheck`, `npm run lint`, `npm test` y `npm run build` sin errores.
2. Rutas nuevas verificadas en escritorio (1440 px) y móvil (390 px), sin scroll horizontal.
3. Estados vacíos, de error y de carga diseñados; sin datos ficticios en producción.
4. RLS activo y probado para toda tabla nueva.
5. Documentación actualizada (`ARCHITECTURE.md`, `DECISIONS.md`, este roadmap).
6. Textos en español rioplatense, sin promesas que el producto no cumpla.
