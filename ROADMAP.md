# Roadmap de DOCENTIA

El roadmap sigue las siete etapas del documento maestro. Cada etapa se entrega como incremento verificable: typecheck, lint, tests y build en verde, sin funcionalidades declaradas como operativas antes de estarlo.

**Leyenda:** ✅ entregado · 🟡 parcial · ⬜ pendiente

---

## Etapa 1 — Identidad, autenticación, perfil y legajo básico

**Estado general:** 🟡 entregada la base de identidad, autenticación y perfil. El legajo queda para la Etapa 2.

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
| Legajo básico (títulos y experiencia) | ⬜ | Tablas y RLS creadas; UI en Etapa 2 |

**Criterios de aceptación cumplidos**

- Un usuario puede registrarse, confirmar su correo, iniciar sesión y cerrar sesión.
- Sin sesión, `/dashboard/*` redirige a `/login` conservando el destino.
- Un usuario solo puede leer y editar su propio perfil (RLS verificado en migración).
- El perfil muestra completitud real, calculada sobre datos persistidos.
- La app no se rompe si faltan credenciales de Supabase: muestra una guía de configuración.

---

## Etapa 2 — Oportunidades, filtros, guardados y seguimiento

**Estado:** ⬜ estructura preparada.

Ya existe:

- Modelo de dominio tipado (`lib/domain/opportunities.ts`).
- Tablas `opportunity_sources` y `opportunities` con RLS de lectura pública.
- Búsqueda full-text preparada (`search_vector` + índice GIN).
- Página `/dashboard/oportunidades` con el alcance y los estados previstos.

Pendiente:

- [ ] Carga administrativa de oportunidades (manual y/o desde fuentes habilitadas).
- [ ] Listado con filtros por tipo, nivel, especialidad, departamento y estado.
- [ ] Detalle de oportunidad con fuente original y fecha de verificación.
- [ ] Guardar, descartar y seguimiento con estados propios del docente.
- [ ] Alertas por coincidencia de perfil.
- [ ] Legajo: alta/edición de títulos y experiencia, adjuntos en Storage privado.
- [ ] Pruebas de integración contra Supabase.

---

## Etapa 3 — Fuentes de información, administración y alertas

**Estado:** ⬜

- [ ] Panel de administración con roles.
- [ ] Circuito de verificación: pendiente → publicada / rechazada, con historial.
- [ ] Relevamiento de fuentes oficiales de Tucumán respetando condiciones de uso.
- [ ] Ingesta automática solo donde esté permitido; si no, carga manual verificada.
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

## Deuda registrada del incremento 1

| Ítem | Impacto | Etapa prevista |
| --- | --- | --- |
| Tipos de base generados a mano | Mantenimiento | 2 |
| Sin tests E2E | Cobertura de flujos | 2 |
| Exportar/eliminar datos personales | Cumplimiento operativo | 2 |
| Sin panel admin | Operación del catálogo | 3 |
| Notificaciones no implementadas | Retención | 3 |

---

## Definición de terminado (aplica a toda etapa)

1. `npm run typecheck`, `npm run lint`, `npm test` y `npm run build` sin errores.
2. Rutas nuevas verificadas en escritorio (1440 px) y móvil (390 px), sin scroll horizontal.
3. Estados vacíos, de error y de carga diseñados; sin datos ficticios en producción.
4. RLS activo y probado para toda tabla nueva.
5. Documentación actualizada (`ARCHITECTURE.md`, `DECISIONS.md`, este roadmap).
6. Textos en español rioplatense, sin promesas que el producto no cumpla.
