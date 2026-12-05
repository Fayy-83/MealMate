// Decides whether someone may edit or delete a recipe: only the person who added it can.
// Recipes with no author (like the sample recipes) can't be changed through the site.
// Gives back null if they can, or the status code and message to send back if not.
export function checkCanChange(recipe, userId) {
  if (!recipe) return { status: 404, error: 'Recipe not found' };
  if (!userId) return { status: 401, error: 'Sign in to change this recipe.' };
  if (recipe.author_id !== userId) {
    return { status: 403, error: 'You can only change recipes you added.' };
  }
  return null;
}
