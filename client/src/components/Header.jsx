import { Link, NavLink } from 'react-router-dom';

// The header at the top of every page.
// - Links to our own pages use <Link to="..."> instead of <a href="...">
// - NavLink is a Link that also marks the page you're on, so it can be underlined
export default function Header() {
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
        <NavLink to="/login" className="nav-button">
          Sign in
        </NavLink>
      </nav>
    </header>
  );
}
