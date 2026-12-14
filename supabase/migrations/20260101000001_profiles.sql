-- ============================================================================
-- DOCENTIA — Migración 0001: perfiles docentes
-- ============================================================================
-- Crea la tabla de perfiles profesionales vinculada 1:1 con auth.users.
-- Política de privacidad: cada docente solo puede leer y modificar su propio
-- perfil. Ningún dato personal es público.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Función reutilizable para mantener updated_at
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

comment on function public.set_updated_at() is
  'Actualiza automáticamente la columna updated_at en cada UPDATE.';

-- ---------------------------------------------------------------------------
-- Tabla profiles
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  first_name text not null default '',
  last_name text not null default '',
  email text not null,
  phone text,
  province text not null default 'Tucumán',
  department text not null default '',
  locality text not null default '',
  education_level text not null default '',
  specialty text not null default '',
  professional_status text not null default '',
  bio text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_first_name_length check (char_length(first_name) <= 60),
  constraint profiles_last_name_length check (char_length(last_name) <= 60),
  constraint profiles_email_length check (char_length(email) <= 254),
  constraint profiles_email_format check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  constraint profiles_phone_length check (phone is null or char_length(phone) <= 30),
  constraint profiles_locality_length check (char_length(locality) <= 80),
  constraint profiles_specialty_length check (char_length(specialty) <= 80),
  constraint profiles_bio_length check (bio is null or char_length(bio) <= 1200)
);

comment on table public.profiles is
  'Perfil profesional del docente. Datos personales privados, protegidos por RLS.';
comment on column public.profiles.email is
  'Copia del correo de auth.users, mantenida por la aplicación. No es editable desde el perfil.';

create index if not exists profiles_department_idx on public.profiles (department);
create index if not exists profiles_education_level_idx on public.profiles (education_level);
create index if not exists profiles_province_idx on public.profiles (province);

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row
  execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Alta automática del perfil al registrarse
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, first_name, last_name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'first_name', ''),
    coalesce(new.raw_user_meta_data ->> 'last_name', '')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

comment on function public.handle_new_user() is
  'Crea el perfil inicial (incompleto) cuando se registra un usuario en Supabase Auth.';

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles
  for insert
  to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Sin política de DELETE: la eliminación se produce en cascada cuando se
-- elimina el usuario en auth.users (derecho de supresión, Ley 25.326).

-- El rol anónimo no debe acceder a perfiles docentes.
revoke all on public.profiles from anon;
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
