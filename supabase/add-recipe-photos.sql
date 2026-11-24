-- =====================================================================
-- Adds photos to recipes.
-- Run once in Supabase: SQL Editor > New query > paste this file > Run
-- Safe to run on a new database too (after schema.sql and seed.sql).
-- =====================================================================

-- 1. A column for each recipe's photo link (schema.sql already has it for new databases)
alter table public.recipes add column if not exists image_url text;

-- 2. Photos for the sample recipes, from Unsplash, free to use under the Unsplash License:
--    Chicken stir-fry: tommao wang · Pasta: Orkun Orcan · Oats: Yente Van Eynde · Fried rice: Joshua Ryder
update public.recipes
set image_url = 'https://images.unsplash.com/photo-1767974877206-a594e0b1008e?w=1200&q=80&auto=format&fit=crop'
where title = 'Chicken stir-fry with rice';

update public.recipes
set image_url = 'https://images.unsplash.com/photo-1676300184847-4ee4030409c0?w=1200&q=80&auto=format&fit=crop'
where title = 'Tomato and garlic pasta';

update public.recipes
set image_url = 'https://images.unsplash.com/photo-1598259298632-e785684cfa90?w=1200&q=80&auto=format&fit=crop'
where title = 'Overnight oats with banana';

update public.recipes
set image_url = 'https://images.unsplash.com/photo-1600326145359-3a44909d1a39?w=1200&q=80&auto=format&fit=crop'
where title = 'Veggie egg fried rice';
