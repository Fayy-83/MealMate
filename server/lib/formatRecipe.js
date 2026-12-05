import { calculateRecipeTotals } from './recipeTotals.js';

// Turns a recipe from Supabase (with its ingredients nested inside)
// into what the front end needs, including its price and macros.
export function formatRecipe(row) {
  const ingredients = (row.recipe_ingredients ?? []).map((item) => ({
    id: item.ingredient.id,
    name: item.ingredient.name,
    quantity_g: Number(item.quantity_g),
    price_per_100g: Number(item.ingredient.price_per_100g),
    calories_per_100g: Number(item.ingredient.calories_per_100g),
    protein_per_100g: Number(item.ingredient.protein_per_100g),
    carbs_per_100g: Number(item.ingredient.carbs_per_100g),
    fat_per_100g: Number(item.ingredient.fat_per_100g),
  }));

  const totals = calculateRecipeTotals(ingredients, row.servings);

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    instructions: row.instructions,
    servings: row.servings,
    cook_time_minutes: row.cook_time_minutes,
    image_url: row.image_url ?? null,
    author_id: row.author_id ?? null,
    ingredients: ingredients.map((item) => ({ id: item.id, name: item.name, quantity_g: item.quantity_g })),
    ...totals,
  };
}