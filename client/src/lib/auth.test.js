import { describe, test, expect, vi, beforeEach } from 'vitest';
import { signIn, signUp, signOut, getAccessToken } from './auth.js';
import { supabase } from './supabase.js';

// A pretend Supabase, so these tests never create real accounts.
// Each test decides what the pretend Supabase answers.
vi.mock('./supabase.js', () => ({
  supabase: {
    auth: {
      signInWithPassword: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn(),
      getSession: vi.fn(),
    },
  },
}));

const user = { id: 'user-1', email: 'aoife@example.com' };
const session = { access_token: 'token' };

beforeEach(() => {
  vi.resetAllMocks();
});

describe('signIn', () => {
  test('signs in with the email and password and gives back the user', async () => {
    supabase.auth.signInWithPassword.mockResolvedValue({ data: { user, session }, error: null });

    const result = await signIn(' aoife@example.com ', 'secret123');

    expect(supabase.auth.signInWithPassword).toHaveBeenCalledWith({
      email: 'aoife@example.com',
      password: 'secret123',
    });
    expect(result).toEqual({ user, error: null });
  });

  test('explains when the email and password do not match an account', async () => {
    supabase.auth.signInWithPassword.mockResolvedValue({
      data: { user: null, session: null },
      error: { code: 'invalid_credentials', message: 'Invalid login credentials' },
    });

    const result = await signIn('aoife@example.com', 'wrong-password');

    expect(result).toEqual({ user: null, error: "That email and password don't match an account." });
  });

  test('asks for an email without contacting Supabase', async () => {
    const result = await signIn('   ', 'secret123');

    expect(result).toEqual({ user: null, error: 'Enter your email.' });
    expect(supabase.auth.signInWithPassword).not.toHaveBeenCalled();
  });

  test('asks for a password without contacting Supabase', async () => {
    const result = await signIn('aoife@example.com', '');

    expect(result).toEqual({ user: null, error: 'Enter your password.' });
    expect(supabase.auth.signInWithPassword).not.toHaveBeenCalled();
  });

  test('gives a general message when Supabase cannot be reached', async () => {
    supabase.auth.signInWithPassword.mockRejectedValue(new Error('Failed to fetch'));

    const result = await signIn('aoife@example.com', 'secret123');

    expect(result).toEqual({
      user: null,
      error: 'Something went wrong. Check your connection and try again.',
    });
  });
});

describe('signUp', () => {
  test('creates the account and signs the person straight in', async () => {
    supabase.auth.signUp.mockResolvedValue({ data: { user, session }, error: null });

    const result = await signUp(' aoife@example.com ', 'secret123');

    expect(supabase.auth.signUp).toHaveBeenCalledWith({
      email: 'aoife@example.com',
      password: 'secret123',
    });
    expect(result).toEqual({ user, needsConfirmation: false, error: null });
  });

  test('says when the person has to confirm their email first', async () => {
    // Supabase sends no session when "Confirm email" is turned on
    supabase.auth.signUp.mockResolvedValue({ data: { user, session: null }, error: null });

    const result = await signUp('aoife@example.com', 'secret123');

    expect(result).toEqual({ user, needsConfirmation: true, error: null });
  });

  test('asks for a longer password without contacting Supabase', async () => {
    const result = await signUp('aoife@example.com', '12345');

    expect(result).toEqual({
      user: null,
      needsConfirmation: false,
      error: 'Use a password with at least 6 characters.',
    });
    expect(supabase.auth.signUp).not.toHaveBeenCalled();
  });

  test('explains when there is already an account with that email', async () => {
    supabase.auth.signUp.mockResolvedValue({
      data: { user: null, session: null },
      error: { code: 'user_already_exists', message: 'User already registered' },
    });

    const result = await signUp('aoife@example.com', 'secret123');

    expect(result).toEqual({
      user: null,
      needsConfirmation: false,
      error: "There's already an account with that email. Try signing in instead.",
    });
  });

  test('gives a general message for errors we have not planned for', async () => {
    supabase.auth.signUp.mockResolvedValue({
      data: { user: null, session: null },
      error: { code: 'unexpected_failure', message: 'Unexpected failure' },
    });

    const result = await signUp('aoife@example.com', 'secret123');

    expect(result.error).toBe('Something went wrong. Check your connection and try again.');
  });
});

describe('signOut', () => {
  test('signs the person out', async () => {
    supabase.auth.signOut.mockResolvedValue({ error: null });

    const result = await signOut();

    expect(supabase.auth.signOut).toHaveBeenCalled();
    expect(result).toEqual({ error: null });
  });
});

describe('getAccessToken', () => {
  test("gives back the signed-in person's token, so the server knows who they are", async () => {
    supabase.auth.getSession.mockResolvedValue({ data: { session }, error: null });

    expect(await getAccessToken()).toBe('token');
  });

  test('gives back null when nobody is signed in', async () => {
    supabase.auth.getSession.mockResolvedValue({ data: { session: null }, error: null });

    expect(await getAccessToken()).toBeNull();
  });
});
