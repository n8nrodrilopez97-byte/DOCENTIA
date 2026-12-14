-- ============================================================================
-- DOCENTIA — Migración 0002: títulos docentes
-- ============================================================================
-- Base del legajo digital. Cada título pertenece a un perfil y solo es
-- visible para su titular.
-- ============================================================================

create table if not exists public.teacher_titles (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  institution text not null,
  education_level text,
  year_obtained smallint,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint teacher_titles_name_length check (char_length(name) between 2 and 140),
  constraint teacher_titles_institution_length check (char_length(institution) between 2 and 140),
  constraint teacher_titles_year_range check (
    year_obtained is null or (year_obtained between 1950 and 2100)
  )
);

comment on table public.teacher_titles is
  'Títulos y certificaciones docentes declarados por el usuario (legajo digital).';

create index if not exists teacher_titles_profile_id_idx on public.teacher_titles (profile_id);

drop trigger if exists teacher_titles_set_updated_at on public.teacher_titles;
create trigger teacher_titles_set_updated_at
  before update on public.teacher_titles
  for each row
  execute function public.set_updated_at();

alter table public.teacher_titles enable row level security;

drop policy if exists "teacher_titles_select_own" on public.teacher_titles;
create policy "teacher_titles_select_own"
  on public.teacher_titles
  for select
  to authenticated
  using ((select auth.uid()) = profile_id);

drop policy if exists "teacher_titles_insert_own" on public.teacher_titles;
create policy "teacher_titles_insert_own"
  on public.teacher_titles
  for insert
  to authenticated
  with check ((select auth.uid()) = profile_id);

drop policy if exists "teacher_titles_update_own" on public.teacher_titles;
create policy "teacher_titles_update_own"
  on public.teacher_titles
  for update
  to authenticated
  using ((select auth.uid()) = profile_id)
  with check ((select auth.uid()) = profile_id);

drop policy if exists "teacher_titles_delete_own" on public.teacher_titles;
create policy "teacher_titles_delete_own"
  on public.teacher_titles
  for delete
  to authenticated
  using ((select auth.uid()) = profile_id);

revoke all on public.teacher_titles from anon;
grant select, insert, update, delete on public.teacher_titles to authenticated;
grant all on public.teacher_titles to service_role;
