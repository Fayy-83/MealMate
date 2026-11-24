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

// The estimated cost of the shopping list: every chosen meal's price added up.
// (This gives the same answer as pricing the combined list, because
// 200 g + 100 g of onion costs the same as 300 g of onion.)
export function shoppingListCost(meals) {
  let total = 0;
  for (const meal of meals) {
    total += meal.totalPrice;
  }
  return total;
}