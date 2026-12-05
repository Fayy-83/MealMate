import { test, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import RecipeCard from './RecipeCard.jsx';

// A recipe in the shape GET /api/recipes sends back
const stirFry = {
  id: 1,
  title: 'Chicken stir-fry with rice',
  description: 'A quick, high-protein dinner.',
  cook_time_minutes: 25,
  servings: 2,
  pricePerServing: 2.34,
  perServing: { calories: 586, protein: 43.9, carbs: 60.2, fat: 9.1 },
  ingredients: [
    { name: 'Chicken breast', quantity_g: 300 },
    { name: 'White rice (dry)', quantity_g: 150 },
    { name: 'Broccoli', quantity_g: 200 },
    { name: 'Onion', quantity_g: 100 },
    { name: 'Soy sauce', quantity_g: 30 },
  ],
};

function renderCard(recipe) {
  render(
    <MemoryRouter>
      <RecipeCard recipe={recipe} />
    </MemoryRouter>
  );
}

test('links to the recipe\'s own page', () => {
  renderCard(stirFry);

  expect(screen.getByRole('link', { name: 'Chicken stir-fry with rice' })).toHaveAttribute(
    'href',
    '/recipes/1'
  );
});

test('shows the price per serving, time, servings and macros', () => {
  renderCard(stirFry);

  expect(screen.getByText('€2.34')).toBeInTheDocument();
  expect(screen.getByText(/per serving/)).toBeInTheDocument();
  expect(screen.getByText('25 minutes')).toBeInTheDocument();
  expect(screen.getByText('Serves 2')).toBeInTheDocument();
  expect(screen.getByText('586 kcal')).toBeInTheDocument();
  expect(screen.getByText('43.9 g protein')).toBeInTheDocument();
});

test('lists the first 4 ingredients, then says how many more there are', () => {
  renderCard(stirFry);

  expect(screen.getByText('Chicken breast')).toBeInTheDocument();
  expect(screen.getByText('Onion')).toBeInTheDocument();
  expect(screen.queryByText('Soy sauce')).not.toBeInTheDocument();
  expect(screen.getByText('+ 1 more')).toBeInTheDocument();
});

test('shows nothing made up, like reviews or a "Delicious" tag on every recipe', () => {
  renderCard(stirFry);

  expect(screen.queryByText(/reviews/i)).not.toBeInTheDocument();
  expect(screen.queryByText('Delicious')).not.toBeInTheDocument();
});

test('still shows the card when a recipe comes without its ingredient list', () => {
  const { ingredients, ...withoutIngredients } = stirFry;
  renderCard(withoutIngredients);

  expect(ingredients).toHaveLength(5);
  expect(screen.getByRole('link', { name: 'Chicken stir-fry with rice' })).toBeInTheDocument();
  expect(screen.queryByText('Ingredient list')).not.toBeInTheDocument();
});
