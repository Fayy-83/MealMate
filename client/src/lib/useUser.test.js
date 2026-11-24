import { test, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useUser } from './useUser.js';
import { supabase } from './supabase.js';

// A pretend Supabase. When the hook starts listening, we keep hold of its
// listener, so the tests can pretend someone signed in or out.
vi.mock('./supabase.js', () => ({
  supabase: { auth: { onAuthStateChange: vi.fn() } },
}));

const aoife = { id: 'user-1', email: 'aoife@example.com' };
const stopListening = vi.fn();
let tellTheHook;

beforeEach(() => {
  vi.resetAllMocks();
  supabase.auth.onAuthStateChange.mockImplementation((listener) => {
    tellTheHook = listener;
    return { data: { subscription: { unsubscribe: stopListening } } };
  });
});

test('gives back undefined until Supabase says who is signed in', () => {
  const { result } = renderHook(() => useUser());

  expect(result.current).toBeUndefined();
});

test('gives back null when Supabase says nobody is signed in', () => {
  const { result } = renderHook(() => useUser());

  act(() => tellTheHook('INITIAL_SESSION', null));

  expect(result.current).toBeNull();
});

test('gives back whoever Supabase says is signed in', () => {
  const { result } = renderHook(() => useUser());

  act(() => tellTheHook('INITIAL_SESSION', { user: aoife }));

  expect(result.current).toEqual(aoife);
});

test('goes back to nobody when the person signs out', () => {
  const { result } = renderHook(() => useUser());

  act(() => tellTheHook('SIGNED_IN', { user: aoife }));
  act(() => tellTheHook('SIGNED_OUT', null));

  expect(result.current).toBeNull();
});

test('stops listening when the page that used it closes', () => {
  const { unmount } = renderHook(() => useUser());

  unmount();

  expect(stopListening).toHaveBeenCalled();
});
