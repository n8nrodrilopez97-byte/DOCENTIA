-- ============================================================================
-- DOCENTIA — Migración 0006: guardados y seguimiento personal
-- ============================================================================
-- Cada docente administra exclusivamente sus propios guardados y su
-- seguimiento de postulaciones. Los datos son privados por RLS y las claves
-- foráneas eliminan los registros al borrar la cuenta o la oportunidad.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. Oportunidades guardadas
-- ---------------------------------------------------------------------------
create table if not exists public.saved_opportunities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  opportunity_id uuid not null references public.opportunities (id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint saved_opportunities_unique unique (user_id, opportunity_id)
);

comment on table public.saved_opportunities is
  'Oportunidades guardadas por cada docente. Privadas: solo el titular puede leerlas o modificarlas.';

create index if not exists saved_opportunities_user_created_idx
  on public.saved_opportunities (user_id, created_at desc);
create index if not exists saved_opportunities_opportunity_idx
  on public.saved_opportunities (opportunity_id);

alter table public.saved_opportunities enable row level security;

drop policy if exists "saved_opportunities_select_own" on public.saved_opportunities;
create policy "saved_opportunities_select_own"
  on public.saved_opportunities
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "saved_opportunities_insert_own" on public.saved_opportunities;
create policy "saved_opportunities_insert_own"
  on public.saved_opportunities
  for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1
      from public.opportunities o
      where o.id = opportunity_id
        and o.status in ('publicada', 'actualizada')
    )
  );

drop policy if exists "saved_opportunities_delete_own" on public.saved_opportunities;
create policy "saved_opportunities_delete_own"
  on public.saved_opportunities
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.saved_opportunities from anon, authenticated;
grant select, insert, delete on public.saved_opportunities to authenticated;
grant all on public.saved_opportunities to service_role;

-- ---------------------------------------------------------------------------
-- 2. Seguimiento de postulaciones
-- ---------------------------------------------------------------------------
create table if not exists public.opportunity_tracking (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  opportunity_id uuid not null references public.opportunities (id) on delete cascade,
  status text not null default 'me_interesa',
  note text,
  applied_at date,
  next_step_at date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint opportunity_tracking_unique unique (user_id, opportunity_id),
  constraint opportunity_tracking_status_valid check (
    status in ('me_interesa', 'preparando_documentacion', 'postulacion_realizada', 'en_proceso', 'finalizada')
  ),
  constraint opportunity_tracking_note_length check (note is null or char_length(note) <= 2000)
);

comment on table public.opportunity_tracking is
  'Seguimiento personal de una oportunidad. Es un registro privado del docente: DOCENTIA no envía postulaciones.';

create index if not exists opportunity_tracking_user_idx
  on public.opportunity_tracking (user_id, updated_at desc);
create index if not exists opportunity_tracking_opportunity_idx
  on public.opportunity_tracking (opportunity_id);

drop trigger if exists opportunity_tracking_set_updated_at on public.opportunity_tracking;
create trigger opportunity_tracking_set_updated_at
  before update on public.opportunity_tracking
  for each row
  execute function public.set_updated_at();

alter table public.opportunity_tracking enable row level security;

drop policy if exists "opportunity_tracking_select_own" on public.opportunity_tracking;
create policy "opportunity_tracking_select_own"
  on public.opportunity_tracking
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "opportunity_tracking_insert_own" on public.opportunity_tracking;
create policy "opportunity_tracking_insert_own"
  on public.opportunity_tracking
  for insert
  to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1
      from public.opportunities o
      where o.id = opportunity_id
        and o.status in ('publicada', 'actualizada')
    )
  );

drop policy if exists "opportunity_tracking_update_own" on public.opportunity_tracking;
create policy "opportunity_tracking_update_own"
  on public.opportunity_tracking
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "opportunity_tracking_delete_own" on public.opportunity_tracking;
create policy "opportunity_tracking_delete_own"
  on public.opportunity_tracking
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.opportunity_tracking from anon, authenticated;
grant select, insert, update, delete on public.opportunity_tracking to authenticated;
grant all on public.opportunity_tracking to service_role;
