import express from 'express';
import { getSupabase } from './supabase.js';
import { formatRecipe } from './lib/formatRecipe.js';

const app = express();
app.use(express.json());

// The columns to fetch for a recipe, including its ingredients and their
// price and nutrition, so formatRecipe can work out the price and macros
const RECIPE_FIELDS = `
  id, title, description, instructions, servings, cook_time_minutes,
  recipe_ingredients (
    quantity_g,
    ingredient:ingredients ( name, price_per_100g, calories_per_100g, protein_per_100g, carbs_per_100g, fat_per_100g )
  )
`;

// Health check: confirms the server is running
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// List all recipes, each with its price and macros
app.get('/api/recipes', async (req, res) => {
  const { data, error } = await getSupabase().from('recipes').select(RECIPE_FIELDS).order('id');

  if (error) {
    return res.status(500).json({ error: error.message });
  }
  res.json(data.map(formatRecipe));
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

// Send any unexpected error back as JSON instead of an HTML error page
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message });
});

export default app;