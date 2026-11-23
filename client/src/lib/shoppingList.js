// Turns the chosen meals into one shopping list.
// If the same ingredient (same id) is in more than one meal,
// its grams are added together so it only shows once.
export function buildShoppingList(meals) {
  // One entry per ingredient id, e.g. 7 → { id: 7, name: 'Onion', quantity_g: 300 }
  const byId = new Map();

  for (const meal of meals) {
    for (const ingredient of meal.ingredients) {
      const existing = byId.get(ingredient.id);

      if (existing) {
        // Already on the list: add this meal's grams to it
        existing.quantity_g += ingredient.quantity_g;
      } else {
        // First time we've seen it: add a new line (a copy, so the recipe isn't changed)
        byId.set(ingredient.id, {
          id: ingredient.id,
          name: ingredient.name,
          quantity_g: ingredient.quantity_g,
        });
      }
    }
  }

    // A to Z by name, so the list is easy to read in the shop
  return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name));
}