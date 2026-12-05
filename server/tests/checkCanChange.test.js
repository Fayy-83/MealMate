import { describe, it, expect } from 'vitest';
import { checkCanChange } from '../lib/checkCanChange.js';

// Decides whether someone may edit or delete a recipe: only the person who added it can
describe('checkCanChange', () => {
  const recipe = { id: 5, author_id: 'user-1' };

  it('lets the person who added the recipe change it', () => {
    expect(checkCanChange(recipe, 'user-1')).toBeNull();
  });

  it('says the recipe was not found when there is no such recipe', () => {
    expect(checkCanChange(null, 'user-1')).toEqual({ status: 404, error: 'Recipe not found' });
  });

  it('asks people to sign in first', () => {
    expect(checkCanChange(recipe, null)).toEqual({
      status: 401,
      error: 'Sign in to change this recipe.',
    });
  });

  it('turns away anyone else', () => {
    expect(checkCanChange(recipe, 'someone-else')).toEqual({
      status: 403,
      error: 'You can only change recipes you added.',
    });
  });

  it('turns away everyone for a recipe with no author, like the sample recipes', () => {
    expect(checkCanChange({ id: 1, author_id: null }, 'user-1')).toEqual({
      status: 403,
      error: 'You can only change recipes you added.',
    });
  });
});
