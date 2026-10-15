import { describe, it, expect } from 'vitest';
import { calculateRecipeTotals } from '../lib/recipeTotals.js';

// Two ingredients from our sample data, with easy numbers to check by hand.
// Prices and nutrition are per 100 g, like in the database.
const chicken = {
  quantity_g: 300,
  price_per_100g: 1.1,
  calories_per_100g: 120,
  protein_per_100g: 22.5,
  carbs_per_100g: 0,
  fat_per_100g: 2.6,
};

const rice = {
  quantity_g: 150,
  price_per_100g: 0.2,
  calories_per_100g: 360,
  protein_per_100g: 7,
  carbs_per_100g: 79,
  fat_per_100g: 0.6,
};

describe('calculateRecipeTotals', () => {
  it('adds up the price of every ingredient', () => {
    // 300 g chicken = 3 x 1.10 = 3.30, 150 g rice = 1.5 x 0.20 = 0.30
    const totals = calculateRecipeTotals([chicken, rice], 2);

    expect(totals.totalPrice).toBe(3.6);
  });

  it('works out the price per serving', () => {
    const totals = calculateRecipeTotals([chicken, rice], 2);

    expect(totals.pricePerServing).toBe(1.8);
  });

  it('works out the macros per serving', () => {
    // Calories: 360 + 540 = 900, so 450 each for 2 servings
    // Protein: 67.5 + 10.5 = 78, so 39 each
    // Carbs: 0 + 118.5 = 118.5, so 59.3 each (rounded to 1 decimal place)
    // Fat: 7.8 + 0.9 = 8.7, so 4.4 each (rounded to 1 decimal place)
    const totals = calculateRecipeTotals([chicken, rice], 2);

    expect(totals.perServing).toEqual({
      calories: 450,
      protein: 39,
      carbs: 59.3,
      fat: 4.4,
    });
  });

  it('returns zeros for a recipe with no ingredients', () => {
    const totals = calculateRecipeTotals([], 1);

    expect(totals.totalPrice).toBe(0);
    expect(totals.perServing).toEqual({ calories: 0, protein: 0, carbs: 0, fat: 0 });
  });

  it('refuses a recipe with zero servings', () => {
    expect(() => calculateRecipeTotals([chicken], 0)).toThrow('Servings must be at least 1');
  });
});