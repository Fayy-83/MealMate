import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, within, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ShoppingListPage from './ShoppingListPage';

// Two fake recipes. Both use Onion (id 7), so it should be combined.
const recipes = [
  {
    id: 1,
    title: 'Onion soup',
    totalPrice: 3.5,
    ingredients: [
      { id: 7, name: 'Onion', quantity_g: 200 },
      { id: 4, name: 'Butter', quantity_g: 30 },
    ],
  },
  {
    id: 2,
    title: 'Curry',
    totalPrice: 4.25,
    ingredients: [{ id: 7, name: 'Onion', quantity_g: 100 }],
  },
];

beforeEach(() => {
  // Pretend the server sends back the recipes above
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve(recipes) })),
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

// Pick a meal from the dropdown and click "Add meal".
// The option's text starts with the meal's title (the price comes after it).
async function addMeal(user, title) {
  const option = await screen.findByRole('option', { name: new RegExp(`^${title}`) });
  await user.selectOptions(screen.getByLabelText('Meal'), option);
  await user.click(screen.getByRole('button', { name: 'Add meal' }));
}

describe('ShoppingListPage', () => {
  it("adds a meal's ingredients to the shopping list", async () => {
    const user = userEvent.setup();
    render(<ShoppingListPage />);

    await addMeal(user, 'Onion soup');

    const list = screen.getByRole('list', { name: 'Shopping list' });
    expect(within(list).getByText('Butter: 30 g')).toBeInTheDocument();
    expect(within(list).getByText('Onion: 200 g')).toBeInTheDocument();
  });

  it('combines the same ingredient from two meals', async () => {
    const user = userEvent.setup();
    render(<ShoppingListPage />);

    await addMeal(user, 'Onion soup');
    await addMeal(user, 'Curry');

    const list = screen.getByRole('list', { name: 'Shopping list' });
    expect(within(list).getByText('Onion: 300 g')).toBeInTheDocument();
  });

  it('shows the meals that have been added', async () => {
    const user = userEvent.setup();
    render(<ShoppingListPage />);

    await addMeal(user, 'Onion soup');
    await addMeal(user, 'Curry');

    const mealList = screen.getByRole('list', { name: 'Chosen meals' });
    expect(within(mealList).getByText('Onion soup')).toBeInTheDocument();
    expect(within(mealList).getByText('Curry')).toBeInTheDocument();
  });

  it('shows the estimated cost of the shopping list', async () => {
  const user = userEvent.setup();
  render(<ShoppingListPage />);

  await addMeal(user, 'Onion soup');
  await addMeal(user, 'Curry');

  // 3.50 + 4.25
  expect(screen.getByText('Estimated cost: €7.75')).toBeInTheDocument();
  });

  it("shows each meal's price in the dropdown", async () => {
    render(<ShoppingListPage />);

    expect(await screen.findByRole('option', { name: 'Onion soup (€3.50)' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Curry (€4.25)' })).toBeInTheDocument();
  });

});