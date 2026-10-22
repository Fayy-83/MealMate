import { test, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CreateRecipePage from './CreateRecipePage.jsx';

// A pretend server, so tests never talk to the real one (or Supabase).
// The page will ask for the ingredient list when it opens.
beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => [
        { id: 1, name: 'Oats' },
        { id: 2, name: 'Milk' },
      ],
    })),
  );
});

// Put the real fetch back after each test
afterEach(() => {
  vi.unstubAllGlobals();
});

test('shows the boxes needed to create a recipe', () => {
  render(<CreateRecipePage />);

  expect(screen.getByLabelText('Title')).toBeInTheDocument();
  expect(screen.getByLabelText('Description')).toBeInTheDocument();
  expect(screen.getByLabelText('Instructions')).toBeInTheDocument();
  expect(screen.getByLabelText('Servings')).toBeInTheDocument();
  expect(screen.getByLabelText('Cook time (minutes)')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Create recipe' })).toBeInTheDocument();
});

test('fills the ingredient dropdown from the server', async () => {
  render(<CreateRecipePage />);

  // The page should ask the server for the ingredients
  expect(fetch).toHaveBeenCalledWith('/api/ingredients');

  // The names should appear as choices once the answer arrives
  const dropdown = screen.getByLabelText('Ingredient');
  expect(await screen.findByRole('option', { name: 'Oats' })).toBeInTheDocument();
  expect(screen.getByRole('option', { name: 'Milk' })).toBeInTheDocument();
  expect(dropdown).toContainElement(screen.getByRole('option', { name: 'Oats' }));
});

test('adds a chosen ingredient and its quantity to the list', async () => {
  const user = userEvent.setup();
  render(<CreateRecipePage />);

  // Wait for the ingredients to arrive from the pretend server
  await screen.findByRole('option', { name: 'Oats' });

  // Do what a creator would do
  await user.selectOptions(screen.getByLabelText('Ingredient'), 'Oats');
  await user.type(screen.getByLabelText('Quantity (g)'), '80');
  await user.click(screen.getByRole('button', { name: 'Add ingredient' }));

  // The ingredient should now be listed in the recipe
  const list = screen.getByRole('list', { name: 'Ingredients in this recipe' });
  expect(list).toHaveTextContent('Oats');
  expect(list).toHaveTextContent('80 g');
});