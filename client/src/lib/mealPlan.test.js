import { describe, test, expect, vi, beforeEach } from 'vitest';
import { getPlannedMeals, addPlannedMeal, removePlannedMeal } from './mealPlan.js';
import { supabase } from './supabase.js';

// A pretend Supabase, so these tests never touch the real planned_meals table.
// Each step of a query (select, eq, insert...) gives back `table` again,
// and each test decides what the last step answers.
const table = {
  select: vi.fn(),
  insert: vi.fn(),
  delete: vi.fn(),
  eq: vi.fn(),
  order: vi.fn(),
  single: vi.fn(),
};

vi.mock('./supabase.js', () => ({
  supabase: { from: vi.fn() },
}));

beforeEach(() => {
  vi.resetAllMocks();
  supabase.from.mockReturnValue(table);
  table.select.mockReturnValue(table);
  table.insert.mockReturnValue(table);
  table.delete.mockReturnValue(table);
  table.eq.mockReturnValue(table);
});

describe('getPlannedMeals', () => {
  test("gives back the person's planned meals, in the order they were added", async () => {
    const meals = [
      { id: 'a', day: 'mon', recipe_id: 3 },
      { id: 'b', day: 'tue', recipe_id: 1 },
    ];
    table.order.mockResolvedValue({ data: meals, error: null });

    const result = await getPlannedMeals('user-1');

    expect(supabase.from).toHaveBeenCalledWith('planned_meals');
    expect(table.select).toHaveBeenCalledWith('id, day, recipe_id');
    expect(table.eq).toHaveBeenCalledWith('user_id', 'user-1');
    expect(table.order).toHaveBeenCalledWith('created_at', { ascending: true });
    expect(result).toEqual({ meals, error: null });
  });

  test('says so when the plan cannot be loaded', async () => {
    table.order.mockRejectedValue(new Error('Failed to fetch'));

    const result = await getPlannedMeals('user-1');

    expect(result).toEqual({
      meals: [],
      error: "Your meal plan couldn't be loaded. Refresh the page to try again.",
    });
  });
});

describe('addPlannedMeal', () => {
  test('adds a recipe to a day and gives back the new meal', async () => {
    const meal = { id: 'c', day: 'wed', recipe_id: 2 };
    table.single.mockResolvedValue({ data: meal, error: null });

    const result = await addPlannedMeal('user-1', 'wed', 2);

    expect(table.insert).toHaveBeenCalledWith({ user_id: 'user-1', day: 'wed', recipe_id: 2 });
    expect(table.select).toHaveBeenCalledWith('id, day, recipe_id');
    expect(result).toEqual({ meal, error: null });
  });

  test('gives a message when adding fails', async () => {
    table.single.mockResolvedValue({ data: null, error: { message: 'permission denied' } });

    const result = await addPlannedMeal('user-1', 'wed', 2);

    expect(result).toEqual({
      meal: null,
      error: "That didn't save. Check your connection and try again.",
    });
  });
});

describe('removePlannedMeal', () => {
  test('removes that one meal from the plan', async () => {
    table.eq.mockResolvedValue({ error: null });

    const result = await removePlannedMeal('c');

    expect(table.delete).toHaveBeenCalled();
    expect(table.eq).toHaveBeenCalledWith('id', 'c');
    expect(result).toEqual({ error: null });
  });

  test('gives a message when removing fails', async () => {
    table.eq.mockResolvedValue({ error: { message: 'oops' } });

    const result = await removePlannedMeal('c');

    expect(result).toEqual({ error: "That didn't save. Check your connection and try again." });
  });
});
