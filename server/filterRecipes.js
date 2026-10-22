export function filterRecipes(recipes, { search, maxPrice } = {}) {
  return recipes.filter((recipe) => {
    const matchesSearch =
      !search || recipe.title.toLowerCase().includes(search.toLowerCase());
    const matchesPrice =
      maxPrice === undefined || recipe.price_per_serving <= maxPrice;
    return matchesSearch && matchesPrice;
  });
}