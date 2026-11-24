import { test, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import SaveButton from './SaveButton.jsx';
import { useUser } from '../lib/useUser.js';
import { getSavedRecipeIds, saveRecipe, unsaveRecipe } from '../lib/savedRecipes.js';

// Pretend versions of "who is signed in" and the saved recipes code,
// so each test can choose who is signed in and what they've saved.
vi.mock('../lib/useUser.js', () => ({ useUser: vi.fn() }));
vi.mock('../lib/savedRecipes.js', () => ({
  getSavedRecipeIds: vi.fn(),
  saveRecipe: vi.fn(),
  unsaveRecipe: vi.fn(),
}));

const aoife = { id: 'user-1', email: 'aoife@example.com' };

function renderSaveButton() {
  render(
    <MemoryRouter>
      <SaveButton recipeId={1} />
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.resetAllMocks();
});

test('asks people to sign in when nobody is signed in', () => {
  useUser.mockReturnValue(null);
  renderSaveButton();

  expect(screen.getByRole('link', { name: 'Sign in to save recipes' })).toHaveAttribute(
    'href',
    '/login'
  );
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
});

test('shows nothing while it is still checking who is signed in', () => {
  useUser.mockReturnValue(undefined);
  renderSaveButton();

  expect(screen.queryByRole('link')).not.toBeInTheDocument();
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
});

test('saves the recipe when clicked', async () => {
  useUser.mockReturnValue(aoife);
  getSavedRecipeIds.mockResolvedValue({ ids: [], error: null });
  saveRecipe.mockResolvedValue({ error: null });
  const user = userEvent.setup();
  renderSaveButton();

  const button = await screen.findByRole('button', { name: 'Save recipe' });
  expect(button).toHaveAttribute('aria-pressed', 'false');
  await user.click(button);

  expect(saveRecipe).toHaveBeenCalledWith('user-1', 1);
  expect(await screen.findByRole('button', { name: 'Saved' })).toHaveAttribute(
    'aria-pressed',
    'true'
  );
});

test('shows Saved for a recipe already saved, and unsaves it when clicked', async () => {
  useUser.mockReturnValue(aoife);
  getSavedRecipeIds.mockResolvedValue({ ids: [5, 1], error: null });
  unsaveRecipe.mockResolvedValue({ error: null });
  const user = userEvent.setup();
  renderSaveButton();

  await user.click(await screen.findByRole('button', { name: 'Saved' }));

  expect(unsaveRecipe).toHaveBeenCalledWith('user-1', 1);
  expect(await screen.findByRole('button', { name: 'Save recipe' })).toBeInTheDocument();
});

test('shows what went wrong and stays unsaved when saving fails', async () => {
  useUser.mockReturnValue(aoife);
  getSavedRecipeIds.mockResolvedValue({ ids: [], error: null });
  saveRecipe.mockResolvedValue({ error: "That didn't save. Check your connection and try again." });
  const user = userEvent.setup();
  renderSaveButton();

  await user.click(await screen.findByRole('button', { name: 'Save recipe' }));

  expect(await screen.findByRole('alert')).toHaveTextContent("That didn't save.");
  expect(screen.getByRole('button', { name: 'Save recipe' })).toBeInTheDocument();
});
