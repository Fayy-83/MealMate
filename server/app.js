import express from 'express';
import { getSupabase } from './supabase.js';
import { formatRecipe } from './lib/formatRecipe.js';
import { filterRecipes, readFilters } from './lib/filterRecipes.js';
import { validateRecipe } from './lib/validateRecipe.js';
import { signedInUserId } from './lib/signedInUserId.js';
import { checkCanChange } from './lib/checkCanChange.js';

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

// Works out whether the person asking may change recipe :id (only its author can).
// Gives back the recipe's id if they can, or sends the refusal and gives back null.
async function findRecipeTheyCanChange(req, res) {
  const supabase = getSupabase();
  const userId = await signedInUserId(req.get('authorization'), (token) =>
    supabase.auth.getUser(token)
  );

  const id = Number(req.params.id);
  const { data: recipe } = Number.isInteger(id)
    ? await supabase.from('recipes').select('id, author_id').eq('id', id).maybeSingle()
    : { data: null };

  const problem = checkCanChange(recipe, userId);
  if (problem) {
    res.status(problem.status).json({ error: problem.error });
    return null;
  }
  return recipe.id;
}

// Change a recipe: its details and its whole ingredient list. Only its author can.
app.put('/api/recipes/:id', async (req, res) => {
  const id = await findRecipeTheyCanChange(req, res);
  if (id === null) return;

  // 1. Check the changes, and send back every problem if there are any
  const recipe = req.body ?? {};
  const errors = validateRecipe(recipe);
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }

  const supabase = getSupabase();

  // 2. Save the recipe's details
  const { error } = await supabase
    .from('recipes')
    .update({
      title: recipe.title.trim(),
      description: recipe.description || null,
      instructions: recipe.instructions.trim(),
      servings: Number(recipe.servings),
      cook_time_minutes: recipe.cook_time_minutes ? Number(recipe.cook_time_minutes) : null,
      image_url: recipe.image_url ? String(recipe.image_url).trim() : null,
    })
    .eq('id', id);
  if (error) {
    return res.status(500).json({ error: error.message });
  }

  // 3. Swap its old ingredients for the new list
  const { error: removeError } = await supabase.from('recipe_ingredients').delete().eq('recipe_id', id);
  if (removeError) {
    return res.status(500).json({ error: removeError.message });
  }
  const rows = recipe.ingredients.map((item) => ({
    recipe_id: id,
    ingredient_id: Number(item.ingredient_id),
    quantity_g: Number(item.quantity_g),
  }));
  const { error: ingredientsError } = await supabase.from('recipe_ingredients').insert(rows);
  if (ingredientsError) {
    // Code 23503 means an ingredient id that doesn't exist in the ingredients table
    if (ingredientsError.code === '23503') {
      return res.status(400).json({ errors: ['One of the ingredients does not exist'] });
    }
    return res.status(500).json({ error: ingredientsError.message });
  }

  // 4. Send back the changed recipe, with its price and macros worked out again
  const { data } = await supabase.from('recipes').select(RECIPE_FIELDS).eq('id', id).single();
  res.json(formatRecipe(data));
});

// Delete a recipe. Only its author can. Its ingredients, and anyone's saves and
// planned meals of it, go with it (the database tables are set up to do that).
app.delete('/api/recipes/:id', async (req, res) => {
  const id = await findRecipeTheyCanChange(req, res);
  if (id === null) return;

  const { error } = await getSupabase().from('recipes').delete().eq('id', id);
  if (error) {
    return res.status(500).json({ error: error.message });
  }
  res.status(204).end();
});

// Send any unexpected error back as JSON instead of an HTML error page
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message });
});

export default app;
