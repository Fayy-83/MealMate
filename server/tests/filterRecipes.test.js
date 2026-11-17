import { describe, it, expect } from 'vitest';
import { filterRecipes, readFilters } from '../lib/filterRecipes.js';

// Made-up recipes for testing, with only the fields the filters look at
const recipes = [
  {
    title: 'Chicken stir-fry with rice',
    ingredients: [{ id: 1, name: 'Chicken breast' }, { id: 2, name: 'White rice (dry)' }],
    pricePerServing: 2.34,
    perServing: { calories: 586, protein: 43.9 },
    cook_time_minutes: 25,
  },
  {
    title: 'Tomato and garlic pasta',
    ingredients: [{ id: 3, name: 'Pasta (dry)' }, { id: 4, name: 'Tinned tomatoes' }],
    pricePerServing: 1.0,
    perServing: { calories: 494, protein: 15.4 },
    cook_time_minutes: 15,
  },
  {
    title: 'Overnight oats with banana',
    ingredients: [{ id: 5, name: 'Porridge oats' }, { id: 6, name: 'Banana' }],
    pricePerServing: 0.94,
    perServing: { calories: 368, protein: 22.6 },
    cook_time_minutes: null,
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

  it('keeps recipes that take no longer than the maximum cook time', () => {
    const result = filterRecipes(recipes, { maxCookTime: 20 });

    expect(titles(result)).toEqual(['Tomato and garlic pasta']);
  });

  it('keeps recipes that take exactly the maximum cook time', () => {
    const result = filterRecipes(recipes, { maxCookTime: 25 });

    expect(titles(result)).toEqual(['Chicken stir-fry with rice', 'Tomato and garlic pasta']);
  });

  it('leaves out recipes with no cook time when filtering by cook time', () => {
    const result = filterRecipes(recipes, { maxCookTime: 60 });

    expect(titles(result)).toEqual(['Chicken stir-fry with rice', 'Tomato and garlic pasta']);
  });

  it('combines the cook time with the other filters', () => {
    const result = filterRecipes(recipes, { maxCookTime: 30, maxPrice: 1 });

    expect(titles(result)).toEqual(['Tomato and garlic pasta']);
  });

    it('combines the cook time with the ingredient filter', () => {
    // Chicken (1) is only in the stir-fry, which takes 25 minutes, so nothing is quick enough
    const result = filterRecipes(recipes, { ingredients: [1], maxCookTime: 20 });

    expect(result).toEqual([]);
  });
   it('keeps recipes that contain the chosen ingredient', () => {
    const result = filterRecipes(recipes, { ingredients: [6] });

    expect(titles(result)).toEqual(['Overnight oats with banana']);
  });

  it('keeps only recipes that contain every chosen ingredient', () => {
    const result = filterRecipes(recipes, { ingredients: [1, 2] });

    expect(titles(result)).toEqual(['Chicken stir-fry with rice']);
  });

  it('leaves out recipes that have only some of the chosen ingredients', () => {
    // Chicken (1) is in the stir-fry and pasta (3) is in the pasta dish, but no recipe has both
    const result = filterRecipes(recipes, { ingredients: [1, 3] });

    expect(result).toEqual([]);
  });

  it('works together with the other filters', () => {
    const result = filterRecipes(recipes, { ingredients: [4], lowCalorie: true });

    expect(titles(result)).toEqual(['Tomato and garlic pasta']);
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

  it('turns the maximum cook time into a number of minutes', () => {
    const filters = readFilters({ maxCookTime: '30' });

    expect(filters).toEqual({ maxCookTime: 30 });
  });

    it('ignores a maximum cook time that is not a number', () => {
    const filters = readFilters({ maxCookTime: 'abc' });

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