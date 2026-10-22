import { describe, it, expect } from 'vitest';
import { filterRecipes } from '../filterRecipes.js';

const recipes = [
  { id: 1, title: 'Chicken stir-fry', price_per_serving: 3.5 },
  { id: 2, title: 'Pasta bake', price_per_serving: 2.0 },
  { id: 3, title: 'Steak and chips', price_per_serving: 8.0 },
  { id: 4, title: 'Chicken curry', price_per_serving: 4.0 },
];

const ids = (list) => list.map((r) => r.id);

describe('filterRecipes', () => {
  it('returns every recipe when no filters are given', () => {
    expect(ids(filterRecipes(recipes, {}))).toEqual([1, 2, 3, 4]);
  });

  it('includes a recipe priced exactly at the max price', () => {
    expect(ids(filterRecipes(recipes, { maxPrice: 3.5 }))).toContain(1);
  });

  it('excludes recipes above the max price', () => {
    expect(ids(filterRecipes(recipes, { maxPrice: 3.5 }))).toEqual([1, 2]);
  });

  it('returns an empty list when nothing is cheap enough', () => {
    expect(filterRecipes(recipes, { maxPrice: 1 })).toEqual([]);
  });

  it('filters by search text, ignoring upper or lower case', () => {
    expect(ids(filterRecipes(recipes, { search: 'CHICKEN' }))).toEqual([1, 4]);
  });

  it('applies the search text and the price together', () => {
    expect(
      ids(filterRecipes(recipes, { search: 'chicken', maxPrice: 3.5 }))
    ).toEqual([1]);
  });
});