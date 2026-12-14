-- ============================================================================
-- DOCENTIA — Migración 0003: experiencia docente
-- ============================================================================
-- Trayectoria laboral declarada por el docente. Datos privados por RLS.
-- ============================================================================

create table if not exists public.teacher_experience (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  institution text not null,
  role text not null,
  education_level text,
  start_date date not null,
  end_date date,
  is_current boolean not null default false,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint teacher_experience_institution_length check (char_length(institution) between 2 and 140),
  constraint teacher_experience_role_length check (char_length(role) between 2 and 100),
  constraint teacher_experience_description_length check (description is null or char_length(description) <= 1500),
  constraint teacher_experience_dates_valid check (end_date is null or end_date >= start_date),
  constraint teacher_experience_current_without_end check (not is_current or end_date is null)
);

comment on table public.teacher_experience is
  'Experiencia laboral docente declarada por el usuario (legajo digital).';

create index if not exists teacher_experience_profile_id_idx on public.teacher_experience (profile_id);
create index if not exists teacher_experience_start_date_idx on public.teacher_experience (start_date desc);

drop trigger if exists teacher_experience_set_updated_at on public.teacher_experience;
create trigger teacher_experience_set_updated_at
  before update on public.teacher_experience
  for each row
  execute function public.set_updated_at();

alter table public.teacher_experience enable row level security;

drop policy if exists "teacher_experience_select_own" on public.teacher_experience;
create policy "teacher_experience_select_own"
  on public.teacher_experience
  for select
  to authenticated
  using ((select auth.uid()) = profile_id);

drop policy if exists "teacher_experience_insert_own" on public.teacher_experience;
create policy "teacher_experience_insert_own"
  on public.teacher_experience
  for insert
  to authenticated
  with check ((select auth.uid()) = profile_id);

drop policy if exists "teacher_experience_update_own" on public.teacher_experience;
create policy "teacher_experience_update_own"
  on public.teacher_experience
  for update
  to authenticated
  using ((select auth.uid()) = profile_id)
  with check ((select auth.uid()) = profile_id);

drop policy if exists "teacher_experience_delete_own" on public.teacher_experience;
create policy "teacher_experience_delete_own"
  on public.teacher_experience
  for delete
  to authenticated
  using ((select auth.uid()) = profile_id);

revoke all on public.teacher_experience from anon;
grant select, insert, update, delete on public.teacher_experience to authenticated;
grant all on public.teacher_experience to service_role;
