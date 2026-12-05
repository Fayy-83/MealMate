import { describe, test, expect } from 'vitest';
import { DAYS, dayTotals, weekSummary, weekShoppingList } from './planTotals.js';

// Recipes with just the details the planner adds up. Each planned meal is one serving.
const stirFry = {
  id: 1,
  servings: 2,
  pricePerServing: 2.34,
  perServing: { calories: 586, protein: 43.9 },
  ingredients: [
    { id: 1, name: 'Chicken breast', quantity_g: 300 },
    { id: 2, name: 'White rice (dry)', quantity_g: 150 },
  ],
};
const oats = {
  id: 3,
  servings: 1,
  pricePerServing: 0.94,
  perServing: { calories: 368, protein: 22.6 },
  ingredients: [
    { id: 12, name: 'Porridge oats', quantity_g: 60 },
    { id: 13, name: 'Banana', quantity_g: 120 },
  ],
};
const chickenSalad = {
  id: 4,
  servings: 1,
  pricePerServing: 1.8,
  perServing: { calories: 320, protein: 38 },
  ingredients: [{ id: 1, name: 'Chicken breast', quantity_g: 120 }],
};

test('has the seven days of the week, Monday first', () => {
  expect(DAYS.map((day) => day.key)).toEqual(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']);
  expect(DAYS[0].label).toBe('Monday');
});

describe('dayTotals', () => {
  test("adds up a day's cost, calories and protein, one serving of each meal", () => {
    expect(dayTotals([oats, stirFry])).toEqual({ cost: 3.28, calories: 954, protein: 66.5 });
  });

  test('is all zeros for a day with nothing planned', () => {
    expect(dayTotals([])).toEqual({ cost: 0, calories: 0, protein: 0 });
  });
});

describe('weekSummary', () => {
  test("adds up the week's cost and meals, and the average calories on planned days", () => {
    const planned = [
      { day: 'mon', recipe: oats },
      { day: 'mon', recipe: stirFry },
      { day: 'wed', recipe: chickenSalad },
    ];

    // Monday 954 kcal, Wednesday 320 kcal: an average of 637 over the 2 planned days
    expect(weekSummary(planned)).toEqual({ meals: 3, cost: 5.08, averageCalories: 637 });
  });

  test('is all zeros when nothing is planned', () => {
    expect(weekSummary([])).toEqual({ meals: 0, cost: 0, averageCalories: 0 });
  });
});

describe('weekShoppingList', () => {
  test('adds up one serving of every meal, combining the same ingredient, A to Z', () => {
    // Stir-fry serves 2, so one serving is 150 g chicken and 75 g rice
    expect(weekShoppingList([stirFry, chickenSalad, oats])).toEqual([
      { id: 13, name: 'Banana', quantity_g: 120 },
      { id: 1, name: 'Chicken breast', quantity_g: 270 },
      { id: 12, name: 'Porridge oats', quantity_g: 60 },
      { id: 2, name: 'White rice (dry)', quantity_g: 75 },
    ]);
  });
});
