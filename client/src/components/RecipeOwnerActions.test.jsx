import { test, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import RecipeOwnerActions from './RecipeOwnerActions.jsx';
import { deleteRecipe } from '../lib/recipes.js';

// A pretend version of the delete code, so no real recipes are deleted
vi.mock('../lib/recipes.js', () => ({ deleteRecipe: vi.fn() }));

// Shows the buttons on a recipe's page, with a stand-in profile page to land on after deleting
function renderActions() {
  render(
    <MemoryRouter initialEntries={['/recipes/5']}>
      <Routes>
        <Route path="/recipes/5" element={<RecipeOwnerActions recipeId={5} />} />
        <Route path="/profile" element={<p>Profile page</p>} />
      </Routes>
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.resetAllMocks();
});

test('links to the edit page', () => {
  renderActions();

  expect(screen.getByRole('link', { name: 'Edit recipe' })).toHaveAttribute(
    'href',
    '/recipes/5/edit'
  );
});

test('asks before deleting, then deletes and goes to the profile page', async () => {
  deleteRecipe.mockResolvedValue({ error: null });
  const user = userEvent.setup();
  renderActions();

  await user.click(screen.getByRole('button', { name: 'Delete recipe' }));
  expect(deleteRecipe).not.toHaveBeenCalled();
  expect(screen.getByText(/delete this recipe for good/i)).toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: 'Yes, delete it' }));

  expect(deleteRecipe).toHaveBeenCalledWith(5);
  expect(await screen.findByText('Profile page')).toBeInTheDocument();
});

test('does nothing if the person changes their mind', async () => {
  const user = userEvent.setup();
  renderActions();

  await user.click(screen.getByRole('button', { name: 'Delete recipe' }));
  await user.click(screen.getByRole('button', { name: 'Cancel' }));

  expect(deleteRecipe).not.toHaveBeenCalled();
  expect(screen.queryByText(/delete this recipe for good/i)).not.toBeInTheDocument();
});

test('says what went wrong when deleting fails', async () => {
  deleteRecipe.mockResolvedValue({ error: 'You can only change recipes you added.' });
  const user = userEvent.setup();
  renderActions();

  await user.click(screen.getByRole('button', { name: 'Delete recipe' }));
  await user.click(screen.getByRole('button', { name: 'Yes, delete it' }));

  expect(await screen.findByRole('alert')).toHaveTextContent('only change recipes you added');
  expect(screen.queryByText('Profile page')).not.toBeInTheDocument();
});
