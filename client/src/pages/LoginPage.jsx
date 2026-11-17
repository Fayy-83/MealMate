import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signIn, signUp } from '../lib/auth.js';
import './LoginPage.css';

export default function LoginPage() {
  // 'sign-in' or 'create-account', depending on which tab is picked
  const [mode, setMode] = useState('sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const creatingAccount = mode === 'create-account';

  function pickTab(newMode) {
    setMode(newMode);
    setError('');
    setMessage('');
  }

  async function handleSubmit(event) {
    event.preventDefault(); // stop the browser reloading the page
    setError('');
    setMessage('');
    setBusy(true);

    const result = creatingAccount
      ? await signUp(email, password)
      : await signIn(email, password);

    setBusy(false);
    if (result.error) {
      setError(result.error);
    } else if (result.needsConfirmation) {
      setMessage('Account created. Check your email for a link to finish setting it up.');
    } else {
      navigate('/');
    }
  }

  let buttonText = creatingAccount ? 'Create account' : 'Sign in';
  if (busy) buttonText = creatingAccount ? 'Creating account…' : 'Signing in…';

  return (
    <div className="login-page">
      <section className="food-panel">
        <img
          className="food-photo"
          src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1200&q=85"
          alt="A colourful fresh salad"
        />

        <div className="pick-card">
          <p className="recipe-label">TODAY'S PICK</p>
          <h2>Sunset citrus salad</h2>
          <p className="recipe-meta">
            ◷ 20 min&emsp;♧ Serves 4&emsp;♨ Easy
          </p>
          <ul>
            <li>Ripe cherry tomatoes</li>
            <li>Blood orange slices</li>
            <li>Crumbled feta & basil</li>
          </ul>
        </div>
      </section>

      <section className="login-panel">
        <div className="brand-icon">♧</div>
        <p className="welcome-label">WELCOME TO MEALMATE</p>

        <h1>
          Welcome to your <span>recipe box</span>
        </h1>

        <p className="intro">
          Save the dishes you love, plan what to cook,
          and share them with friends.
        </p>

        <div className="login-card">
          <div className="tab-row" role="tablist">
            <button
              className={creatingAccount ? 'tab' : 'tab active'}
              type="button"
              role="tab"
              aria-selected={!creatingAccount}
              onClick={() => pickTab('sign-in')}
            >
              Sign in
            </button>
            <button
              className={creatingAccount ? 'tab active' : 'tab'}
              type="button"
              role="tab"
              aria-selected={creatingAccount}
              onClick={() => pickTab('create-account')}
            >
              Create account
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              placeholder="you@kitchen.com"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />

            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="••••••••"
              autoComplete={creatingAccount ? 'new-password' : 'current-password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />

            <button className="forgot-button" type="button">
              Forgot password?
            </button>

            {error && (
              <p className="form-message form-error" role="alert">
                {error}
              </p>
            )}
            {message && (
              <p className="form-message" role="status">
                {message}
              </p>
            )}

            <button className="sign-in-button" type="submit" disabled={busy}>
              {buttonText}
            </button>
          </form>

          <div className="or-row">
            <span />or<span />
          </div>

          <button className="google-button" type="button">
            <span className="google-g">G</span>
            Continue with Google
          </button>
        </div>

        <p className="footer-note">
          Cook something colourful today.
        </p>
      </section>
    </div>
  );
}
