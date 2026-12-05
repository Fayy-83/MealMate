-- =====================================================================
-- Adds the weekly meal planner: a table of each person's planned meals.
-- Run once in Supabase: SQL Editor > New query > paste this file > Run
-- Safe to run again, and on a new database too (after schema.sql).
-- =====================================================================

-- One row per planned meal: a recipe on a day of the week (one serving)
create table if not exists public.planned_meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  day text not null check (day in ('mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun')),
  recipe_id bigint not null references public.recipes (id) on delete cascade,
  created_at timestamptz not null default now()
);

grant select, insert, delete on public.planned_meals to authenticated;

-- People only see and change their own plan
alter table public.planned_meals enable row level security;

drop policy if exists "Users see their planned meals" on public.planned_meals;
create policy "Users see their planned meals" on public.planned_meals
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can plan meals" on public.planned_meals;
create policy "Users can plan meals" on public.planned_meals
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can remove planned meals" on public.planned_meals;
create policy "Users can remove planned meals" on public.planned_meals
  for delete to authenticated
  using ((select auth.uid()) = user_id);
