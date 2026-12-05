import { test, expect, vi, beforeEach, afterEach } from 'vitest';
import { deleteRecipe } from './recipes.js';
import { getAccessToken } from './auth.js';

// A pretend version of our sign-in code
vi.mock('./auth.js', () => ({ getAccessToken: vi.fn() }));

beforeEach(() => {
  getAccessToken.mockResolvedValue('token-123');
});

afterEach(() => {
  vi.unstubAllGlobals();
});

test("deletes the recipe, sending the person's sign-in token", async () => {
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, status: 204 })));

  const result = await deleteRecipe(5);

  expect(fetch).toHaveBeenCalledWith('/api/recipes/5', {
    method: 'DELETE',
    headers: { Authorization: 'Bearer token-123' },
  });
  expect(result).toEqual({ error: null });
});

test("passes on the server's reason when it refuses", async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({
      ok: false,
      status: 403,
      json: async () => ({ error: 'You can only change recipes you added.' }),
    }))
  );

  expect(await deleteRecipe(5)).toEqual({ error: 'You can only change recipes you added.' });
});

test('gives a general message when the server cannot be reached', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => {
      throw new Error('Failed to fetch');
    })
  );

  expect(await deleteRecipe(5)).toEqual({
    error: "The recipe couldn't be deleted. Check your connection and try again.",
  });
});
