-- ============================================================================
-- DOCENTIA — Migración 0005: catálogo publicable, roles y administración
-- ============================================================================
-- Incremento 2. Extiende el esquema base de oportunidades (migración 0004) sin
-- modificarla: slugs únicos para URLs públicas, campos editoriales, búsqueda
-- ampliada y rol administrativo gestionado fuera del cliente.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. Roles administrativos
-- ---------------------------------------------------------------------------
-- Se asignan manualmente desde SQL Editor o con service_role. No existe
-- política de escritura para anon/authenticated: nadie puede autoasignarse
-- privilegios aunque conozca la tabla.
create table if not exists public.user_roles (
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null,
  granted_by uuid references auth.users (id) on delete set null,
  granted_at timestamptz not null default now(),
  primary key (user_id, role),
  constraint user_roles_role_valid check (role in ('admin'))
);

comment on table public.user_roles is
  'Roles administrativos de DOCENTIA. Asignación manual por SQL Editor o service_role; nunca desde el navegador.';

alter table public.user_roles enable row level security;

-- Función auxiliar para políticas RLS. SECURITY DEFINER evita recursión al
-- evaluar políticas sobre user_roles y no depende de datos del JWT manipulables.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = (select auth.uid())
      and role = 'admin'
  );
$$;

comment on function public.is_admin() is
  'Devuelve true si el usuario autenticado actual tiene el rol admin.';

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

revoke all on public.user_roles from anon, authenticated;
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;

drop policy if exists "user_roles_select_own_or_admin" on public.user_roles;
create policy "user_roles_select_own_or_admin"
  on public.user_roles
  for select
  to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());

-- ---------------------------------------------------------------------------
-- 2. Oportunidades: slug, campos editoriales y búsqueda ampliada
-- ---------------------------------------------------------------------------
alter table public.opportunities add column if not exists slug text;
update public.opportunities set slug = id::text where slug is null;
alter table public.opportunities alter column slug set not null;

create unique index if not exists opportunities_slug_key on public.opportunities (slug);

alter table public.opportunities add column if not exists requirements text;
alter table public.opportunities add column if not exists documentation text;
alter table public.opportunities add column if not exists contract_type text;
alter table public.opportunities add column if not exists verified_by uuid references auth.users (id) on delete set null;

comment on column public.opportunities.slug is
  'Identificador legible y único para la URL pública /oportunidades/[slug].';
comment on column public.opportunities.requirements is
  'Requisitos informados por la fuente original. No se completan por inferencia.';
comment on column public.opportunities.documentation is
  'Documentación requerida, solo cuando la fuente la informa.';
comment on column public.opportunities.contract_type is
  'Tipo de cargo o contratación (por ejemplo: suplencia, horas cátedra, contrato privado).';
comment on column public.opportunities.verified_by is
  'Administrador que verificó por última vez la publicación contra su fuente.';

alter table public.opportunities drop constraint if exists opportunities_slug_format;
alter table public.opportunities
  add constraint opportunities_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$');

alter table public.opportunities drop constraint if exists opportunities_requirements_length;
alter table public.opportunities
  add constraint opportunities_requirements_length check (requirements is null or char_length(requirements) <= 5000);

alter table public.opportunities drop constraint if exists opportunities_documentation_length;
alter table public.opportunities
  add constraint opportunities_documentation_length check (documentation is null or char_length(documentation) <= 3000);

alter table public.opportunities drop constraint if exists opportunities_contract_type_length;
alter table public.opportunities
  add constraint opportunities_contract_type_length check (contract_type is null or char_length(contract_type) <= 100);

-- Búsqueda full-text: ahora incluye especialidad, departamento y localidad.
drop index if exists public.opportunities_search_idx;
alter table public.opportunities drop column if exists search_vector;
alter table public.opportunities add column search_vector tsvector generated always as (
  to_tsvector(
    'spanish',
    coalesce(title, '') || ' ' ||
    coalesce(description, '') || ' ' ||
    coalesce(institution_name, '') || ' ' ||
    coalesce(specialty, '') || ' ' ||
    coalesce(department, '') || ' ' ||
    coalesce(locality, '')
  )
) stored;

create index if not exists opportunities_search_idx on public.opportunities using gin (search_vector);

-- ---------------------------------------------------------------------------
-- 3. RLS y permisos: escritura solo para administradores
-- ---------------------------------------------------------------------------
-- Lectura pública: la política "opportunities_select_published" de la
-- migración 0004 continúa vigente (solo publicada/actualizada).
-- Un administrador puede leer todos los estados para revisar pendientes.
drop policy if exists "opportunities_admin_select_all" on public.opportunities;
create policy "opportunities_admin_select_all"
  on public.opportunities
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "opportunities_admin_insert" on public.opportunities;
create policy "opportunities_admin_insert"
  on public.opportunities
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "opportunities_admin_update" on public.opportunities;
create policy "opportunities_admin_update"
  on public.opportunities
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Sin política de DELETE: las publicaciones no se borran, se rechazan o cierran.
revoke insert, update, delete on public.opportunities from anon;
revoke delete on public.opportunities from authenticated;
grant insert, update on public.opportunities to authenticated;
grant all on public.opportunities to service_role;

-- Fuentes: lectura de fuentes activas para todos; los administradores ven
-- también las inactivas y pueden registrarlas o actualizarlas.
drop policy if exists "opportunity_sources_admin_select" on public.opportunity_sources;
create policy "opportunity_sources_admin_select"
  on public.opportunity_sources
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "opportunity_sources_admin_insert" on public.opportunity_sources;
create policy "opportunity_sources_admin_insert"
  on public.opportunity_sources
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "opportunity_sources_admin_update" on public.opportunity_sources;
create policy "opportunity_sources_admin_update"
  on public.opportunity_sources
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

revoke insert, update, delete on public.opportunity_sources from anon;
revoke delete on public.opportunity_sources from authenticated;
grant insert, update on public.opportunity_sources to authenticated;
grant all on public.opportunity_sources to service_role;
