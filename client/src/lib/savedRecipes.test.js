import { describe, test, expect, vi, beforeEach } from 'vitest';
import { getSavedRecipeIds, saveRecipe, unsaveRecipe } from './savedRecipes.js';
import { supabase } from './supabase.js';

// A pretend Supabase, so these tests never touch the real saved_recipes table.
// supabase.from('saved_recipes') gives back `table`, and each step of a query
// (select, eq, order...) gives back `table` again, the same way Supabase lets
// you chain them. Each test decides what the last step answers.
const table = {
  select: vi.fn(),
  insert: vi.fn(),
  delete: vi.fn(),
  eq: vi.fn(),
  order: vi.fn(),
};

vi.mock('./supabase.js', () => ({
  supabase: { from: vi.fn() },
}));

beforeEach(() => {
  vi.resetAllMocks();
  supabase.from.mockReturnValue(table);
  table.select.mockReturnValue(table);
  table.delete.mockReturnValue(table);
  table.eq.mockReturnValue(table);
});

describe('getSavedRecipeIds', () => {
  test("gives back the ids of the person's saved recipes, newest first", async () => {
    table.order.mockResolvedValue({ data: [{ recipe_id: 3 }, { recipe_id: 1 }], error: null });

    const result = await getSavedRecipeIds('user-1');

    expect(supabase.from).toHaveBeenCalledWith('saved_recipes');
    expect(table.eq).toHaveBeenCalledWith('user_id', 'user-1');
    expect(table.order).toHaveBeenCalledWith('created_at', { ascending: false });
    expect(result).toEqual({ ids: [3, 1], error: null });
  });

  test('says so when the saved recipes cannot be loaded', async () => {
    table.order.mockResolvedValue({ data: null, error: { message: 'permission denied' } });

    const result = await getSavedRecipeIds('user-1');

    expect(result).toEqual({
      ids: [],
      error: "Your saved recipes couldn't be loaded. Refresh the page to try again.",
    });
  });
});

describe('saveRecipe', () => {
  test('adds the recipe to the person\'s saved recipes', async () => {
    table.insert.mockResolvedValue({ error: null });

    const result = await saveRecipe('user-1', 4);

    expect(supabase.from).toHaveBeenCalledWith('saved_recipes');
    expect(table.insert).toHaveBeenCalledWith({ user_id: 'user-1', recipe_id: 4 });
    expect(result).toEqual({ error: null });
  });

  test('counts it as saved when it was already saved', async () => {
    // 23505 is the database saying "that row is already there"
    table.insert.mockResolvedValue({ error: { code: '23505', message: 'duplicate key' } });

    const result = await saveRecipe('user-1', 4);

    expect(result).toEqual({ error: null });
  });

  test('gives a message when saving fails', async () => {
    table.insert.mockRejectedValue(new Error('Failed to fetch'));

    const result = await saveRecipe('user-1', 4);

    expect(result).toEqual({ error: "That didn't save. Check your connection and try again." });
  });
});

describe('unsaveRecipe', () => {
  test("removes only that recipe from the person's saved recipes", async () => {
    // The first eq (user) hands back the table, the second (recipe) finishes the query
    table.eq.mockReturnValueOnce(table).mockResolvedValueOnce({ error: null });

    const result = await unsaveRecipe('user-1', 4);

    expect(table.delete).toHaveBeenCalled();
    expect(table.eq).toHaveBeenCalledWith('user_id', 'user-1');
    expect(table.eq).toHaveBeenCalledWith('recipe_id', 4);
    expect(result).toEqual({ error: null });
  });

  test('gives a message when removing fails', async () => {
    table.eq.mockReturnValueOnce(table).mockResolvedValueOnce({ error: { message: 'oops' } });

    const result = await unsaveRecipe('user-1', 4);

    expect(result).toEqual({ error: "That didn't save. Check your connection and try again." });
  });
});
