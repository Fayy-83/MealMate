// Checks a new recipe from the "create recipe" form before it's saved.
// Returns a list of problems, which is empty if the recipe is fine.
// Numbers are allowed to arrive as text (e.g. "2"), since forms often send them that way.
export function validateRecipe(recipe) {
  const errors = [];

  if (!recipe.title || !String(recipe.title).trim()) {
    errors.push('Title is required');
  }

  if (!recipe.instructions || !String(recipe.instructions).trim()) {
    errors.push('Instructions are required');
  }

  const servings = Number(recipe.servings);
  if (!Number.isInteger(servings) || servings < 1) {
    errors.push('Servings must be a whole number of at least 1');
  }

  // Cooking time is optional, but if it's given it must make sense
  if (recipe.cook_time_minutes !== undefined && recipe.cook_time_minutes !== null && recipe.cook_time_minutes !== '') {
    const minutes = Number(recipe.cook_time_minutes);
    if (!Number.isInteger(minutes) || minutes < 1) {
      errors.push('Cooking time must be a whole number of minutes above 0');
    }
  }

  const ingredients = Array.isArray(recipe.ingredients) ? recipe.ingredients : [];

  if (ingredients.length === 0) {
    errors.push('Add at least one ingredient');
  } else {
    const allHaveAmounts = ingredients.every(
      (item) => Number.isInteger(Number(item.ingredient_id)) && Number(item.quantity_g) > 0
    );
    if (!allHaveAmounts) {
      errors.push('Every ingredient needs an amount in grams above 0');
    }

    const ids = ingredients.map((item) => Number(item.ingredient_id));
    if (new Set(ids).size !== ids.length) {
      errors.push('Each ingredient can only be added once');
    }
  }

  return errors;
}