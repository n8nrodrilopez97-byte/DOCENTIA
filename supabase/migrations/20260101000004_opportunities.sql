-- ============================================================================
-- DOCENTIA — Migración 0004: fundamentos del catálogo de oportunidades
-- ============================================================================
-- Prepara la estructura de dominio del módulo de empleo (Incremento 2).
-- No incluye datos: el catálogo se cargará únicamente con información real,
-- proveniente de fuentes oficiales o publicaciones verificables.
--
-- Privacidad y confianza:
--  * Las oportunidades publicadas son de lectura pública.
--  * La escritura queda reservada al rol service_role (panel administrativo).
--  * Cada registro conserva su fuente original y su estado de verificación.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Fuentes de información
-- ---------------------------------------------------------------------------
create table if not exists public.opportunity_sources (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  url text not null,
  source_type text not null,
  jurisdiction text not null default 'Tucumán',
  department text,
  consultation_method text,
  review_frequency text,
  is_active boolean not null default true,
  last_checked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint opportunity_sources_name_length check (char_length(name) between 2 and 140),
  constraint opportunity_sources_slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  constraint opportunity_sources_url_format check (url ~* '^https?://'),
  constraint opportunity_sources_type_valid check (
    source_type in ('oficial', 'institucion_privada', 'particular', 'comunidad')
  )
);

comment on table public.opportunity_sources is
  'Fuentes de información del catálogo (organismos oficiales, instituciones, comunidad).';

create index if not exists opportunity_sources_active_idx
  on public.opportunity_sources (is_active, source_type);

drop trigger if exists opportunity_sources_set_updated_at on public.opportunity_sources;
create trigger opportunity_sources_set_updated_at
  before update on public.opportunity_sources
  for each row
  execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Oportunidades
-- ---------------------------------------------------------------------------
create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  opportunity_type text not null,
  institution_name text,
  education_level text,
  specialty text,
  province text not null default 'Tucumán',
  department text,
  locality text,
  published_at date not null,
  closes_at date,
  source_id uuid references public.opportunity_sources (id) on delete set null,
  source_type text not null,
  source_name text not null,
  source_url text not null,
  status text not null default 'pendiente_revision',
  is_verified boolean not null default false,
  last_verified_at timestamptz,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  search_vector tsvector generated always as (
    to_tsvector(
      'spanish',
      coalesce(title, '') || ' ' || coalesce(description, '') || ' ' || coalesce(institution_name, '')
    )
  ) stored,
  constraint opportunities_title_length check (char_length(title) between 5 and 140),
  constraint opportunities_description_length check (char_length(description) between 20 and 5000),
  constraint opportunities_type_valid check (
    opportunity_type in (
      'cargo_docente',
      'horas_catedra',
      'suplencia',
      'convocatoria',
      'institucion_privada',
      'clases_particulares',
      'taller_proyecto'
    )
  ),
  constraint opportunities_status_valid check (
    status in ('pendiente_revision', 'publicada', 'actualizada', 'vencida', 'cerrada', 'rechazada')
  ),
  constraint opportunities_source_type_valid check (
    source_type in ('oficial', 'institucion_privada', 'particular', 'comunidad')
  ),
  constraint opportunities_source_url_format check (source_url ~* '^https?://'),
  constraint opportunities_dates_valid check (closes_at is null or closes_at >= published_at),
  constraint opportunities_verified_requires_date check (not is_verified or last_verified_at is not null)
);

comment on table public.opportunities is
  'Catálogo de oportunidades laborales docentes. Solo se publican registros con fuente y verificación registradas.';
comment on column public.opportunities.source_type is
  'Origen de la información. Solo "oficial" puede presentarse como convocatoria oficial.';
comment on column public.opportunities.is_verified is
  'Indica que un administrador verificó la publicación contra su fuente original.';

create index if not exists opportunities_status_published_idx
  on public.opportunities (status, published_at desc);
create index if not exists opportunities_type_idx on public.opportunities (opportunity_type);
create index if not exists opportunities_location_idx
  on public.opportunities (province, department, locality);
create index if not exists opportunities_education_level_idx on public.opportunities (education_level);
create index if not exists opportunities_specialty_idx on public.opportunities (specialty);
create index if not exists opportunities_closes_at_idx on public.opportunities (closes_at);
create index if not exists opportunities_search_idx on public.opportunities using gin (search_vector);

drop trigger if exists opportunities_set_updated_at on public.opportunities;
create trigger opportunities_set_updated_at
  before update on public.opportunities
  for each row
  execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.opportunity_sources enable row level security;
alter table public.opportunities enable row level security;

-- Fuentes: información de referencia pública, escritura administrativa.
drop policy if exists "opportunity_sources_select_active" on public.opportunity_sources;
create policy "opportunity_sources_select_active"
  on public.opportunity_sources
  for select
  to anon, authenticated
  using (is_active);

revoke insert, update, delete on public.opportunity_sources from anon, authenticated;
grant select on public.opportunity_sources to anon, authenticated;
grant all on public.opportunity_sources to service_role;

-- Oportunidades: lectura pública solo de registros publicados/actualizados.
drop policy if exists "opportunities_select_published" on public.opportunities;
create policy "opportunities_select_published"
  on public.opportunities
  for select
  to anon, authenticated
  using (status in ('publicada', 'actualizada'));

revoke insert, update, delete on public.opportunities from anon, authenticated;
grant select on public.opportunities to anon, authenticated;
grant all on public.opportunities to service_role;

-- Nota: el panel administrativo (Incremento 3) escribirá mediante server-side
-- con service_role y validación previa. Nunca desde el navegador.
