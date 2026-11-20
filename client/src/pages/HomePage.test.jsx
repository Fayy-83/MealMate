import { test, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import HomePage from './HomePage.jsx';

// Two recipes, in the same shape the real GET /api/recipes sends back
const recipes = [
  {
    id: 1,
    title: 'Chicken stir-fry with rice',
    description: 'A quick, high-protein dinner.',
    servings: 2,
    cook_time_minutes: 25,
    pricePerServing: 2.34,
    perServing: { calories: 586, protein: 43.9, carbs: 72.7, fat: 12.4 },
  },
  {
    id: 2,
    title: 'Tomato and garlic pasta',
    description: 'A cheap vegetarian classic.',
    servings: 2,
    cook_time_minutes: 20,
    pricePerServing: 0.76,
    perServing: { calories: 494, protein: 15.4, carbs: 85.2, fat: 9.5 },
  },
];

// A pretend server that answers every request with the recipes above
beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({ ok: true, status: 200, json: async () => recipes })),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

// The home page uses links, so it needs a router around it in tests
function showHomePage() {
  render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>,
  );
}

test('shows recipes from the server with their price and macros', async () => {
  showHomePage();

  expect(fetch).toHaveBeenCalledWith('/api/recipes');
  expect(await screen.findByText('Chicken stir-fry with rice')).toBeInTheDocument();
  expect(screen.getByText('€2.34')).toBeInTheDocument();
  expect(screen.getByText('586 kcal')).toBeInTheDocument();
  expect(screen.getByText('43.9 g protein')).toBeInTheDocument();
  expect(screen.getByText('Tomato and garlic pasta')).toBeInTheDocument();
});

test('links each recipe to its own page', async () => {
  showHomePage();

  const link = await screen.findByRole('link', { name: 'Chicken stir-fry with rice' });
  expect(link).toHaveAttribute('href', '/recipes/1');
});

test('sends the search and filters to the server', async () => {
  const user = userEvent.setup();
  showHomePage();
  await screen.findByText('Chicken stir-fry with rice');

  await user.type(screen.getByLabelText('Search recipes or ingredients'), 'chicken');
  await user.type(screen.getByLabelText('Max price per serving (€)'), '3');
  await user.click(screen.getByLabelText('High protein (30 g or more)'));
  await user.click(screen.getByRole('button', { name: 'Search' }));

  expect(fetch).toHaveBeenLastCalledWith('/api/recipes?search=chicken&maxPrice=3&highProtein=true');
});

test('says so when no recipes match', async () => {
  fetch.mockImplementation(async () => ({ ok: true, status: 200, json: async () => [] }));
  showHomePage();

  expect(await screen.findByText(/No recipes match/)).toBeInTheDocument();
});

test('shows a message when the recipes cannot be loaded', async () => {
  fetch.mockImplementation(async () => {
    throw new Error('Server not running');
  });
  showHomePage();

  expect(await screen.findByRole('alert')).toHaveTextContent("Recipes couldn't be loaded");
});

test('sends the maximum cook time to the server', async () => {
  const user = userEvent.setup();
  showHomePage();
  await screen.findByText('Chicken stir-fry with rice');

  await user.type(screen.getByLabelText('Max cook time (minutes)'), '20');
  await user.click(screen.getByRole('button', { name: 'Search' }));

  expect(fetch).toHaveBeenLastCalledWith('/api/recipes?maxCookTime=20');
});

test('sends the cook time together with the other filters', async () => {
  const user = userEvent.setup();
  showHomePage();
  await screen.findByText('Chicken stir-fry with rice');

  await user.type(screen.getByLabelText('Max price per serving (€)'), '3');
  await user.type(screen.getByLabelText('Max cook time (minutes)'), '20');
  await user.click(screen.getByRole('button', { name: 'Search' }));

  expect(fetch).toHaveBeenLastCalledWith('/api/recipes?maxPrice=3&maxCookTime=20');
});
