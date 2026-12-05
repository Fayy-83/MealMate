import { describe, it, expect, vi } from 'vitest';
import { signedInUserId } from '../lib/signedInUserId.js';

// getUser stands in for Supabase's supabase.auth.getUser(token),
// which checks a sign-in token and says whose it is
describe('signedInUserId', () => {
  it("gives back the person's id when the site sends a valid sign-in token", async () => {
    const getUser = vi.fn(async () => ({ data: { user: { id: 'user-1' } }, error: null }));

    const id = await signedInUserId('Bearer token-123', getUser);

    expect(getUser).toHaveBeenCalledWith('token-123');
    expect(id).toBe('user-1');
  });

  it('gives back null when nobody is signed in', async () => {
    const getUser = vi.fn();

    expect(await signedInUserId(undefined, getUser)).toBeNull();
    expect(await signedInUserId('something else', getUser)).toBeNull();
    expect(getUser).not.toHaveBeenCalled();
  });

  it('gives back null when the token is not valid', async () => {
    const getUser = vi.fn(async () => ({ data: { user: null }, error: { message: 'invalid JWT' } }));

    expect(await signedInUserId('Bearer expired-token', getUser)).toBeNull();
  });

  it('gives back null when Supabase cannot be reached', async () => {
    const getUser = vi.fn(async () => {
      throw new Error('fetch failed');
    });

    expect(await signedInUserId('Bearer token-123', getUser)).toBeNull();
  });
});
