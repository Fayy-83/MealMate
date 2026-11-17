// The limits for the macro filters, per serving.
// If the team agrees different numbers, change them here.
export const HIGH_PROTEIN_GRAMS = 30;
export const LOW_CALORIE_LIMIT = 500;

// Keeps only the recipes that match every filter the user chose.
// Filters that are left out are ignored.
export function filterRecipes(recipes, filters) {
  const search = (filters.search ?? '').trim().toLowerCase();

  return recipes.filter((recipe) => {
    if (search) {
      const inTitle = recipe.title.toLowerCase().includes(search);
      const inIngredients = recipe.ingredients.some((item) =>
        item.name.toLowerCase().includes(search)
      );
      if (!inTitle && !inIngredients) return false;
    }

    if (filters.maxPrice !== undefined && recipe.pricePerServing > filters.maxPrice) return false;
    if (filters.highProtein && recipe.perServing.protein < HIGH_PROTEIN_GRAMS) return false;
    if (filters.lowCalorie && recipe.perServing.calories > LOW_CALORIE_LIMIT) return false;
    // Recipes with no cook time are left out, since we can't tell whether they're quick enough
    if (filters.maxCookTime !== undefined) {
      const time = recipe.cook_time_minutes;
      if (time === null || time === undefined) return false;
      if (time > filters.maxCookTime) return false;
    }

     // The recipe must contain every chosen ingredient, not just one of them
    if (filters.ingredients) {
      const idsInRecipe = recipe.ingredients.map((item) => item.id);
      const hasAll = filters.ingredients.every((id) => idsInRecipe.includes(id));
      if (!hasAll) return false;
    }
    
    return true;
  });
}

// Turns the options in the address, e.g. /api/recipes?search=chicken&maxPrice=3&highProtein=true,
// into filters. Everything in an address arrives as text, so numbers and true/false are converted here.
export function readFilters(query) {
  const filters = {};

  if (query.search) {
    filters.search = String(query.search);
  }

  const maxPrice = Number(query.maxPrice);
  if (query.maxPrice && !Number.isNaN(maxPrice)) {
    filters.maxPrice = maxPrice;
  }
  
  const maxCookTime = Number(query.maxCookTime);
  if (query.maxCookTime && !Number.isNaN(maxCookTime)) {
    filters.maxCookTime = maxCookTime;
  }

  if (query.highProtein === 'true') filters.highProtein = true;
  if (query.lowCalorie === 'true') filters.lowCalorie = true;
  
    // e.g. ingredients=4,9 becomes [4, 9]. Anything that isn't a whole number is skipped.
  if (query.ingredients) {
    const ids = String(query.ingredients)
      .split(',')
      .filter((part) => part.trim() !== '')
      .map(Number)
      .filter((id) => Number.isInteger(id));

    if (ids.length > 0) filters.ingredients = ids;
  }

  return filters;
}