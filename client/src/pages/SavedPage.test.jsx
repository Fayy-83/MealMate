import { test, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import SavedPage from './SavedPage.jsx';
import { useUser } from '../lib/useUser.js';
import { getSavedRecipeIds } from '../lib/savedRecipes.js';

// Pretend versions of "who is signed in" and the saved recipes code
vi.mock('../lib/useUser.js', () => ({ useUser: vi.fn() }));
vi.mock('../lib/savedRecipes.js', () => ({ getSavedRecipeIds: vi.fn() }));

// Three recipes, in the same shape the real GET /api/recipes sends back
function recipe(id, title) {
  return {
    id,
    title,
    description: '',
    cook_time_minutes: 20,
    pricePerServing: 1.5,
    totalPrice: 3,
    servings: 2,
    perServing: { calories: 400, protein: 20, carbs: 50, fat: 10 },
    ingredients: [],
  };
}
const allRecipes = [
  recipe(1, 'Chicken stir-fry with rice'),
  recipe(2, 'Tomato and garlic pasta'),
  recipe(3, 'Overnight oats with banana'),
];

const aoife = { id: 'user-1', email: 'aoife@example.com' };

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({ ok: true, status: 200, json: async () => allRecipes }))
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function renderSavedPage() {
  render(
    <MemoryRouter>
      <SavedPage />
    </MemoryRouter>
  );
}

test('asks people to sign in when nobody is signed in', () => {
  useUser.mockReturnValue(null);
  renderSavedPage();

  expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login');
  expect(getSavedRecipeIds).not.toHaveBeenCalled();
});

test("shows the person's saved recipes, newest first", async () => {
  useUser.mockReturnValue(aoife);
  getSavedRecipeIds.mockResolvedValue({ ids: [3, 1], error: null });
  renderSavedPage();

  // Each recipe card's title is a level 3 heading
  const titles = await screen.findAllByRole('heading', { level: 3 });
  expect(getSavedRecipeIds).toHaveBeenCalledWith('user-1');
  expect(titles.map((title) => title.textContent)).toEqual([
    'Overnight oats with banana',
    'Chicken stir-fry with rice',
  ]);
  expect(screen.getByText('2 saved recipes')).toBeInTheDocument();
  expect(screen.queryByText('Tomato and garlic pasta')).not.toBeInTheDocument();
});

test('says so when nothing has been saved yet', async () => {
  useUser.mockReturnValue(aoife);
  getSavedRecipeIds.mockResolvedValue({ ids: [], error: null });
  renderSavedPage();

  expect(await screen.findByText(/haven't saved any recipes yet/)).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Find something to cook' })).toHaveAttribute(
    'href',
    '/'
  );
});

test('shows a message when the saved recipes cannot be loaded', async () => {
  useUser.mockReturnValue(aoife);
  getSavedRecipeIds.mockResolvedValue({
    ids: [],
    error: "Your saved recipes couldn't be loaded. Refresh the page to try again.",
  });
  renderSavedPage();

  expect(await screen.findByRole('alert')).toHaveTextContent("couldn't be loaded");
});
