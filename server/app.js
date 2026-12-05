import express from 'express';
import { getSupabase } from './supabase.js';
import { formatRecipe } from './lib/formatRecipe.js';
import { filterRecipes, readFilters } from './lib/filterRecipes.js';
import { validateRecipe } from './lib/validateRecipe.js';
import { signedInUserId } from './lib/signedInUserId.js';

const app = express();
app.use(express.json());

// The columns to fetch for a recipe, including its ingredients and their
// price and nutrition, so formatRecipe can work out the price and macros
const RECIPE_FIELDS = `
  id, title, description, instructions, servings, cook_time_minutes, image_url, author_id,
  recipe_ingredients (
    quantity_g,
    ingredient:ingredients ( id, name, price_per_100g, calories_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g )
  )
`;

// Health check: confirms the server is running
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// List recipes, each with its price and macros.
// Optional filters in the address, e.g. /api/recipes?search=chicken&maxPrice=3&highProtein=true
app.get('/api/recipes', async (req, res) => {
  const { data, error } = await getSupabase().from('recipes').select(RECIPE_FIELDS).order('id');

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  const recipes = data.map(formatRecipe);
  res.json(filterRecipes(recipes, readFilters(req.query)));
});

// One recipe by its id, e.g. /api/recipes/1
app.get('/api/recipes/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(404).json({ error: 'Recipe not found' });
  }

  const { data, error } = await getSupabase()
    .from('recipes')
    .select(RECIPE_FIELDS)
    .eq('id', id)
    .maybeSingle();

  if (error) {
    return res.status(500).json({ error: error.message });
  }
  if (!data) {
    return res.status(404).json({ error: 'Recipe not found' });
  }
  res.json(formatRecipe(data));
});

// List all ingredients, for the "create recipe" form to pick from
app.get('/api/ingredients', async (req, res) => {
  const { data, error } = await getSupabase().from('ingredients').select('id, name').order('name');

  if (error) {
    return res.status(500).json({ error: error.message });
  }
  res.json(data);
});

// Create a new recipe from the "create recipe" form
app.post('/api/recipes', async (req, res) => {
  const recipe = req.body ?? {};

  // 1. Check the recipe first, and send back every problem if there are any
  const errors = validateRecipe(recipe);
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  const supabase = getSupabase();

  // 2. If someone is signed in, the site sends their sign-in token, so the recipe
  //    can be linked to them and shown on their profile
  const authorId = await signedInUserId(req.get('authorization'), (token) =>
    supabase.auth.getUser(token)
  );

  // 3. Save the recipe itself
  const { data: saved, error } = await supabase
    .from('recipes')
    .insert({
      title: recipe.title.trim(),
      description: recipe.description || null,
      instructions: recipe.instructions.trim(),
      servings: Number(recipe.servings),
      cook_time_minutes: recipe.cook_time_minutes ? Number(recipe.cook_time_minutes) : null,
      image_url: recipe.image_url ? String(recipe.image_url).trim() : null,
      author_id: authorId,
    })
    .select('id')
    .single();

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  // 4. Save its ingredients, linked to the new recipe
  const rows = recipe.ingredients.map((item) => ({
    recipe_id: saved.id,
    ingredient_id: Number(item.ingredient_id),
    quantity_g: Number(item.quantity_g),
  }));
  const { error: ingredientsError } = await supabase.from('recipe_ingredients').insert(rows);

  if (ingredientsError) {
    // Remove the half-saved recipe so we don't leave one with no ingredients
    await supabase.from('recipes').delete().eq('id', saved.id);

    // Code 23503 means an ingredient id that doesn't exist in the ingredients table
    if (ingredientsError.code === '23503') {
      return res.status(400).json({ errors: ['One of the ingredients does not exist'] });
    }
    return res.status(500).json({ error: ingredientsError.message });
  }

  // 4. Send back the new recipe, with its price and macros worked out
  const { data } = await supabase.from('recipes').select(RECIPE_FIELDS).eq('id', saved.id).single();
  res.status(201).json(formatRecipe(data));
});

// Send any unexpected error back as JSON instead of an HTML error page
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message });
});

export default app;