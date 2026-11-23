import { describe, it, expect } from 'vitest';
import { buildShoppingList } from './shoppingList';

describe('buildShoppingList', () => {
  it('adds together the same ingredient from different meals', () => {
    const meals = [
      { id: 1, title: 'Soup', ingredients: [{ id: 7, name: 'Onion', quantity_g: 200 }] },
      { id: 2, title: 'Curry', ingredients: [{ id: 7, name: 'Onion', quantity_g: 100 }] },
    ];

    expect(buildShoppingList(meals)).toEqual([{ id: 7, name: 'Onion', quantity_g: 300 }]);
  });
});