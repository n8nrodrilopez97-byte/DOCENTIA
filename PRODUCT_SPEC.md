# DOCENTIA — Documento maestro de producto

**Versión:** 1.0  
**Estado:** Definición inicial  
**Mercado inicial:** Tucumán, Argentina  
**Modelo de negocio:** SaaS + Marketplace  
**Producto:** Plataforma profesional para docentes  
**Eslogan:** Tu carrera docente, en un solo lugar.

---

## 1. Visión del producto

DOCENTIA es una plataforma digital destinada a docentes y profesionales de la educación de Argentina.

Su propósito es centralizar las herramientas, oportunidades e información que necesitan para desarrollar su carrera profesional.

La plataforma acompañará al docente en cuatro dimensiones:

1. Encontrar trabajo y nuevas oportunidades.
2. Organizar su trayectoria y documentación profesional.
3. Mejorar su práctica docente mediante herramientas inteligentes.
4. Desarrollarse profesionalmente y generar nuevas fuentes de ingresos.

DOCENTIA comenzará en Tucumán y se diseñará desde el principio para poder incorporar otras jurisdicciones argentinas.

### Propuesta de valor

Un docente debería poder ingresar a DOCENTIA y encontrar información relevante sobre su carrera sin tener que revisar múltiples plataformas, grupos de WhatsApp, publicaciones y documentos dispersos.

DOCENTIA no reemplaza los organismos educativos oficiales. Los complementa, organiza información y facilita el acceso a sus procedimientos.

## 2. Público objetivo

### Usuario principal

Docentes y profesionales de la educación.

Segmentos iniciales:

- Estudiantes avanzados de profesorados.
- Docentes recién recibidos.
- Docentes que buscan su primer cargo.
- Docentes suplentes.
- Docentes que buscan incrementar sus horas laborales.
- Docentes de instituciones privadas.
- Docentes particulares.

### Mercado inicial

Provincia de Tucumán.

La arquitectura debe contemplar:

- Provincia.
- Departamento.
- Localidad.
- Nivel educativo.
- Modalidad.
- Especialidad.
- Título docente.
- Incumbencias y habilitaciones, cuando puedan verificarse.

No asumir que los procedimientos de todas las jurisdicciones son iguales.

## 3. Identidad de marca

**Nombre:** DOCENTIA.

**Personalidad:** profesional, confiable, moderna, organizada y accesible.

**Posicionamiento:** tecnología al servicio del desarrollo profesional docente.

### Identidad visual

Paleta inicial:

- Verde institucional: `#244B3B`.
- Crema: `#F4F1E9`.
- Terracota: `#C17B55`.
- Blanco: `#FFFFFF`.
- Gris oscuro: `#252A27`.
- Gris secundario: `#737A75`.

Criterios visuales:

- Diseño SaaS profesional.
- Interfaz limpia y ordenada.
- Jerarquía visual clara.
- Tipografía moderna y legible.
- Navegación intuitiva.
- Espaciado consistente.
- Componentes reutilizables.
- Excelente experiencia móvil y escritorio.

Evitar:

- Estética infantil.
- Exceso de ilustraciones.
- Colores saturados.
- Gradientes decorativos innecesarios.
- Paneles excesivamente recargados.
- Apariencia de plantilla genérica.

## 4. Arquitectura funcional

DOCENTIA se divide en cinco módulos.

### Módulo A — Oportunidades laborales

Es el núcleo comercial y funcional de la primera versión.

Funcionalidades:

- Catálogo de oportunidades.
- Búsqueda por palabras clave.
- Filtros por localidad, nivel, especialidad y tipo de oportunidad.
- Convocatorias oficiales.
- Ofrecimientos y suplencias.
- Vacantes de instituciones privadas.
- Oportunidades particulares.
- Guardado de oportunidades.
- Alertas personalizadas.
- Seguimiento de oportunidades.
- Enlaces a las fuentes originales.
- Fecha de publicación y última verificación.
- Estado de vigencia.

Tipos de oportunidad:

- Cargo docente.
- Horas cátedra.
- Suplencia.
- Convocatoria.
- Institución privada.
- Clases particulares.
- Talleres y proyectos educativos.

Cada oportunidad debe indicar claramente su origen y si fue verificada.

No presentar publicaciones comunitarias como convocatorias oficiales.

### Módulo B — Perfil y legajo profesional

- Datos profesionales.
- Títulos.
- Instituciones formadoras.
- Especialidades.
- Experiencia.
- Cursos.
- Capacitaciones.
- Certificaciones.
- Documentación adjunta.
- Exportación del perfil profesional.

El legajo será privado y controlado por el usuario.

### Módulo C — Asistente docente con IA

- Planificaciones anuales.
- Secuencias didácticas.
- Actividades.
- Evaluaciones.
- Rúbricas.
- Adaptaciones pedagógicas.
- Recursos educativos.

Las respuestas deberán contextualizarse por nivel, materia y jurisdicción cuando exista documentación curricular confiable.

### Módulo D — Formación profesional

