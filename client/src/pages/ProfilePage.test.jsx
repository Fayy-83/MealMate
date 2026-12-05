import { test, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import ProfilePage from './ProfilePage.jsx';
import { useUser } from '../lib/useUser.js';
import { getProfile, updateProfile } from '../lib/profile.js';
import { getSavedRecipeIds } from '../lib/savedRecipes.js';

// Pretend versions of who is signed in, their profile and their saved recipes
vi.mock('../lib/useUser.js', () => ({ useUser: vi.fn() }));
vi.mock('../lib/profile.js', () => ({
  getProfile: vi.fn(),
  updateProfile: vi.fn(),
  MAX_NAME_LENGTH: 60,
}));
vi.mock('../lib/savedRecipes.js', () => ({ getSavedRecipeIds: vi.fn() }));

const aoife = { id: 'user-1', email: 'aoife@example.com' };

// Recipes in the shape GET /api/recipes sends back. Two were added by Aoife.
function recipe(id, title, authorId) {
  return {
    id,
    title,
    description: '',
    author_id: authorId,
    cook_time_minutes: 20,
    pricePerServing: 1.5,
    perServing: { calories: 400, protein: 20, carbs: 50, fat: 10 },
  };
}
const allRecipes = [
  recipe(1, 'Chicken stir-fry with rice', null),
  recipe(5, 'Banana porridge', 'user-1'),
  recipe(6, 'Lentil soup', 'someone-else'),
  recipe(7, 'Egg wrap', 'user-1'),
];

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({ ok: true, status: 200, json: async () => allRecipes }))
  );
  getProfile.mockResolvedValue({
    profile: { display_name: 'Aoife', bio: 'I cook on a budget.' },
    error: null,
  });
  getSavedRecipeIds.mockResolvedValue({ ids: [1, 6, 7], error: null });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function renderProfilePage() {
  render(
    <MemoryRouter>
      <ProfilePage />
    </MemoryRouter>
  );
}

test('asks people to sign in when nobody is signed in', () => {
  useUser.mockReturnValue(null);
  renderProfilePage();

  expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login');
  expect(getProfile).not.toHaveBeenCalled();
});

test("shows the person's name, email, bio and counts, and the recipes they added", async () => {
  useUser.mockReturnValue(aoife);
  renderProfilePage();

  expect(await screen.findByRole('heading', { name: 'Aoife' })).toBeInTheDocument();
  expect(getProfile).toHaveBeenCalledWith('user-1');
  expect(screen.getByText('aoife@example.com')).toBeInTheDocument();
  expect(screen.getByText('I cook on a budget.')).toBeInTheDocument();

  // 2 recipes added by Aoife, 3 saved
  expect(await screen.findByText('2 recipes')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /3 saved/ })).toHaveAttribute('href', '/saved');

  const myRecipes = screen.getByRole('region', { name: 'My recipes' });
  const titles = within(myRecipes).getAllByRole('heading', { level: 3 });
  expect(titles.map((title) => title.textContent)).toEqual(['Banana porridge', 'Egg wrap']);
});

test('uses the start of the email as the name when no name has been set', async () => {
  useUser.mockReturnValue(aoife);
  getProfile.mockResolvedValue({ profile: { display_name: null, bio: null }, error: null });
  renderProfilePage();

  expect(await screen.findByRole('heading', { name: 'aoife' })).toBeInTheDocument();
});

test('points people to the create page when they have not added any recipes', async () => {
  useUser.mockReturnValue({ id: 'user-2', email: 'sam@example.com' });
  renderProfilePage();

  expect(await screen.findByText(/haven't added any recipes yet/)).toBeInTheDocument();
  expect(screen.getAllByRole('link', { name: /add a recipe/i })[0]).toHaveAttribute(
    'href',
    '/recipes/new'
  );
});

test('edits and saves the name and bio', async () => {
  useUser.mockReturnValue(aoife);
  updateProfile.mockResolvedValue({ error: null });
  const user = userEvent.setup();
  renderProfilePage();

  await user.click(await screen.findByRole('button', { name: 'Edit profile' }));
  const dialog = screen.getByRole('dialog', { name: 'Edit profile' });
  await user.clear(within(dialog).getByLabelText('Name'));
  await user.type(within(dialog).getByLabelText('Name'), 'Aoife M');
  await user.clear(within(dialog).getByLabelText('Bio'));
  await user.type(within(dialog).getByLabelText('Bio'), 'Student, cooking for one.');
  await user.click(within(dialog).getByRole('button', { name: 'Save changes' }));

  expect(updateProfile).toHaveBeenCalledWith('user-1', {
    name: 'Aoife M',
    bio: 'Student, cooking for one.',
  });
  expect(await screen.findByRole('heading', { name: 'Aoife M' })).toBeInTheDocument();
  expect(screen.getByText('Student, cooking for one.')).toBeInTheDocument();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

test('keeps the edit box open and says what went wrong when saving fails', async () => {
  useUser.mockReturnValue(aoife);
  updateProfile.mockResolvedValue({
    error: "Your profile didn't save. Check your connection and try again.",
  });
  const user = userEvent.setup();
  renderProfilePage();

  await user.click(await screen.findByRole('button', { name: 'Edit profile' }));
  const dialog = screen.getByRole('dialog', { name: 'Edit profile' });
  await user.click(within(dialog).getByRole('button', { name: 'Save changes' }));

  expect(await within(dialog).findByRole('alert')).toHaveTextContent("didn't save");
  expect(screen.getByRole('heading', { name: 'Aoife' })).toBeInTheDocument();
});

test('closes the edit box without saving when Cancel is clicked', async () => {
  useUser.mockReturnValue(aoife);
  const user = userEvent.setup();
  renderProfilePage();

  await user.click(await screen.findByRole('button', { name: 'Edit profile' }));
  await user.click(screen.getByRole('button', { name: 'Cancel' }));

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(updateProfile).not.toHaveBeenCalled();
});
