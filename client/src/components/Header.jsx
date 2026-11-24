import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useUser } from '../lib/useUser.js';
import { signOut } from '../lib/auth.js';

// The header at the top of every page.
// - Links to our own pages use <Link to="..."> instead of <a href="...">
// - NavLink is a Link that also marks the page you're on, so it can be underlined
// - It shows Sign in or Sign out, depending on whether someone is signed in,
//   and a link to their Saved recipes when they are
export default function Header() {
  const user = useUser();
  const navigate = useNavigate();

  async function handleSignOut() {
    await signOut();
    navigate('/');
  }

  return (
    <header className="site-header">
      <h1 className="logo">
        <Link to="/">MealMate</Link>
      </h1>

      <nav aria-label="Main">
        <NavLink to="/" end>
          Home
        </NavLink>
        <NavLink to="/recipes/new">Create recipe</NavLink>
        <NavLink to="/shopping-list">Shopping list</NavLink>
        {user && <NavLink to="/saved">Saved</NavLink>}
        {user ? (
          <button type="button" className="nav-button" onClick={handleSignOut}>
            Sign out
          </button>
        ) : (
          <NavLink to="/login" className="nav-button">
            Sign in
          </NavLink>
        )}
      </nav>
    </header>
  );
}
