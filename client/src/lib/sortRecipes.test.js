import { describe, test, expect } from 'vitest';
import { sortRecipes, SORT_OPTIONS } from './sortRecipes.js';

// Three recipes with just the details sorting looks at
const stirFry = { id: 1, pricePerServing: 2.34, cook_time_minutes: 25, perServing: { calories: 586, protein: 43.9 } };
const pasta = { id: 2, pricePerServing: 0.76, cook_time_minutes: 20, perServing: { calories: 494, protein: 15.4 } };
const oats = { id: 3, pricePerServing: 0.94, cook_time_minutes: null, perServing: { calories: 368, protein: 22.6 } };
const recipes = [stirFry, pasta, oats];

function ids(list) {
  return list.map((recipe) => recipe.id);
}

describe('sortRecipes', () => {
  test('keeps the order the server sent for "Best match"', () => {
    expect(ids(sortRecipes(recipes, 'match'))).toEqual([1, 2, 3]);
  });

  test('puts the cheapest per serving first', () => {
    expect(ids(sortRecipes(recipes, 'cheapest'))).toEqual([2, 3, 1]);
  });

  test('puts the most protein per serving first', () => {
    expect(ids(sortRecipes(recipes, 'protein'))).toEqual([1, 3, 2]);
  });

  test('puts the fewest calories per serving first', () => {
    expect(ids(sortRecipes(recipes, 'calories'))).toEqual([3, 2, 1]);
  });

  test('puts the quickest first, and recipes with no cook time last', () => {
    expect(ids(sortRecipes(recipes, 'quickest'))).toEqual([2, 1, 3]);
  });

  test('does not change the list it was given', () => {
    sortRecipes(recipes, 'cheapest');

    expect(ids(recipes)).toEqual([1, 2, 3]);
  });

  test('offers each way of sorting with a name for the menu', () => {
    expect(SORT_OPTIONS.map((option) => option.label)).toEqual([
      'Best match',
      'Cheapest first',
      'Most protein',
      'Fewest calories',
      'Quickest',
    ]);
  });
});