- Cursos.
- Diplomaturas.
- Capacitaciones.
- Eventos.
- Recursos de formación.
- Historial de aprendizaje.

No atribuir puntaje oficial ni reconocimiento ministerial a una capacitación sin evidencia verificable.

### Módulo E — Marketplace docente

- Clases particulares.
- Talleres.
- Recursos educativos.
- Material didáctico.
- Servicios profesionales.
- Publicación de ofertas.
- Reservas y pagos.
- Calificaciones.

Este módulo se desarrollará después de validar el núcleo inicial.

## 5. Primera versión: DOCENTIA 1.0

El MVP priorizará empleo y oportunidades laborales.

Funcionalidades obligatorias:

1. Landing page pública.
2. Registro e inicio de sesión.
3. Perfil profesional docente.
4. Selección de ubicación y especialidad.
5. Catálogo de oportunidades.
6. Búsqueda y filtros.
7. Detalle de cada oportunidad.
8. Guardado de oportunidades.
9. Seguimiento personal.
10. Sistema básico de notificaciones.
11. Panel de administración.
12. Gestión de fuentes de información.
13. Control de vigencia y verificación.

El legajo digital tendrá una primera versión básica, preparada para evolucionar.

La IA pedagógica y el marketplace no deben retrasar el lanzamiento del núcleo laboral.

## 6. Experiencia de usuario

### Navegación principal

- Inicio.
- Oportunidades.
- Mi perfil.
- Mi legajo.
- Herramientas docentes.
- Formación.
- Marketplace.
- Configuración.

Los módulos todavía no implementados pueden aparecer en el roadmap interno, pero no deben mostrarse como funcionalidades disponibles.

### Dashboard docente

Debe mostrar:

- Bienvenida personalizada.
- Perfil profesional y porcentaje de completitud.
- Oportunidades recientes relevantes.
- Oportunidades guardadas.
- Seguimientos pendientes.
- Alertas importantes.
- Accesos rápidos.
- Próximas funcionalidades.

La información más importante debe estar visible sin recorrer múltiples pantallas.

## 7. Sistema de oportunidades

Cada registro debe contener, como mínimo:

- Identificador.
- Título.
- Descripción.
- Tipo de oportunidad.
- Institución.
- Nivel educativo.
- Especialidad.
- Provincia.
- Localidad.
- Fecha de publicación.
- Fecha de cierre, si existe.
- Fuente original.
- URL original.
- Estado.
- Fecha de última verificación.
- Indicador de verificación.
- Usuario administrador responsable, cuando corresponda.

Estados:

- Pendiente de revisión.
- Publicada.
- Actualizada.
- Vencida.
- Cerrada.
- Rechazada.

Las oportunidades oficiales deben conservar su enlace de origen.

No inventar convocatorias ni completar automáticamente información faltante.

## 8. Fuentes de información

Comenzar investigando fuentes públicas y oficiales de Tucumán:

- Ministerio de Educación de Tucumán.
- SIME.
- Juntas de Clasificación.
- Comunicados oficiales.
- Instituciones educativas privadas.
- Convocatorias públicas.

Cada fuente tendrá:

- Nombre.
- URL.
- Tipo.
- Jurisdicción.
- Método de consulta.
- Frecuencia de revisión.
- Estado de funcionamiento.

La recopilación automática solamente se habilitará cuando las condiciones de acceso y uso de cada fuente lo permitan.

Si no es posible automatizar una fuente, permitir la carga manual por administradores.

## 9. Modelo comercial

### Plan gratuito

- Registro.
- Perfil básico.
- Búsqueda de oportunidades.
- Guardado limitado.
- Alertas básicas.

### Plan DOCENTIA PRO

- Perfil completo.
- Legajo digital.
- Alertas avanzadas.
- Seguimiento ampliado.
- Herramientas de IA.
- Exportaciones.
- Créditos mensuales.

### Marketplace

Ingresos mediante comisiones por operaciones concretadas.

### Instituciones

Planes futuros para publicar vacantes, gestionar postulaciones y encontrar profesionales.

No cobrar por el acceso básico a información pública.

## 10. Arquitectura tecnológica

Stack recomendado:

- Next.js.
- React.
- TypeScript.
- Tailwind CSS.
- shadcn/ui.
- Supabase.
- PostgreSQL.
- Supabase Auth.
- Supabase Storage.
- Zod.
- Proveedor de IA intercambiable.
- Mercado Pago.
- Resend.
- Vercel.
- GitHub.

Arquitectura inicial: monolito modular.

Evitar microservicios prematuros.

## 11. Seguridad y privacidad

- Row Level Security en tablas privadas.
- Buckets privados para documentos.
- Validación de entradas con Zod.
- Autorización en servidor.
- Protección de endpoints.
- Secretos únicamente en variables de entorno.
- Registro de acciones administrativas relevantes.
- Políticas de conservación y eliminación.
- Exportación y eliminación de datos personales.
- Cumplimiento de la Ley 25.326.

No almacenar credenciales de plataformas gubernamentales.

