// Rounds a number to a set number of decimal places.
// Adding Number.EPSILON avoids small floating-point errors, e.g. 4.35 rounding down to 4.3.
function round(value, decimals) {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

// Works out a recipe's total price, price per serving and macros per serving.
// Each ingredient has a quantity in grams, and its price and nutrition per 100 g.
export function calculateRecipeTotals(ingredients, servings) {
  if (!servings || servings < 1) {
    throw new Error('Servings must be at least 1');
  }

  const totals = { price: 0, calories: 0, protein: 0, carbs: 0, fat: 0 };

  for (const item of ingredients) {
    const portion = item.quantity_g / 100; // how many "100 g" units are used
    totals.price += portion * item.price_per_100g;
    totals.calories += portion * item.calories_per_100g;
    totals.protein += portion * item.protein_per_100g;
    totals.carbs += portion * item.carbs_per_100g;
    totals.fat += portion * item.fat_per_100g;
  }

  return {
    totalPrice: round(totals.price, 2),
    pricePerServing: round(totals.price / servings, 2),
    perServing: {
      calories: round(totals.calories / servings, 0),
      protein: round(totals.protein / servings, 1),
      carbs: round(totals.carbs / servings, 1),
      fat: round(totals.fat / servings, 1),
    },
  };
}