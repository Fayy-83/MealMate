import { describe, it, expect } from 'vitest';
import { buildShoppingList, shoppingListCost } from './shoppingList';

describe('buildShoppingList', () => {
  it('adds together the same ingredient from different meals', () => {
    const meals = [
      { id: 1, title: 'Soup', ingredients: [{ id: 7, name: 'Onion', quantity_g: 200 }] },
      { id: 2, title: 'Curry', ingredients: [{ id: 7, name: 'Onion', quantity_g: 100 }] },
    ];

    expect(buildShoppingList(meals)).toEqual([{ id: 7, name: 'Onion', quantity_g: 300 }]);
  });

    it('keeps different ingredients as separate lines', () => {
    const meals = [
      {
        id: 1,
        title: 'Soup',
        ingredients: [
          { id: 3, name: 'Carrot', quantity_g: 150 },
          { id: 7, name: 'Onion', quantity_g: 200 },
        ],
      },
    ];

    expect(buildShoppingList(meals)).toEqual([
      { id: 3, name: 'Carrot', quantity_g: 150 },
      { id: 7, name: 'Onion', quantity_g: 200 },
    ]);
  });

  it('gives an empty list when no meals are chosen', () => {
    expect(buildShoppingList([])).toEqual([]);
  });

  it('sorts the list by ingredient name, A to Z', () => {
    const meals = [
      { id: 1, title: 'Pasta', ingredients: [{ id: 9, name: 'Tomato', quantity_g: 400 }] },
      { id: 2, title: 'Pesto', ingredients: [{ id: 2, name: 'Basil', quantity_g: 30 }] },
    ];

    expect(buildShoppingList(meals)).toEqual([
      { id: 2, name: 'Basil', quantity_g: 30 },
      { id: 9, name: 'Tomato', quantity_g: 400 },
    ]);
  });
});


describe('shoppingListCost', () => {
  it('adds up the price of every chosen meal', () => {
    const meals = [
      { id: 1, title: 'Stir-fry', totalPrice: 4.68 },
      { id: 2, title: 'Soup', totalPrice: 2.1 },
    ];

    expect(shoppingListCost(meals)).toBeCloseTo(6.78);
  });

  it('is 0 when no meals are chosen', () => {
    expect(shoppingListCost([])).toBe(0);
  });
});