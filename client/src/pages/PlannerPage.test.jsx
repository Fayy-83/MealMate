import { test, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import PlannerPage from './PlannerPage.jsx';
import { useUser } from '../lib/useUser.js';
import { getPlannedMeals, addPlannedMeal, removePlannedMeal } from '../lib/mealPlan.js';

// Pretend versions of who is signed in and the saved meal plan
vi.mock('../lib/useUser.js', () => ({ useUser: vi.fn() }));
vi.mock('../lib/mealPlan.js', () => ({
  getPlannedMeals: vi.fn(),
  addPlannedMeal: vi.fn(),
  removePlannedMeal: vi.fn(),
}));

// Recipes in the shape GET /api/recipes sends back
const recipes = [
  {
    id: 1,
    title: 'Chicken stir-fry with rice',
    servings: 2,
    pricePerServing: 2.34,
    perServing: { calories: 586, protein: 43.9, carbs: 72.7, fat: 12.4 },
    ingredients: [
      { id: 1, name: 'Chicken breast', quantity_g: 300 },
      { id: 2, name: 'White rice (dry)', quantity_g: 150 },
    ],
  },
  {
    id: 2,
    title: 'Tomato and garlic pasta',
    servings: 2,
    pricePerServing: 0.76,
    perServing: { calories: 494, protein: 15.4, carbs: 85.2, fat: 9.5 },
    ingredients: [
      { id: 3, name: 'Pasta (dry)', quantity_g: 200 },
      { id: 6, name: 'Tinned tomatoes', quantity_g: 400 },
    ],
  },
  {
    id: 3,
    title: 'Overnight oats with banana',
    servings: 1,
    pricePerServing: 0.94,
    perServing: { calories: 368, protein: 22.6, carbs: 52.1, fat: 7.2 },
    ingredients: [
      { id: 12, name: 'Porridge oats', quantity_g: 60 },
      { id: 13, name: 'Banana', quantity_g: 120 },
    ],
  },
];

const aoife = { id: 'user-1', email: 'aoife@example.com' };

// Monday: oats and stir-fry. Wednesday: pasta.
const plan = [
  { id: 'a', day: 'mon', recipe_id: 3 },
  { id: 'b', day: 'mon', recipe_id: 1 },
  { id: 'c', day: 'wed', recipe_id: 2 },
];

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({ ok: true, status: 200, json: async () => recipes }))
  );
  getPlannedMeals.mockResolvedValue({ meals: plan, error: null });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function renderPlanner() {
  render(
    <MemoryRouter>
      <PlannerPage />
    </MemoryRouter>
  );
}

// One day's part of the page, e.g. day('Monday')
function day(name) {
  return screen.getByRole('region', { name });
}

test('asks people to sign in when nobody is signed in', () => {
  useUser.mockReturnValue(null);
  renderPlanner();

  expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login');
  expect(getPlannedMeals).not.toHaveBeenCalled();
});

test("shows each day's meals with the day's cost, calories and protein", async () => {
  useUser.mockReturnValue(aoife);
  renderPlanner();

  await screen.findByRole('link', { name: 'Overnight oats with banana' });
  expect(getPlannedMeals).toHaveBeenCalledWith('user-1');

  const monday = day('Monday');
  expect(within(monday).getAllByRole('link').map((link) => link.textContent)).toEqual([
    'Overnight oats with banana',
    'Chicken stir-fry with rice',
  ]);
  expect(within(monday).getByText('€3.28')).toBeInTheDocument();
  expect(within(monday).getByText('954 kcal')).toBeInTheDocument();
  expect(within(monday).getByText('66.5 g protein')).toBeInTheDocument();

  expect(within(day('Tuesday')).getByText('Nothing planned yet.')).toBeInTheDocument();
  expect(within(day('Wednesday')).getByRole('link', { name: 'Tomato and garlic pasta' })).toHaveAttribute(
    'href',
    '/recipes/2'
  );
});

test("sums up the week: its cost, number of meals and average calories a day", async () => {
  useUser.mockReturnValue(aoife);
  renderPlanner();

  // €0.94 + €2.34 + €0.76, and Monday's 954 kcal and Wednesday's 494 kcal average to 724
  expect(await screen.findByText('€4.04 for the week')).toBeInTheDocument();
  expect(screen.getByText('3 meals')).toBeInTheDocument();
  expect(screen.getByText('About 724 kcal a day')).toBeInTheDocument();
});

test('adds a meal to a day', async () => {
  useUser.mockReturnValue(aoife);
  addPlannedMeal.mockResolvedValue({ meal: { id: 'd', day: 'tue', recipe_id: 2 }, error: null });
  const user = userEvent.setup();
  renderPlanner();
  await screen.findByRole('link', { name: 'Overnight oats with banana' });

  const tuesday = day('Tuesday');
  await user.selectOptions(
    within(tuesday).getByLabelText('Add a meal to Tuesday'),
    'Tomato and garlic pasta (€0.76)'
  );
  await user.click(within(tuesday).getByRole('button', { name: 'Add' }));

  expect(addPlannedMeal).toHaveBeenCalledWith('user-1', 'tue', 2);
  expect(
    await within(tuesday).findByRole('link', { name: 'Tomato and garlic pasta' })
  ).toBeInTheDocument();
  expect(screen.getByText('4 meals')).toBeInTheDocument();
});

test('says what went wrong when a meal cannot be added', async () => {
  useUser.mockReturnValue(aoife);
  addPlannedMeal.mockResolvedValue({
    meal: null,
    error: "That didn't save. Check your connection and try again.",
  });
  const user = userEvent.setup();
  renderPlanner();
  await screen.findByRole('link', { name: 'Overnight oats with banana' });

  const tuesday = day('Tuesday');
  await user.selectOptions(
    within(tuesday).getByLabelText('Add a meal to Tuesday'),
    'Tomato and garlic pasta (€0.76)'
  );
  await user.click(within(tuesday).getByRole('button', { name: 'Add' }));

  expect(await within(tuesday).findByRole('alert')).toHaveTextContent("didn't save");
  expect(within(tuesday).getByText('Nothing planned yet.')).toBeInTheDocument();
});

test('removes a meal from a day', async () => {
  useUser.mockReturnValue(aoife);
  removePlannedMeal.mockResolvedValue({ error: null });
  const user = userEvent.setup();
  renderPlanner();
  await screen.findByRole('link', { name: 'Overnight oats with banana' });

  await user.click(
    within(day('Monday')).getByRole('button', {
      name: 'Remove Overnight oats with banana from Monday',
    })
  );

  expect(removePlannedMeal).toHaveBeenCalledWith('a');
  expect(
    within(day('Monday')).queryByRole('link', { name: 'Overnight oats with banana' })
  ).not.toBeInTheDocument();
});

test("lists what to buy for the week's meals, one serving each", async () => {
  useUser.mockReturnValue(aoife);
  renderPlanner();
  await screen.findByRole('link', { name: 'Overnight oats with banana' });

  const shopping = screen.getByRole('region', { name: 'Shopping list for the week' });
  expect(within(shopping).getAllByRole('listitem').map((item) => item.textContent)).toEqual([
    'Banana120 g',
    'Chicken breast150 g',
    'Pasta (dry)100 g',
    'Porridge oats60 g',
    'Tinned tomatoes200 g',
    'White rice (dry)75 g',
  ]);
});
