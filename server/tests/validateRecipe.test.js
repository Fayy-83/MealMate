import { describe, it, expect } from 'vitest';
import { validateRecipe } from '../lib/validateRecipe.js';

// A complete, valid recipe, as the "create recipe" form would send it
const validRecipe = {
  title: 'Banana porridge',
  description: 'A quick breakfast.',
  instructions: 'Cook the oats, then slice the banana on top.',
  servings: 1,
  cook_time_minutes: 10,
  ingredients: [
    { ingredient_id: 12, quantity_g: 50 },
    { ingredient_id: 13, quantity_g: 100 },
  ],
};

describe('validateRecipe', () => {
  it('accepts a complete recipe', () => {
    expect(validateRecipe(validRecipe)).toEqual([]);
  });

  it('needs a title', () => {
    const errors = validateRecipe({ ...validRecipe, title: '   ' });

    expect(errors).toContain('Title is required');
  });

  it('needs instructions', () => {
    const errors = validateRecipe({ ...validRecipe, instructions: '' });

    expect(errors).toContain('Instructions are required');
  });

  it('needs at least 1 serving, as a whole number', () => {
    expect(validateRecipe({ ...validRecipe, servings: 0 })).toContain('Servings must be a whole number of at least 1');
    expect(validateRecipe({ ...validRecipe, servings: 1.5 })).toContain('Servings must be a whole number of at least 1');
  });

  it('allows cooking time to be left out, but not to be negative', () => {
    const { cook_time_minutes, ...noCookTime } = validRecipe;

    expect(validateRecipe(noCookTime)).toEqual([]);
    expect(validateRecipe({ ...validRecipe, cook_time_minutes: -5 })).toContain(
      'Cooking time must be a whole number of minutes above 0'
    );
  });

  it('needs at least one ingredient', () => {
    const errors = validateRecipe({ ...validRecipe, ingredients: [] });

    expect(errors).toContain('Add at least one ingredient');
  });

  it('needs an amount above 0 for every ingredient', () => {
    const errors = validateRecipe({
      ...validRecipe,
      ingredients: [{ ingredient_id: 12, quantity_g: 0 }],
    });

    expect(errors).toContain('Every ingredient needs an amount in grams above 0');
  });

  it('only allows each ingredient once', () => {
    const errors = validateRecipe({
      ...validRecipe,
      ingredients: [
        { ingredient_id: 12, quantity_g: 50 },
        { ingredient_id: 12, quantity_g: 30 },
      ],
    });

    expect(errors).toContain('Each ingredient can only be added once');
  });

  it('lists every problem at once when nothing is filled in', () => {
    const errors = validateRecipe({});

    expect(errors).toHaveLength(4);
  });

  it('allows the photo link to be left out, but it must be an https web address', () => {
    expect(validateRecipe({ ...validRecipe, image_url: '' })).toEqual([]);
    expect(
      validateRecipe({ ...validRecipe, image_url: 'https://images.example.com/porridge.jpg' })
    ).toEqual([]);

    expect(validateRecipe({ ...validRecipe, image_url: 'my photo' })).toEqual([
      'Photo link must be a web address starting with https://',
    ]);
    // Links that run code instead of showing a picture are turned away too
    expect(validateRecipe({ ...validRecipe, image_url: 'javascript:alert(1)' })).toEqual([
      'Photo link must be a web address starting with https://',
    ]);
  });
});
