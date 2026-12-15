-- ============================================================================
-- DOCENTIA — Migración 0007: vigencia en guardados y seguimiento
-- ============================================================================
-- Corrige un hueco de la migración 0006: las políticas exigían que la
-- oportunidad estuviera publicada o actualizada, pero no que su fecha de
-- cierre siguiera vigente. Una publicación vencida por fecha —aunque su estado
-- editorial todavía no se hubiera actualizado— podía guardarse o seguirse.
--
-- La 0006 ya fue aplicada, así que no se edita: este archivo nuevo reemplaza
-- las políticas afectadas y agrega una restricción de coherencia de fechas en
-- el seguimiento. La fecha de corte se calcula en hora de Tucumán, igual que
-- en el catálogo público (ADR-018).
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. Guardados: solo oportunidades abiertas y vigentes
-- ---------------------------------------------------------------------------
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
        and (
          o.closes_at is null
          or o.closes_at >= (now() at time zone 'America/Argentina/Tucuman')::date
        )
    )
  );

-- ---------------------------------------------------------------------------
-- 2. Seguimiento: alta y actualización solo sobre oportunidades vigentes
-- ---------------------------------------------------------------------------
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
        and (
          o.closes_at is null
          or o.closes_at >= (now() at time zone 'America/Argentina/Tucuman')::date
        )
    )
  );

drop policy if exists "opportunity_tracking_update_own" on public.opportunity_tracking;
create policy "opportunity_tracking_update_own"
  on public.opportunity_tracking
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1
      from public.opportunities o
      where o.id = opportunity_id
        and o.status in ('publicada', 'actualizada')
        and (
          o.closes_at is null
          or o.closes_at >= (now() at time zone 'America/Argentina/Tucuman')::date
        )
    )
  );

-- Las políticas de borrado no cambian a propósito: un docente siempre puede
-- quitar de su lista una oportunidad que venció.

-- ---------------------------------------------------------------------------
-- 3. Coherencia de fechas del seguimiento
-- ---------------------------------------------------------------------------
-- El próximo paso no puede ser anterior a la fecha de postulación registrada.
do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'opportunity_tracking_dates_valid'
      and conrelid = 'public.opportunity_tracking'::regclass
  ) then
    alter table public.opportunity_tracking
      add constraint opportunity_tracking_dates_valid check (
        applied_at is null or next_step_at is null or next_step_at >= applied_at
      );
  end if;
end
$$;
