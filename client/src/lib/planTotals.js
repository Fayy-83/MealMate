import { buildShoppingList } from './shoppingList.js';

// Adding up the weekly meal plan. Each planned meal is ONE serving of its recipe,
// since the planner is for one person.

export const DAYS = [
  { key: 'mon', label: 'Monday' },
  { key: 'tue', label: 'Tuesday' },
  { key: 'wed', label: 'Wednesday' },
  { key: 'thu', label: 'Thursday' },
  { key: 'fri', label: 'Friday' },
  { key: 'sat', label: 'Saturday' },
  { key: 'sun', label: 'Sunday' },
];

// One day's cost, calories and protein, from that day's recipes
export function dayTotals(recipes) {
  let cost = 0;
  let calories = 0;
  let protein = 0;
  for (const recipe of recipes) {
    cost += recipe.pricePerServing;
    calories += recipe.perServing.calories;
    protein += recipe.perServing.protein;
  }
  return {
    cost: Math.round(cost * 100) / 100,
    calories: Math.round(calories),
    protein: Math.round(protein * 10) / 10,
  };
}

// The whole week: how many meals, what they cost, and the average calories
// on the days that have something planned. `planned` is a list of { day, recipe }.
export function weekSummary(planned) {
  const caloriesByDay = new Map();
  let cost = 0;
  for (const { day, recipe } of planned) {
    cost += recipe.pricePerServing;
    caloriesByDay.set(day, (caloriesByDay.get(day) ?? 0) + recipe.perServing.calories);
  }

  let totalCalories = 0;
  for (const calories of caloriesByDay.values()) totalCalories += calories;
  const plannedDays = caloriesByDay.size;

  return {
    meals: planned.length,
    cost: Math.round(cost * 100) / 100,
    averageCalories: plannedDays === 0 ? 0 : Math.round(totalCalories / plannedDays),
  };
}

// Everything to buy for the week: one serving of each meal, with the same
// ingredient added together (using Darragh's buildShoppingList), to the nearest gram
export function weekShoppingList(recipes) {
  const oneServingEach = recipes.map((recipe) => ({
    ingredients: recipe.ingredients.map((item) => ({
      ...item,
      quantity_g: item.quantity_g / recipe.servings,
    })),
  }));

  return buildShoppingList(oneServingEach).map((item) => ({
    ...item,
    quantity_g: Math.max(1, Math.round(item.quantity_g)),
  }));
}
