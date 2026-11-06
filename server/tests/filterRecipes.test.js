import { describe, it, expect } from 'vitest';
import { filterRecipes, readFilters } from '../lib/filterRecipes.js';

// Made-up recipes for testing, with only the fields the filters look at
const recipes = [
  {
    title: 'Chicken stir-fry with rice',
    ingredients: [{ name: 'Chicken breast' }, { name: 'White rice (dry)' }],
    pricePerServing: 2.34,
    perServing: { calories: 586, protein: 43.9 },
  },
  {
    title: 'Tomato and garlic pasta',
    ingredients: [{ name: 'Pasta (dry)' }, { name: 'Tinned tomatoes' }],
    pricePerServing: 1.0,
    perServing: { calories: 494, protein: 15.4 },
  },
  {
    title: 'Overnight oats with banana',
    ingredients: [{ name: 'Porridge oats' }, { name: 'Banana' }],
    pricePerServing: 0.94,
    perServing: { calories: 368, protein: 22.6 },
  },
];

// Helper so the tests can compare titles instead of whole recipes
const titles = (list) => list.map((recipe) => recipe.title);

describe('filterRecipes', () => {
  it('returns every recipe when no filters are chosen', () => {
    expect(filterRecipes(recipes, {})).toHaveLength(3);
  });

  it('finds recipes by title, ignoring capital letters and extra spaces', () => {
    const result = filterRecipes(recipes, { search: '  PASTA ' });

    expect(titles(result)).toEqual(['Tomato and garlic pasta']);
  });

  it('finds recipes by ingredient', () => {
    const result = filterRecipes(recipes, { search: 'banana' });

    expect(titles(result)).toEqual(['Overnight oats with banana']);
  });

  it('keeps recipes at or under the maximum price per serving', () => {
    const result = filterRecipes(recipes, { maxPrice: 1 });

    expect(titles(result)).toEqual(['Tomato and garlic pasta', 'Overnight oats with banana']);
  });

  it('keeps high-protein recipes (30 g or more per serving)', () => {
    const result = filterRecipes(recipes, { highProtein: true });

    expect(titles(result)).toEqual(['Chicken stir-fry with rice']);
  });

  it('keeps low-calorie recipes (500 calories or fewer per serving)', () => {
    const result = filterRecipes(recipes, { lowCalorie: true });

    expect(titles(result)).toEqual(['Tomato and garlic pasta', 'Overnight oats with banana']);
  });

  it('combines filters so recipes must match all of them', () => {
    const result = filterRecipes(recipes, { lowCalorie: true, maxPrice: 0.95 });

    expect(titles(result)).toEqual(['Overnight oats with banana']);
  });
});

describe('readFilters', () => {
  it('turns the options in the address into filters', () => {
    const filters = readFilters({ search: 'chicken', maxPrice: '3', highProtein: 'true' });

    expect(filters).toEqual({ search: 'chicken', maxPrice: 3, highProtein: true });
  });

  it('ignores options that are missing or not valid', () => {
    const filters = readFilters({ maxPrice: 'abc', highProtein: 'false' });

    expect(filters).toEqual({});
  });

  it('turns a comma-separated list of ingredient ids into numbers', () => {
    const filters = readFilters({ ingredients: '4,9' });

    expect(filters).toEqual({ ingredients: [4, 9] });
  });

  it('skips ingredient ids that are not numbers', () => {
    const filters = readFilters({ ingredients: '4,abc,,9' });

    expect(filters).toEqual({ ingredients: [4, 9] });
  });

  it('leaves out the ingredient filter when no ids are valid', () => {
    const filters = readFilters({ ingredients: 'abc' });

    expect(filters).toEqual({});
  });
});