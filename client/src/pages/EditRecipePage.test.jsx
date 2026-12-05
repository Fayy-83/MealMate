import { test, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import EditRecipePage from './EditRecipePage.jsx';
import { useUser } from '../lib/useUser.js';
import { getAccessToken } from '../lib/auth.js';

// Pretend versions of who is signed in and their sign-in token
vi.mock('../lib/useUser.js', () => ({ useUser: vi.fn() }));
vi.mock('../lib/auth.js', () => ({ getAccessToken: vi.fn() }));

const toast = {
  id: 9,
  title: 'Toast',
  description: 'Quick.',
  instructions: 'Toast the bread.',
  servings: 1,
  cook_time_minutes: 5,
  image_url: null,
  author_id: 'user-1',
  ingredients: [{ id: 1, name: 'Oats', quantity_g: 60 }],
};

// A pretend server: the recipe, the ingredient list, and saving changes
beforeEach(() => {
  vi.resetAllMocks();
  getAccessToken.mockResolvedValue('token-123');
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url, options) => {
      if (url === '/api/recipes/9' && options?.method === 'PUT') {
        return { ok: true, status: 200, json: async () => ({ ...toast, title: 'Cinnamon toast' }) };
      }
      if (url === '/api/recipes/9') return { ok: true, status: 200, json: async () => toast };
      if (url === '/api/recipes/404') return { ok: false, status: 404, json: async () => ({}) };
      return { ok: true, status: 200, json: async () => [{ id: 1, name: 'Oats' }] };
    })
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

// Opens the edit page, with a stand-in recipe page to land on after saving
function renderEditPage(address = '/recipes/9/edit') {
  render(
    <MemoryRouter initialEntries={[address]}>
      <Routes>
        <Route path="/recipes/:id/edit" element={<EditRecipePage />} />
        <Route path="/recipes/:id" element={<p>Recipe page</p>} />
      </Routes>
    </MemoryRouter>
  );
}

test('opens the recipe in the form for the person who added it', async () => {
  useUser.mockReturnValue({ id: 'user-1' });
  renderEditPage();

  expect(await screen.findByRole('heading', { name: 'Edit recipe' })).toBeInTheDocument();
  expect(screen.getByLabelText('Title')).toHaveValue('Toast');
  expect(fetch).toHaveBeenCalledWith('/api/recipes/9');
});

test('goes back to the recipe once the changes are saved', async () => {
  useUser.mockReturnValue({ id: 'user-1' });
  const user = userEvent.setup();
  renderEditPage();
  await screen.findByRole('option', { name: 'Oats' });

  await user.click(screen.getByRole('button', { name: 'Save changes' }));

  expect(await screen.findByText('Recipe page')).toBeInTheDocument();
});

test("turns away people who didn't add the recipe", async () => {
  useUser.mockReturnValue({ id: 'someone-else' });
  renderEditPage();

  expect(await screen.findByText('You can only edit recipes you added.')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Back to the recipe' })).toHaveAttribute(
    'href',
    '/recipes/9'
  );
  expect(screen.queryByLabelText('Title')).not.toBeInTheDocument();
});

test('asks people to sign in first', async () => {
  useUser.mockReturnValue(null);
  renderEditPage();

  expect(await screen.findByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login');
  expect(screen.queryByLabelText('Title')).not.toBeInTheDocument();
});

test('says so when the recipe does not exist', async () => {
  useUser.mockReturnValue({ id: 'user-1' });
  renderEditPage('/recipes/404/edit');

  expect(await screen.findByRole('heading', { name: 'Recipe not found' })).toBeInTheDocument();
});
