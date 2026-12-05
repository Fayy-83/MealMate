import { supabase } from './supabase.js';

// The weekly meal plan, using the planned_meals table in Supabase
// (see supabase/add-meal-planner.sql). Each row is one meal: a recipe on a day.
// The table's security rules only let people see and change their OWN plan.

const LOAD_ERROR = "Your meal plan couldn't be loaded. Refresh the page to try again.";
const SAVE_ERROR = "That didn't save. Check your connection and try again.";

// This person's planned meals, in the order they were added
export async function getPlannedMeals(userId) {
  try {
    const { data, error } = await supabase
      .from('planned_meals')
      .select('id, day, recipe_id')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });

    if (error) return { meals: [], error: LOAD_ERROR };
    return { meals: data, error: null };
  } catch {
    return { meals: [], error: LOAD_ERROR };
  }
}

// Adds a recipe to a day ('mon', 'tue', ...) and gives back the new meal
export async function addPlannedMeal(userId, day, recipeId) {
  try {
    const { data, error } = await supabase
      .from('planned_meals')
      .insert({ user_id: userId, day, recipe_id: recipeId })
      .select('id, day, recipe_id')
      .single();

    if (error) return { meal: null, error: SAVE_ERROR };
    return { meal: data, error: null };
  } catch {
    return { meal: null, error: SAVE_ERROR };
  }
}

export async function removePlannedMeal(mealId) {
  try {
    const { error } = await supabase.from('planned_meals').delete().eq('id', mealId);

    if (error) return { error: SAVE_ERROR };
    return { error: null };
  } catch {
    return { error: SAVE_ERROR };
  }
}
