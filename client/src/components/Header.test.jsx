import { test, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Header from './Header.jsx';
import { useUser } from '../lib/useUser.js';
import { signOut } from '../lib/auth.js';

// Pretend versions of "who is signed in" and "sign out",
// so each test can choose whether someone is signed in.
vi.mock('../lib/useUser.js', () => ({ useUser: vi.fn() }));
vi.mock('../lib/auth.js', () => ({ signOut: vi.fn() }));

// Shows the header on the create recipe page, with a stand-in home page
function renderHeader() {
  render(
    <MemoryRouter initialEntries={['/recipes/new']}>
      <Header />
      <Routes>
        <Route path="/" element={<p>Home page</p>} />
        <Route path="/recipes/new" element={<p>Create recipe page</p>} />
      </Routes>
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.resetAllMocks();
});

test('shows a Sign in link when nobody is signed in', () => {
  useUser.mockReturnValue(null);
  renderHeader();

  expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login');
  expect(screen.queryByRole('button', { name: 'Sign out' })).not.toBeInTheDocument();
  expect(screen.queryByRole('link', { name: 'Saved' })).not.toBeInTheDocument();
});

test('shows a link to the Saved page when someone is signed in', () => {
  useUser.mockReturnValue({ id: 'user-1', email: 'aoife@example.com' });
  renderHeader();

  expect(screen.getByRole('link', { name: 'Saved' })).toHaveAttribute('href', '/saved');
});

test('shows Sign out when someone is signed in, and signs them out', async () => {
  useUser.mockReturnValue({ id: 'user-1', email: 'aoife@example.com' });
  signOut.mockResolvedValue({ error: null });
  const user = userEvent.setup();
  renderHeader();

  expect(screen.queryByRole('link', { name: 'Sign in' })).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Sign out' }));

  expect(signOut).toHaveBeenCalled();
  expect(await screen.findByText('Home page')).toBeInTheDocument();
});
