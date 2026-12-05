import { describe, test, expect } from 'vitest';
import { scaleAmount, scaleTotal } from './scaleServings.js';

describe('scaleAmount', () => {
  test('works out an ingredient amount for more or fewer servings', () => {
    expect(scaleAmount(300, 2, 3)).toBe(450);
    expect(scaleAmount(150, 2, 1)).toBe(75);
    expect(scaleAmount(300, 2, 2)).toBe(300);
  });

  test('rounds to the nearest gram', () => {
    expect(scaleAmount(15, 2, 3)).toBe(23); // 22.5 g
    expect(scaleAmount(10, 3, 1)).toBe(3); // 3.33 g
  });
});

describe('scaleTotal', () => {
  test('works out the total cost for more or fewer servings, to the cent', () => {
    expect(scaleTotal(4.68, 2, 3)).toBe(7.02);
    expect(scaleTotal(4.68, 2, 1)).toBe(2.34);
    expect(scaleTotal(1.51, 2, 5)).toBe(3.78); // 3.775
  });
});
