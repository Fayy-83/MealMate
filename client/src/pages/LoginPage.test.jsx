import { test, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import LoginPage from './LoginPage.jsx';
import { signIn, signUp } from '../lib/auth.js';

// A pretend version of our sign-in code (src/lib/auth.js), so these tests
// never make real accounts. Each test decides what it answers.
vi.mock('../lib/auth.js', () => ({
  signIn: vi.fn(),
  signUp: vi.fn(),
}));

const aoife = { id: 'user-1', email: 'aoife@example.com' };

// Opens the login page, with a stand-in home page to check we get sent there
function renderLoginPage() {
  render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<p>Home page</p>} />
      </Routes>
    </MemoryRouter>
  );
}

beforeEach(() => {
  vi.resetAllMocks();
});

test('signs in with the email and password typed in, then goes to the home page', async () => {
  signIn.mockResolvedValue({ user: aoife, error: null });
  const user = userEvent.setup();
  renderLoginPage();

  await user.type(screen.getByLabelText('Email'), 'aoife@example.com');
  await user.type(screen.getByLabelText('Password'), 'secret123');
  await user.click(screen.getByRole('button', { name: 'Sign in' }));

  expect(signIn).toHaveBeenCalledWith('aoife@example.com', 'secret123');
  expect(await screen.findByText('Home page')).toBeInTheDocument();
});

test('shows what went wrong and stays on the page when signing in fails', async () => {
  signIn.mockResolvedValue({ user: null, error: "That email and password don't match an account." });
  const user = userEvent.setup();
  renderLoginPage();

  await user.type(screen.getByLabelText('Email'), 'aoife@example.com');
  await user.type(screen.getByLabelText('Password'), 'wrong-password');
  await user.click(screen.getByRole('button', { name: 'Sign in' }));

  expect(await screen.findByRole('alert')).toHaveTextContent(
    "That email and password don't match an account."
  );
  expect(screen.queryByText('Home page')).not.toBeInTheDocument();
});

test('the Create account tab creates an account, then goes to the home page', async () => {
  signUp.mockResolvedValue({ user: aoife, needsConfirmation: false, error: null });
  const user = userEvent.setup();
  renderLoginPage();

  await user.click(screen.getByRole('tab', { name: 'Create account' }));
  expect(screen.getByRole('tab', { name: 'Create account' })).toHaveAttribute('aria-selected', 'true');

  await user.type(screen.getByLabelText('Email'), 'aoife@example.com');
  await user.type(screen.getByLabelText('Password'), 'secret123');
  await user.click(screen.getByRole('button', { name: 'Create account' }));

  expect(signUp).toHaveBeenCalledWith('aoife@example.com', 'secret123');
  expect(signIn).not.toHaveBeenCalled();
  expect(await screen.findByText('Home page')).toBeInTheDocument();
});

test('asks the person to check their email when Supabase wants them to confirm it', async () => {
  signUp.mockResolvedValue({ user: aoife, needsConfirmation: true, error: null });
  const user = userEvent.setup();
  renderLoginPage();

  await user.click(screen.getByRole('tab', { name: 'Create account' }));
  await user.type(screen.getByLabelText('Email'), 'aoife@example.com');
  await user.type(screen.getByLabelText('Password'), 'secret123');
  await user.click(screen.getByRole('button', { name: 'Create account' }));

  expect(await screen.findByRole('status')).toHaveTextContent(/check your email/i);
  expect(screen.queryByText('Home page')).not.toBeInTheDocument();
});

test('only offers email and password sign-in, since Google and password resets are not set up', () => {
  renderLoginPage();

  expect(screen.queryByRole('button', { name: /google/i })).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /forgot password/i })).not.toBeInTheDocument();
});