No utilizar documentación personal para entrenamiento de IA.

No exponer datos privados de docentes en búsquedas públicas.

## 12. Administración

DOCENTIA tendrá un panel administrativo separado.

Funciones:

- Gestionar usuarios.
- Administrar oportunidades.
- Administrar fuentes.
- Verificar publicaciones.
- Detectar oportunidades vencidas.
- Gestionar reportes.
- Moderar contenido.
- Consultar métricas.
- Gestionar planes y suscripciones.

Los permisos administrativos deben ser independientes de los permisos de usuarios comunes.

## 13. Indicadores de negocio

Medir:

- Usuarios registrados.
- Perfiles completos.
- Usuarios activos semanales.
- Oportunidades publicadas.
- Oportunidades verificadas.
- Oportunidades guardadas.
- Alertas abiertas.
- Retención mensual.
- Conversión a Pro.
- Ingresos recurrentes.
- Costos de IA.
- Operaciones de marketplace.

Indicador principal inicial:

Cantidad de docentes que utilizan DOCENTIA recurrentemente para descubrir y gestionar oportunidades profesionales.

## 14. Roadmap

**Etapa 1:** Identidad, autenticación, perfil y legajo básico.

**Etapa 2:** Oportunidades, filtros, guardados y seguimiento.

**Etapa 3:** Fuentes de información, administración y alertas.

**Etapa 4:** Suscripciones y DOCENTIA PRO.

**Etapa 5:** Asistente docente con IA.

**Etapa 6:** Formación y marketplace.

**Etapa 7:** Expansión a otras provincias.

## 15. Principios de desarrollo

1. No reconstruir funcionalidades existentes sin necesidad.
2. No introducir dependencias innecesarias.
3. No modificar migraciones ya aplicadas.
4. Toda modificación de esquema debe contar con migración independiente.
5. Aplicar RLS desde el principio.
6. Mantener validaciones compartidas.
7. Priorizar componentes reutilizables.
8. Mantener accesibilidad y diseño responsive.
9. Probar funcionalidades críticas.
10. Ejecutar typecheck, lint, tests y build antes de cerrar cada incremento.
11. No simular integraciones reales con datos ficticios en producción.
12. Documentar decisiones arquitectónicas.
13. No marcar funcionalidades como terminadas sin verificarlas.

---

**Visión final:** DOCENTIA debe convertirse en el espacio digital de referencia para que un docente pueda gestionar su carrera profesional, descubrir oportunidades y desarrollar nuevas posibilidades laborales.

---

## 16. Estado de implementación — Incrementos 1 y 2

> Actualizado al cierre del segundo incremento. El detalle técnico vive en `ARCHITECTURE.md`, las decisiones en `DECISIONS.md` y el avance por etapa en `ROADMAP.md`.

### Incremento 1 — Identidad, autenticación y perfil

Implementado y verificado:

- Landing pública institucional con la identidad visual de la marca.
- Autenticación real con Supabase: registro, inicio y cierre de sesión, recuperación y actualización de contraseña, protección de rutas privadas.
- Perfil profesional con validación Zod, RLS y cálculo de completitud.
- Panel docente con bienvenida, completitud, estado de cuenta, oportunidades recientes, alertas y grilla de módulos.
- Migraciones `0001` a `0004` con RLS activo.

### Incremento 2 — Motor de oportunidades laborales

Implementado en código y con migraciones versionadas (`0005` a `0007`):

- Catálogo público `/oportunidades` con búsqueda por texto, filtros por localidad, nivel, especialidad y tipo, orden por publicación/verificación/cierre, paginación y estados vacío, error y carga.
- Ficha pública `/oportunidades/[slug]` con descripción, requisitos, documentación, fechas, ubicación, tipo de contratación, fuente original enlazada, verificación y vigencia calculada en hora de Tucumán.
- Lista privada `/oportunidades/guardadas` y seguimiento personal con estados `me_interesa`, `preparando_documentacion`, `postulacion_realizada`, `en_proceso` y `finalizada`, nota personal y fechas.
- Panel administrativo protegido `/admin/oportunidades` (alta, edición, publicación, actualización, rechazo, cierre, vencimiento) y `/admin/fuentes`.
- Roles administrativos en `user_roles` con función `public.is_admin()`, asignados únicamente por SQL o `service_role`, nunca desde el cliente.
- Guardado y seguimiento privados por usuario con RLS de propietario y restricción a publicaciones abiertas.
- Sin datos inventados: el catálogo permanece vacío hasta que un administrador cargue y verifique información real.

No implementado (se muestra como próximo, nunca como operativo):

- Alertas personalizadas por correo o en plataforma (Etapa 3).
- Legajo digital con títulos, experiencia y documentación adjunta (Etapa 2/3).
- Ingesta automática de fuentes; la carga es manual y verificada.
- Suscripciones y DOCENTIA PRO (Etapa 4).
- Asistente docente con IA (Etapa 5).
- Formación y marketplace (Etapa 6).
- Otras jurisdicciones (Etapa 7).