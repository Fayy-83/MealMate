import { test, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Link } from 'react-router-dom';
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

// A few ingredients, in the same shape the real GET /api/ingredients sends back
const ingredients = [
  { id: 1, name: 'Chicken breast' },
  { id: 2, name: 'White rice (dry)' },
  { id: 3, name: 'Pasta (dry)' },
];

// A pretend server: the ingredient list for /api/ingredients, and the recipes above for everything else
beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (address) => ({
      ok: true,
      status: 200,
      json: async () => (address === '/api/ingredients' ? ingredients : recipes),
    })),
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

test('shows the ingredients from the server as checkboxes', async () => {
  showHomePage();

  expect(await screen.findByLabelText('Chicken breast')).toBeInTheDocument();
  expect(screen.getByLabelText('White rice (dry)')).toBeInTheDocument();
  expect(fetch).toHaveBeenCalledWith('/api/ingredients');
});

test('sends the ticked ingredients to the server', async () => {
  const user = userEvent.setup();
  showHomePage();

  await user.click(await screen.findByLabelText('Chicken breast'));
  await user.click(screen.getByLabelText('White rice (dry)'));
  await user.click(screen.getByRole('button', { name: 'Search' }));

  // %2C is how a comma is written inside an address, so this means ingredients=1,2
  expect(fetch).toHaveBeenLastCalledWith('/api/recipes?ingredients=1%2C2');
});

test('stops sending an ingredient when it is unticked', async () => {
  const user = userEvent.setup();
  showHomePage();

  await user.click(await screen.findByLabelText('Chicken breast'));
  await user.click(screen.getByLabelText('White rice (dry)'));
  await user.click(screen.getByLabelText('Chicken breast'));
  await user.click(screen.getByRole('button', { name: 'Search' }));

  expect(fetch).toHaveBeenLastCalledWith('/api/recipes?ingredients=2');
});

test('sends the ingredients together with the other filters', async () => {
  const user = userEvent.setup();
  showHomePage();

  await user.click(await screen.findByLabelText('Chicken breast'));
  await user.type(screen.getByLabelText('Max cook time (minutes)'), '20');
  await user.click(screen.getByRole('button', { name: 'Search' }));

  expect(fetch).toHaveBeenLastCalledWith('/api/recipes?maxCookTime=20&ingredients=1');
});

test('still shows the recipes if the ingredient list cannot be loaded', async () => {
  fetch.mockImplementation(async (address) => {
    if (address === '/api/ingredients') throw new Error('Server not running');
    return { ok: true, status: 200, json: async () => recipes };
  });
  showHomePage();

  expect(await screen.findByText('Chicken stir-fry with rice')).toBeInTheDocument();
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test('searches for what was typed in the header search box', async () => {
  // The header sends people to the home page with their search in the address
  render(
    <MemoryRouter initialEntries={['/?search=pasta']}>
      <HomePage />
    </MemoryRouter>,
  );

  expect(fetch).toHaveBeenCalledWith('/api/recipes?search=pasta');
  expect(screen.getByLabelText('Search recipes or ingredients')).toHaveValue('pasta');
});

test('searches again when the header is used while already on the home page', async () => {
  const user = userEvent.setup();
  render(
    <MemoryRouter>
      <Link to="/?search=rice">Header search for rice</Link>
      <HomePage />
    </MemoryRouter>,
  );

  await user.click(screen.getByRole('link', { name: 'Header search for rice' }));

  expect(fetch).toHaveBeenLastCalledWith('/api/recipes?search=rice');
  expect(screen.getByLabelText('Search recipes or ingredients')).toHaveValue('rice');
});

test('sorts the recipes by what is picked in the Sort by menu', async () => {
  const user = userEvent.setup();
  showHomePage();
  await screen.findByText('Chicken stir-fry with rice');

  function titles() {
    return screen.getAllByRole('heading', { level: 3 }).map((title) => title.textContent);
  }
  expect(titles()).toEqual(['Chicken stir-fry with rice', 'Tomato and garlic pasta']);

  await user.selectOptions(screen.getByLabelText('Sort by'), 'Cheapest first');
  expect(titles()).toEqual(['Tomato and garlic pasta', 'Chicken stir-fry with rice']);

  await user.selectOptions(screen.getByLabelText('Sort by'), 'Most protein');
  expect(titles()).toEqual(['Chicken stir-fry with rice', 'Tomato and garlic pasta']);
});
