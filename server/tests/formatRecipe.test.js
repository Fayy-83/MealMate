import { describe, it, expect } from 'vitest';
import { formatRecipe } from '../lib/formatRecipe.js';

// A recipe shaped the way Supabase sends it back:
// the recipe's own columns, plus its ingredients nested inside.
const row = {
  id: 1,
  title: 'Chicken and rice',
  description: 'A simple test recipe.',
  instructions: 'Cook the rice. Cook the chicken.',
  servings: 2,
  cook_time_minutes: 25,
  recipe_ingredients: [
    {
      quantity_g: 300,
      ingredient: {
        id: 4,
        name: 'Chicken breast',
        price_per_100g: 1.1,
        calories_per_100g: 120,
        protein_per_100g: 22.5,
        carbs_per_100g: 0,
        fat_per_100g: 2.6,
      },
    },
    {
      quantity_g: 150,
      ingredient: {
        id: 9,
        name: 'White rice (dry)',
        price_per_100g: 0.2,
        calories_per_100g: 360,
        protein_per_100g: 7,
        carbs_per_100g: 79,
        fat_per_100g: 0.6,
      },
    },
  ],
};

describe('formatRecipe', () => {
  it('keeps the recipe details', () => {
    const recipe = formatRecipe(row);

    expect(recipe.id).toBe(1);
    expect(recipe.title).toBe('Chicken and rice');
    expect(recipe.servings).toBe(2);
    expect(recipe.cook_time_minutes).toBe(25);
  });

  it('lists each ingredient with its name and grams', () => {
    const recipe = formatRecipe(row);

    expect(recipe.ingredients).toEqual([
      { id: 4, name: 'Chicken breast', quantity_g: 300 },
      { id: 9, name: 'White rice (dry)', quantity_g: 150 },
    ]);
  });

  it('adds the price and macros', () => {
    const recipe = formatRecipe(row);

    expect(recipe.totalPrice).toBe(3.6);
    expect(recipe.pricePerServing).toBe(1.8);
    expect(recipe.perServing).toEqual({ calories: 450, protein: 39, carbs: 59.3, fat: 4.4 });
  });

  it('handles numbers sent as text', () => {
    // The database can send decimals like "1.10" as text, so they must be converted
    const textRow = {
      ...row,
      recipe_ingredients: [
        {
          quantity_g: '300',
          ingredient: { ...row.recipe_ingredients[0].ingredient, price_per_100g: '1.10' },
        },
      ],
    };

    expect(formatRecipe(textRow).totalPrice).toBe(3.3);
  });

  it('handles a recipe with no ingredients yet', () => {
    const recipe = formatRecipe({ ...row, recipe_ingredients: [] });

    expect(recipe.ingredients).toEqual([]);
    expect(recipe.totalPrice).toBe(0);
  });

  it('includes the photo link, or null when the recipe has none', () => {
    const withPhoto = formatRecipe({ ...row, image_url: 'https://images.example.com/rice.jpg' });

    expect(withPhoto.image_url).toBe('https://images.example.com/rice.jpg');
    expect(formatRecipe(row).image_url).toBeNull();
  });

  it('includes who added the recipe, or null when nobody is linked to it', () => {
    expect(formatRecipe({ ...row, author_id: 'user-1' }).author_id).toBe('user-1');
    expect(formatRecipe(row).author_id).toBeNull();
  });
});
