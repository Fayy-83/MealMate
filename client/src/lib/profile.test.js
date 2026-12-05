import { describe, test, expect, vi, beforeEach } from 'vitest';
import { getProfile, updateProfile } from './profile.js';
import { supabase } from './supabase.js';

// A pretend Supabase, so these tests never touch the real profiles table.
// Each step of a query (select, eq, update...) gives back `table` again,
// and each test decides what the last step answers.
const table = {
  select: vi.fn(),
  update: vi.fn(),
  eq: vi.fn(),
  maybeSingle: vi.fn(),
};

vi.mock('./supabase.js', () => ({
  supabase: { from: vi.fn() },
}));

beforeEach(() => {
  vi.resetAllMocks();
  supabase.from.mockReturnValue(table);
  table.select.mockReturnValue(table);
  table.update.mockReturnValue(table);
  table.eq.mockReturnValue(table);
});

describe('getProfile', () => {
  test("gives back the person's name and bio", async () => {
    table.maybeSingle.mockResolvedValue({
      data: { display_name: 'Aoife', bio: 'I cook on a budget.' },
      error: null,
    });

    const result = await getProfile('user-1');

    expect(supabase.from).toHaveBeenCalledWith('profiles');
    expect(table.select).toHaveBeenCalledWith('display_name, bio');
    expect(table.eq).toHaveBeenCalledWith('id', 'user-1');
    expect(result).toEqual({
      profile: { display_name: 'Aoife', bio: 'I cook on a budget.' },
      error: null,
    });
  });

  test('gives back an empty profile when the person has not filled theirs in', async () => {
    table.maybeSingle.mockResolvedValue({ data: null, error: null });

    const result = await getProfile('user-1');

    expect(result).toEqual({ profile: { display_name: null, bio: null }, error: null });
  });

  test('says so when the profile cannot be loaded', async () => {
    table.maybeSingle.mockRejectedValue(new Error('Failed to fetch'));

    const result = await getProfile('user-1');

    expect(result.error).toBe("Your profile couldn't be loaded. Refresh the page to try again.");
  });
});

describe('updateProfile', () => {
  test('saves the new name and bio, without extra spaces', async () => {
    // update(...).eq(...) finishes the query
    table.eq.mockResolvedValue({ error: null });

    const result = await updateProfile('user-1', { name: '  Aoife M ', bio: ' Budget cook. ' });

    expect(table.update).toHaveBeenCalledWith({ display_name: 'Aoife M', bio: 'Budget cook.' });
    expect(table.eq).toHaveBeenCalledWith('id', 'user-1');
    expect(result).toEqual({ error: null });
  });

  test('saves an empty name or bio as nothing', async () => {
    table.eq.mockResolvedValue({ error: null });

    await updateProfile('user-1', { name: '   ', bio: '' });

    expect(table.update).toHaveBeenCalledWith({ display_name: null, bio: null });
  });

  test('turns away a name that is too long, without contacting Supabase', async () => {
    const result = await updateProfile('user-1', { name: 'a'.repeat(61), bio: '' });

    expect(result).toEqual({ error: 'Keep your name to 60 characters or fewer.' });
    expect(table.update).not.toHaveBeenCalled();
  });

  test('gives a message when saving fails', async () => {
    table.eq.mockResolvedValue({ error: { message: 'permission denied' } });

    const result = await updateProfile('user-1', { name: 'Aoife', bio: '' });

    expect(result).toEqual({ error: "Your profile didn't save. Check your connection and try again." });
  });
});
