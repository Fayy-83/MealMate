-- =====================================================================
-- Group 20: Recipe & Meal Planning App - database schema
-- Run once in Supabase: SQL Editor > New query > paste this file > Run
-- =====================================================================

-- 1. Profiles: one row per signed-up user (created automatically, see below)
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  bio text, -- a line about the person, shown on their profile page
  created_at timestamptz not null default now()
);

-- 2. Ingredients: price and nutrition are stored per 100 g (or 100 ml),
--    so the app can work out any recipe's price and macros from its quantities
create table public.ingredients (
  id bigint generated always as identity primary key,
  name text not null unique,
  price_per_100g numeric(8, 2) not null check (price_per_100g >= 0),
  calories_per_100g numeric(7, 1) not null check (calories_per_100g >= 0),
  protein_per_100g numeric(6, 1) not null check (protein_per_100g >= 0),
  carbs_per_100g numeric(6, 1) not null check (carbs_per_100g >= 0),
  fat_per_100g numeric(6, 1) not null check (fat_per_100g >= 0)
);

-- 3. Recipes
create table public.recipes (
  id bigint generated always as identity primary key,
  title text not null,
  description text,
  instructions text not null,
  servings integer not null default 1 check (servings > 0),
  cook_time_minutes integer check (cook_time_minutes > 0),
  image_url text, -- a link to a photo of the dish (optional)
  author_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

-- 4. Which ingredients are in each recipe, and how much (in grams)
create table public.recipe_ingredients (
  recipe_id bigint not null references public.recipes (id) on delete cascade,
  ingredient_id bigint not null references public.ingredients (id),
  quantity_g numeric(7, 1) not null check (quantity_g > 0),
  primary key (recipe_id, ingredient_id)
);

-- 5. Tags such as high-protein or vegetarian, used by the search filters
create table public.tags (
  id bigint generated always as identity primary key,
  name text not null unique
);

create table public.recipe_tags (
  recipe_id bigint not null references public.recipes (id) on delete cascade,
  tag_id bigint not null references public.tags (id) on delete cascade,
  primary key (recipe_id, tag_id)
);

-- 6. Saved recipes (each user's favourites)
create table public.saved_recipes (
  user_id uuid not null references public.profiles (id) on delete cascade,
  recipe_id bigint not null references public.recipes (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, recipe_id)
);

-- ---------------------------------------------------------------------
-- Create a profile automatically whenever someone signs up
-- ---------------------------------------------------------------------
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ---------------------------------------------------------------------
-- Permissions for the app's two roles:
--   anon          = guests who are not signed in
--   authenticated = signed-in users
-- The server's secret key bypasses these, so only ever use it on the server.
-- ---------------------------------------------------------------------
grant select on public.profiles, public.ingredients, public.recipes,
  public.recipe_ingredients, public.tags, public.recipe_tags
  to anon, authenticated;
grant update on public.profiles to authenticated;
grant insert, update, delete on public.recipes, public.recipe_ingredients,
  public.recipe_tags to authenticated;
grant select, insert, delete on public.saved_recipes to authenticated;

-- ---------------------------------------------------------------------
-- Row Level Security: decides which ROWS each user can see or change
-- ---------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.ingredients enable row level security;
alter table public.recipes enable row level security;
alter table public.recipe_ingredients enable row level security;
alter table public.tags enable row level security;
alter table public.recipe_tags enable row level security;
alter table public.saved_recipes enable row level security;

-- Everyone, including guests, can read profiles, ingredients, recipes and tags
create policy "Anyone can read profiles" on public.profiles
  for select using (true);
create policy "Anyone can read ingredients" on public.ingredients
  for select using (true);
create policy "Anyone can read recipes" on public.recipes
  for select using (true);
create policy "Anyone can read recipe ingredients" on public.recipe_ingredients
  for select using (true);
create policy "Anyone can read tags" on public.tags
  for select using (true);
create policy "Anyone can read recipe tags" on public.recipe_tags
  for select using (true);

-- Users can only edit their own profile
create policy "Users can update their own profile" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Signed-in users can add recipes, and only edit or delete their own
create policy "Signed-in users can add recipes" on public.recipes
  for insert to authenticated
  with check ((select auth.uid()) = author_id);
create policy "Authors can update their recipes" on public.recipes
  for update to authenticated
  using ((select auth.uid()) = author_id)
  with check ((select auth.uid()) = author_id);
create policy "Authors can delete their recipes" on public.recipes
  for delete to authenticated
  using ((select auth.uid()) = author_id);

-- Authors manage the ingredients and tags of their own recipes
create policy "Authors manage their recipe ingredients" on public.recipe_ingredients
  for all to authenticated
  using (exists (select 1 from public.recipes r
                 where r.id = recipe_id and r.author_id = (select auth.uid())))
  with check (exists (select 1 from public.recipes r
                      where r.id = recipe_id and r.author_id = (select auth.uid())));
create policy "Authors manage their recipe tags" on public.recipe_tags
  for all to authenticated
  using (exists (select 1 from public.recipes r
                 where r.id = recipe_id and r.author_id = (select auth.uid())))
  with check (exists (select 1 from public.recipes r
                      where r.id = recipe_id and r.author_id = (select auth.uid())));

-- Users only see and change their own saved recipes
create policy "Users see their saved recipes" on public.saved_recipes
  for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Users can save recipes" on public.saved_recipes
  for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Users can unsave recipes" on public.saved_recipes
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------------
-- 7. Weekly meal planner (also in add-meal-planner.sql)
-- ---------------------------------------------------------------------
create table public.planned_meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  day text not null check (day in ('mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun')),
  recipe_id bigint not null references public.recipes (id) on delete cascade,
  created_at timestamptz not null default now()
);

grant select, insert, delete on public.planned_meals to authenticated;
alter table public.planned_meals enable row level security;

-- Users only see and change their own plan
create policy "Users see their planned meals" on public.planned_meals
  for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Users can plan meals" on public.planned_meals
  for insert to authenticated
  with check ((select auth.uid()) = user_id);
create policy "Users can remove planned meals" on public.planned_meals
  for delete to authenticated
  using ((select auth.uid()) = user_id);
