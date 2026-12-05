// The ways the home page can sort recipes, in the order they appear in the "Sort by" menu
export const SORT_OPTIONS = [
  { value: 'match', label: 'Best match' },
  { value: 'cheapest', label: 'Cheapest first' },
  { value: 'protein', label: 'Most protein' },
  { value: 'calories', label: 'Fewest calories' },
  { value: 'quickest', label: 'Quickest' },
];

// Gives back a sorted copy of the recipes (the original list isn't changed).
// "Best match" keeps the order the server sent. Recipes that tie keep their order too.
export function sortRecipes(recipes, sortBy) {
  const sorted = [...recipes];

  if (sortBy === 'cheapest') {
    sorted.sort((a, b) => a.pricePerServing - b.pricePerServing);
  } else if (sortBy === 'protein') {
    sorted.sort((a, b) => b.perServing.protein - a.perServing.protein);
  } else if (sortBy === 'calories') {
    sorted.sort((a, b) => a.perServing.calories - b.perServing.calories);
  } else if (sortBy === 'quickest') {
    // Recipes with no cook time go last
    sorted.sort((a, b) => (a.cook_time_minutes ?? Infinity) - (b.cook_time_minutes ?? Infinity));
  }

  return sorted;
}
