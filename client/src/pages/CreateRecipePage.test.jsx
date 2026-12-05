import { test, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CreateRecipePage from './CreateRecipePage.jsx';
import { getAccessToken } from '../lib/auth.js';

// A pretend version of our sign-in code. Nobody is signed in unless a test says so.
vi.mock('../lib/auth.js', () => ({ getAccessToken: vi.fn() }));

// A pretend server, so tests never talk to the real one (or Supabase).
// The page will ask for the ingredient list when it opens.
beforeEach(() => {
  getAccessToken.mockResolvedValue(null);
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

test('creates the recipe and shows its price and macros', async () => {
  // What the pretend server sends back after creating the recipe.
  // Same shape as the real POST /api/recipes response.
  const createdRecipe = {
    id: 7,
    title: 'Porridge',
    description: 'Warm breakfast',
    instructions: 'Simmer the oats.',
    servings: 2,
    cook_time_minutes: 10,
    ingredients: [{ name: 'Oats', quantity_g: 80 }],
    totalPrice: 3.5,
    pricePerServing: 1.75,
    perServing: { calories: 300, protein: 10.5, carbs: 40.2, fat: 6.2 },
  };

  // The pretend server answers differently depending on the address
  fetch.mockImplementation(async (url) => {
    if (url === '/api/recipes') {
      return { ok: true, status: 201, json: async () => createdRecipe };
    }
    return {
      ok: true,
      status: 200,
      json: async () => [
        { id: 1, name: 'Oats' },
        { id: 2, name: 'Milk' },
      ],
    };
  });

  const user = userEvent.setup();
  render(<CreateRecipePage />);
  await screen.findByRole('option', { name: 'Oats' });

  // Fill in the form like a creator would
  await user.type(screen.getByLabelText('Title'), 'Porridge');
  await user.type(screen.getByLabelText('Description'), 'Warm breakfast');
  await user.type(screen.getByLabelText('Instructions'), 'Simmer the oats.');
  await user.type(screen.getByLabelText('Servings'), '2');
  await user.type(screen.getByLabelText('Cook time (minutes)'), '10');
  await user.selectOptions(screen.getByLabelText('Ingredient'), 'Oats');
  await user.type(screen.getByLabelText('Quantity (g)'), '80');
  await user.click(screen.getByRole('button', { name: 'Add ingredient' }));
  await user.click(screen.getByRole('button', { name: 'Create recipe' }));

  // The page should send the recipe to the server, in the shape it expects
  const recipeCall = fetch.mock.calls.find(([url]) => url === '/api/recipes');
  expect(recipeCall).toBeDefined();
  const [, options] = recipeCall;
  expect(options.method).toBe('POST');
  expect(options.headers).toEqual({ 'Content-Type': 'application/json' });
  expect(JSON.parse(options.body)).toEqual({
    title: 'Porridge',
    description: 'Warm breakfast',
    instructions: 'Simmer the oats.',
    servings: 2,
    cook_time_minutes: 10,
    ingredients: [{ ingredient_id: 1, quantity_g: 80 }],
  });

  // The creator should see what the server worked out, without entering it
  expect(await screen.findByText('Total price: €3.50')).toBeInTheDocument();
  expect(screen.getByText('Price per serving: €1.75')).toBeInTheDocument();
  expect(screen.getByText('Calories: 300 kcal')).toBeInTheDocument();
  expect(screen.getByText('Protein: 10.5 g')).toBeInTheDocument();
  expect(screen.getByText('Carbs: 40.2 g')).toBeInTheDocument();
  expect(screen.getByText('Fat: 6.2 g')).toBeInTheDocument();
});

test('shows the problems the server finds with the recipe', async () => {
  // The pretend server rejects the recipe, like the real one does (status 400)
  fetch.mockImplementation(async (url) => {
    if (url === '/api/recipes') {
      return {
        ok: false,
        status: 400,
        json: async () => ({
          errors: ['Title is required', 'Add at least one ingredient'],
        }),
      };
    }
    return {
      ok: true,
      status: 200,
      json: async () => [
        { id: 1, name: 'Oats' },
        { id: 2, name: 'Milk' },
      ],
    };
  });

  const user = userEvent.setup();
  render(<CreateRecipePage />);
  await screen.findByRole('option', { name: 'Oats' });

  // Submit without filling anything in
  await user.click(screen.getByRole('button', { name: 'Create recipe' }));

  // Each problem should be shown to the creator
  expect(await screen.findByText('Title is required')).toBeInTheDocument();
  expect(screen.getByText('Add at least one ingredient')).toBeInTheDocument();

  // And no price should be shown, because nothing was created
  expect(screen.queryByText(/Total price/)).not.toBeInTheDocument();
});

test('leaves out cook time when the box is empty, since it is optional', async () => {
  fetch.mockImplementation(async (url) => {
    if (url === '/api/recipes') {
      return {
        ok: true,
        status: 201,
        json: async () => ({
          id: 8,
          title: 'Toast',
          totalPrice: 0.4,
          pricePerServing: 0.4,
          perServing: { calories: 150, protein: 5, carbs: 28, fat: 2 },
        }),
      };
    }
    return {
      ok: true,
      status: 200,
      json: async () => [
        { id: 1, name: 'Oats' },
        { id: 2, name: 'Milk' },
      ],
    };
  });

  const user = userEvent.setup();
  render(<CreateRecipePage />);
  await screen.findByRole('option', { name: 'Oats' });

  // Fill in what's needed, but leave Cook time empty
  await user.type(screen.getByLabelText('Title'), 'Toast');
  await user.type(screen.getByLabelText('Instructions'), 'Toast the bread.');
  await user.type(screen.getByLabelText('Servings'), '1');
  await user.click(screen.getByRole('button', { name: 'Create recipe' }));

  // The request should not include a cook time at all
  const recipeCall = fetch.mock.calls.find(([url]) => url === '/api/recipes');
  const [, options] = recipeCall;
  expect(JSON.parse(options.body)).not.toHaveProperty('cook_time_minutes');
});

test('shows a friendly message when the server has a problem saving', async () => {
  // The pretend server fails, like the real one does when the database is down
  fetch.mockImplementation(async (url) => {
    if (url === '/api/recipes') {
      return {
        ok: false,
        status: 500,
        json: async () => ({ error: 'TypeError: fetch failed' }),
      };
    }
    return {
      ok: true,
      status: 200,
      json: async () => [
        { id: 1, name: 'Oats' },
        { id: 2, name: 'Milk' },
      ],
    };
  });

  const user = userEvent.setup();
  render(<CreateRecipePage />);
  await screen.findByRole('option', { name: 'Oats' });

  await user.click(screen.getByRole('button', { name: 'Create recipe' }));

  // A message the creator can understand
  expect(
    await screen.findByText('Something went wrong saving your recipe. Please try again.'),
  ).toBeInTheDocument();

  // Not the technical message, and no price, because nothing was saved
  expect(screen.queryByText('TypeError: fetch failed')).not.toBeInTheDocument();
  expect(screen.queryByText(/Total price/)).not.toBeInTheDocument();
});

test('shows a friendly message when the server cannot be reached', async () => {
  // Like when the Express server isn't running: the reply has no JSON in it
  fetch.mockImplementation(async (url) => {
    if (url === '/api/recipes') {
      return {
        ok: false,
        status: 500,
        json: async () => {
          throw new SyntaxError('Unexpected end of JSON input');
        },
      };
    }
    return {
      ok: true,
      status: 200,
      json: async () => [
        { id: 1, name: 'Oats' },
        { id: 2, name: 'Milk' },
      ],
    };
  });

  const user = userEvent.setup();
  render(<CreateRecipePage />);
  await screen.findByRole('option', { name: 'Oats' });

  await user.click(screen.getByRole('button', { name: 'Create recipe' }));

  expect(
    await screen.findByText('Something went wrong saving your recipe. Please try again.'),
  ).toBeInTheDocument();
});
test('sends the photo link when one is given', async () => {
  fetch.mockImplementation(async (url) => {
    if (url === '/api/recipes') {
      return {
        ok: true,
        status: 201,
        json: async () => ({
          id: 9,
          title: 'Toast',
          totalPrice: 0.4,
          pricePerServing: 0.4,
          perServing: { calories: 150, protein: 5, carbs: 28, fat: 2 },
        }),
      };
    }
    return {
      ok: true,
      status: 200,
      json: async () => [
        { id: 1, name: 'Oats' },
        { id: 2, name: 'Milk' },
      ],
    };
  });

  const user = userEvent.setup();
  render(<CreateRecipePage />);
  await screen.findByRole('option', { name: 'Oats' });

  await user.type(screen.getByLabelText('Title'), 'Toast');
  await user.type(screen.getByLabelText('Photo link (optional)'), 'https://images.example.com/toast.jpg');
  await user.type(screen.getByLabelText('Instructions'), 'Toast the bread.');
  await user.type(screen.getByLabelText('Servings'), '1');
  await user.click(screen.getByRole('button', { name: 'Create recipe' }));

  const recipeCall = fetch.mock.calls.find(([url]) => url === '/api/recipes');
  const [, options] = recipeCall;
  expect(JSON.parse(options.body).image_url).toBe('https://images.example.com/toast.jpg');
});

test("sends the signed-in person's token, so the recipe is linked to them", async () => {
  getAccessToken.mockResolvedValue('token-123');
  fetch.mockImplementation(async (url) => {
    if (url === '/api/recipes') {
      return {
        ok: true,
        status: 201,
        json: async () => ({
          id: 10,
          title: 'Toast',
          totalPrice: 0.4,
          pricePerServing: 0.4,
          perServing: { calories: 150, protein: 5, carbs: 28, fat: 2 },
        }),
      };
    }
    return {
      ok: true,
      status: 200,
      json: async () => [
        { id: 1, name: 'Oats' },
        { id: 2, name: 'Milk' },
      ],
    };
  });

  const user = userEvent.setup();
  render(<CreateRecipePage />);
  await screen.findByRole('option', { name: 'Oats' });

  await user.type(screen.getByLabelText('Title'), 'Toast');
  await user.type(screen.getByLabelText('Instructions'), 'Toast the bread.');
  await user.type(screen.getByLabelText('Servings'), '1');
  await user.click(screen.getByRole('button', { name: 'Create recipe' }));

  const [, options] = fetch.mock.calls.find(([url]) => url === '/api/recipes');
  expect(options.headers.Authorization).toBe('Bearer token-123');
});

// A recipe to edit, in the shape GET /api/recipes/:id sends back
const toastRecipe = {
  id: 9,
  title: 'Toast',
  description: 'Quick.',
  instructions: 'Toast the bread.',
  servings: 1,
  cook_time_minutes: 5,
  image_url: null,
  ingredients: [{ id: 1, name: 'Oats', quantity_g: 60 }],
};

test('opens with the recipe filled in when editing', async () => {
  render(<CreateRecipePage recipeToEdit={toastRecipe} onSaved={vi.fn()} />);

  expect(screen.getByRole('heading', { name: 'Edit recipe' })).toBeInTheDocument();
  expect(screen.getByLabelText('Title')).toHaveValue('Toast');
  expect(screen.getByLabelText('Servings')).toHaveValue(1);
  expect(screen.getByText('Oats: 60 g')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Save changes' })).toBeInTheDocument();
  await screen.findByRole('option', { name: 'Oats' }); // let the ingredient list finish loading
});

test('saves the changes with PUT and hands back the saved recipe', async () => {
  getAccessToken.mockResolvedValue('token-123');
  const saved = { ...toastRecipe, title: 'Cinnamon toast' };
  fetch.mockImplementation(async (url) => {
    if (url === '/api/recipes/9') return { ok: true, status: 200, json: async () => saved };
    return {
      ok: true,
      status: 200,
      json: async () => [
        { id: 1, name: 'Oats' },
        { id: 2, name: 'Milk' },
      ],
    };
  });
  const onSaved = vi.fn();
  const user = userEvent.setup();
  render(<CreateRecipePage recipeToEdit={toastRecipe} onSaved={onSaved} />);
  await screen.findByRole('option', { name: 'Oats' });

  await user.clear(screen.getByLabelText('Title'));
  await user.type(screen.getByLabelText('Title'), 'Cinnamon toast');
  await user.click(screen.getByRole('button', { name: 'Save changes' }));

  const [, options] = fetch.mock.calls.find(([url]) => url === '/api/recipes/9');
  expect(options.method).toBe('PUT');
  expect(options.headers.Authorization).toBe('Bearer token-123');
  expect(JSON.parse(options.body)).toMatchObject({
    title: 'Cinnamon toast',
    servings: 1,
    cook_time_minutes: 5,
    ingredients: [{ ingredient_id: 1, quantity_g: 60 }],
  });
  expect(onSaved).toHaveBeenCalledWith(saved);
});

test("shows the server's reason when it won't save the changes", async () => {
  fetch.mockImplementation(async (url) => {
    if (url === '/api/recipes/9') {
      return {
        ok: false,
        status: 403,
        json: async () => ({ error: 'You can only change recipes you added.' }),
      };
    }
    return { ok: true, status: 200, json: async () => [{ id: 1, name: 'Oats' }] };
  });
  const onSaved = vi.fn();
  const user = userEvent.setup();
  render(<CreateRecipePage recipeToEdit={toastRecipe} onSaved={onSaved} />);
  await screen.findByRole('option', { name: 'Oats' });

  await user.click(screen.getByRole('button', { name: 'Save changes' }));

  expect(await screen.findByRole('alert')).toHaveTextContent('You can only change recipes you added.');
  expect(onSaved).not.toHaveBeenCalled();
});

test('takes an ingredient back out of the recipe', async () => {
  const user = userEvent.setup();
  render(<CreateRecipePage recipeToEdit={toastRecipe} onSaved={vi.fn()} />);
  await screen.findByRole('option', { name: 'Oats' });

  await user.click(screen.getByRole('button', { name: 'Remove Oats' }));

  expect(screen.queryByText('Oats: 60 g')).not.toBeInTheDocument();
});
