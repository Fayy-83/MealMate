import { test, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import RecipePage from './RecipePage.jsx';
import { useUser } from '../lib/useUser.js';

// Who is signed in: nobody, unless a test says otherwise
vi.mock('../lib/useUser.js', () => ({ useUser: vi.fn() }));
beforeEach(() => {
  useUser.mockReturnValue(null);
});

// The edit and delete buttons have their own tests (RecipeOwnerActions.test.jsx),
// so here they're a stand-in that says which recipe they were given
vi.mock('../components/RecipeOwnerActions.jsx', () => ({
  default: ({ recipeId }) => <p>Edit and delete buttons for recipe {recipeId}</p>,
}));

// The Save button has its own tests (SaveButton.test.jsx), so here it's a
// stand-in that just says which recipe it was given
vi.mock('../components/SaveButton.jsx', () => ({
  default: ({ recipeId }) => <p>Save button for recipe {recipeId}</p>,
}));

// One recipe, in the same shape the real GET /api/recipes/:id sends back
const recipe = {
  id: 1,
  title: 'Chicken stir-fry with rice',
  description: 'A quick, high-protein dinner.',
  instructions: 'Cook the rice. Fry the chicken. Mix them together.',
  servings: 2,
  cook_time_minutes: 25,
  ingredients: [
    { name: 'Chicken breast', quantity_g: 300 },
    { name: 'White rice (dry)', quantity_g: 150 },
  ],
  totalPrice: 4.68,
  pricePerServing: 2.34,
  perServing: { calories: 586, protein: 43.9, carbs: 72.7, fat: 12.4 },
};

// Makes the pretend server answer with a given status and data
function serverReplies(status, data) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({ ok: status < 400, status, json: async () => data })),
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

// Opens the page at an address like /recipes/1, the same way App.jsx does
function showRecipePage(address) {
  render(
    <MemoryRouter initialEntries={[address]}>
      <Routes>
        <Route path="/recipes/:id" element={<RecipePage />} />
      </Routes>
    </MemoryRouter>,
  );
}

test('asks the server for the recipe in the address', async () => {
  serverReplies(200, recipe);
  showRecipePage('/recipes/1');

  await screen.findByRole('heading', { name: 'Chicken stir-fry with rice' });
  expect(fetch).toHaveBeenCalledWith('/api/recipes/1');
});

test('shows the ingredients, method, price and macros', async () => {
  serverReplies(200, recipe);
  showRecipePage('/recipes/1');

  expect(await screen.findByRole('heading', { name: 'Chicken stir-fry with rice' })).toBeInTheDocument();
  expect(screen.getByText('Chicken breast')).toBeInTheDocument();
  expect(screen.getByText('300 g')).toBeInTheDocument();
  expect(screen.getByText(/Fry the chicken/)).toBeInTheDocument();
  expect(screen.getByText('€2.34')).toBeInTheDocument();
  expect(screen.getByText('€4.68 for 2 servings')).toBeInTheDocument();
  expect(screen.getByText('586 kcal')).toBeInTheDocument();
  expect(screen.getByText('43.9 g')).toBeInTheDocument();
});

test('says so when the recipe does not exist', async () => {
  serverReplies(404, { error: 'Recipe not found' });
  showRecipePage('/recipes/999');

  expect(await screen.findByRole('heading', { name: 'Recipe not found' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Back to all recipes' })).toHaveAttribute('href', '/');
});

test('shows a message when the recipe cannot be loaded', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => {
      throw new Error('Server not running');
    }),
  );
  showRecipePage('/recipes/1');

  expect(await screen.findByRole('alert')).toHaveTextContent("This recipe couldn't be loaded");
});

test('shows the Save button for this recipe', async () => {
  serverReplies(200, recipe);
  showRecipePage('/recipes/1');

  expect(await screen.findByText('Save button for recipe 1')).toBeInTheDocument();
});

test('changes the ingredient amounts and total cost when the servings are changed', async () => {
  serverReplies(200, recipe);
  const user = userEvent.setup();
  showRecipePage('/recipes/1');
  await screen.findByText('300 g');

  await user.click(screen.getByRole('button', { name: 'More servings' }));

  expect(screen.getByText('3 servings')).toBeInTheDocument();
  expect(screen.getByText('450 g')).toBeInTheDocument();
  expect(screen.getByText('225 g')).toBeInTheDocument();
  expect(screen.getByText('€7.02 for 3 servings')).toBeInTheDocument();
  // Calories and protein are per serving, so they stay the same
  expect(screen.getByText('586 kcal')).toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: 'Fewer servings' }));
  await user.click(screen.getByRole('button', { name: 'Fewer servings' }));

  expect(screen.getByText('150 g')).toBeInTheDocument();
  expect(screen.getByText('€2.34 for 1 serving')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Fewer servings' })).toBeDisabled();
});

test('shows the edit and delete buttons to the person who added the recipe', async () => {
  useUser.mockReturnValue({ id: 'user-1' });
  serverReplies(200, { ...recipe, author_id: 'user-1' });
  showRecipePage('/recipes/1');

  expect(await screen.findByText('Edit and delete buttons for recipe 1')).toBeInTheDocument();
});

test('hides the edit and delete buttons from everyone else', async () => {
  useUser.mockReturnValue({ id: 'someone-else' });
  serverReplies(200, { ...recipe, author_id: 'user-1' });
  showRecipePage('/recipes/1');

  await screen.findByText('300 g');
  expect(screen.queryByText(/Edit and delete buttons/)).not.toBeInTheDocument();
});
