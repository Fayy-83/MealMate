-- =====================================================================
-- Group 20: sample data for testing
-- Run AFTER schema.sql: SQL Editor > New query > paste this file > Run
-- Prices are rough Irish supermarket estimates and nutrition values are
-- approximate, both per 100 g. Good enough for building and testing.
-- =====================================================================

insert into public.ingredients
  (name, price_per_100g, calories_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g)
values
  ('Chicken breast',         1.10, 120, 22.5,  0.0,   2.6),
  ('White rice (dry)',       0.20, 360,  7.0, 79.0,   0.6),
  ('Pasta (dry)',            0.15, 360, 12.5, 72.0,   1.5),
  ('Onion',                  0.10,  40,  1.1,  9.0,   0.1),
  ('Garlic',                 0.80, 149,  6.4, 33.0,   0.5),
  ('Tinned tomatoes',        0.22,  20,  1.0,  3.5,   0.2),
  ('Broccoli',               0.30,  34,  2.8,  6.6,   0.4),
  ('Eggs',                   0.65, 143, 12.6,  0.7,   9.5),
  ('Olive oil',              1.00, 884,  0.0,  0.0, 100.0),
  ('Soy sauce',              0.50,  53,  8.0,  4.9,   0.6),
  ('Greek yoghurt (0% fat)', 0.40,  59, 10.0,  3.6,   0.4),
  ('Porridge oats',          0.18, 380, 13.0, 66.0,   7.0),
  ('Banana',                 0.25,  89,  1.1, 23.0,   0.3);

insert into public.tags (name)
values ('high-protein'), ('vegetarian'), ('breakfast'), ('dinner'), ('quick'), ('budget');

-- Recipe 1
with r as (
  insert into public.recipes (title, description, instructions, servings, cook_time_minutes)
  values ('Chicken stir-fry with rice',
          'A quick, high-protein dinner.',
          '1. Cook the rice. 2. Fry the onion and garlic in the oil. 3. Add the sliced chicken and cook through. 4. Add the broccoli and soy sauce and stir-fry for 3 minutes. 5. Serve over the rice.',
          2, 25)
  returning id
)
insert into public.recipe_ingredients (recipe_id, ingredient_id, quantity_g)
select r.id, i.id, v.quantity_g
from r
cross join (values ('Chicken breast', 300), ('White rice (dry)', 150), ('Broccoli', 200),
                   ('Onion', 100), ('Garlic', 10), ('Soy sauce', 30), ('Olive oil', 15))
  as v(name, quantity_g)
join public.ingredients i on i.name = v.name;

-- Recipe 2
with r as (
  insert into public.recipes (title, description, instructions, servings, cook_time_minutes)
  values ('Tomato and garlic pasta',
          'A cheap vegetarian classic.',
          '1. Cook the pasta. 2. Fry the onion and garlic in the oil until soft. 3. Add the tinned tomatoes and simmer for 10 minutes. 4. Stir the sauce through the pasta.',
          2, 20)
  returning id
)
insert into public.recipe_ingredients (recipe_id, ingredient_id, quantity_g)
select r.id, i.id, v.quantity_g
from r
cross join (values ('Pasta (dry)', 200), ('Tinned tomatoes', 400), ('Onion', 100),
                   ('Garlic', 10), ('Olive oil', 15))
  as v(name, quantity_g)
join public.ingredients i on i.name = v.name;

-- Recipe 3
with r as (
  insert into public.recipes (title, description, instructions, servings, cook_time_minutes)
  values ('Overnight oats with banana',
          'Make it the night before for a filling breakfast.',
          '1. Mix the oats and yoghurt in a jar. 2. Slice the banana on top. 3. Leave in the fridge overnight.',
          1, 5)
  returning id
)
insert into public.recipe_ingredients (recipe_id, ingredient_id, quantity_g)
select r.id, i.id, v.quantity_g
from r
cross join (values ('Porridge oats', 50), ('Greek yoghurt (0% fat)', 150), ('Banana', 100))
  as v(name, quantity_g)
join public.ingredients i on i.name = v.name;

-- Recipe 4
with r as (
  insert into public.recipes (title, description, instructions, servings, cook_time_minutes)
  values ('Veggie egg fried rice',
          'Uses up leftover rice and veg.',
          '1. Cook the rice and let it cool. 2. Fry the onion and broccoli in the oil. 3. Push to one side, scramble the eggs, then mix everything with the rice. 4. Add the soy sauce and serve.',
          2, 20)
  returning id
)
insert into public.recipe_ingredients (recipe_id, ingredient_id, quantity_g)
select r.id, i.id, v.quantity_g
from r
cross join (values ('White rice (dry)', 150), ('Eggs', 120), ('Broccoli', 150),
                   ('Onion', 100), ('Soy sauce', 30), ('Olive oil', 15))
  as v(name, quantity_g)
join public.ingredients i on i.name = v.name;

-- Tag the recipes
insert into public.recipe_tags (recipe_id, tag_id)
select r.id, t.id
from public.recipes r
join public.tags t on
  (r.title = 'Chicken stir-fry with rice' and t.name in ('high-protein', 'dinner', 'quick'))
  or (r.title = 'Tomato and garlic pasta' and t.name in ('vegetarian', 'dinner', 'quick', 'budget'))
  or (r.title = 'Overnight oats with banana' and t.name in ('vegetarian', 'breakfast', 'quick', 'high-protein'))
  or (r.title = 'Veggie egg fried rice' and t.name in ('vegetarian', 'dinner', 'budget'));

-- ---------------------------------------------------------------------
-- Check it worked: price and macros per serving for every recipe
-- ---------------------------------------------------------------------
select
  r.title,
  round(sum(ri.quantity_g / 100 * i.price_per_100g) / r.servings, 2) as price_per_serving,
  round(sum(ri.quantity_g / 100 * i.calories_per_100g) / r.servings) as calories,
  round(sum(ri.quantity_g / 100 * i.protein_per_100g) / r.servings, 1) as protein_g,
  round(sum(ri.quantity_g / 100 * i.carbs_per_100g) / r.servings, 1) as carbs_g,
  round(sum(ri.quantity_g / 100 * i.fat_per_100g) / r.servings, 1) as fat_g
from public.recipes r
join public.recipe_ingredients ri on ri.recipe_id = r.id
join public.ingredients i on i.id = ri.ingredient_id
group by r.id
order by r.id;
