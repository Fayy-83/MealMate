import { supabase } from './supabase.js';

// Saving recipes, using the saved_recipes table in Supabase (see supabase/schema.sql).
// The browser talks to Supabase directly here, as the signed-in person. The table's
// security rules make sure people can only see, add and remove their OWN saved recipes.
// Every function gives back an error message that can be shown on the page, or null.

const LOAD_ERROR = "Your saved recipes couldn't be loaded. Refresh the page to try again.";
const SAVE_ERROR = "That didn't save. Check your connection and try again.";

// The ids of the recipes this person has saved, the most recently saved first
export async function getSavedRecipeIds(userId) {
  try {
    const { data, error } = await supabase
      .from('saved_recipes')
      .select('recipe_id')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) return { ids: [], error: LOAD_ERROR };
    return { ids: data.map((row) => row.recipe_id), error: null };
  } catch {
    return { ids: [], error: LOAD_ERROR };
  }
}

export async function saveRecipe(userId, recipeId) {
  try {
    const { error } = await supabase
      .from('saved_recipes')
      .insert({ user_id: userId, recipe_id: recipeId });

    // 23505 means it's already saved (e.g. saved in another tab), which is fine
    if (error && error.code !== '23505') return { error: SAVE_ERROR };
    return { error: null };
  } catch {
    return { error: SAVE_ERROR };
  }
}

export async function unsaveRecipe(userId, recipeId) {
  try {
    const { error } = await supabase
      .from('saved_recipes')
      .delete()
      .eq('user_id', userId)
      .eq('recipe_id', recipeId);

    if (error) return { error: SAVE_ERROR };
    return { error: null };
  } catch {
    return { error: SAVE_ERROR };
  }
}
