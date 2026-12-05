// Working out a recipe for a different number of servings, for the recipe page's
// servings buttons. Calories and protein don't change, since they're per serving.

export const MIN_SERVINGS = 1;
export const MAX_SERVINGS = 20;

// An ingredient's amount for a different number of servings, to the nearest gram
export function scaleAmount(quantityG, fromServings, toServings) {
  return Math.round((quantityG * toServings) / fromServings);
}

// The total cost for a different number of servings, to the nearest cent
export function scaleTotal(totalPrice, fromServings, toServings) {
  return Math.round(((totalPrice * toServings) / fromServings) * 100) / 100;
}
