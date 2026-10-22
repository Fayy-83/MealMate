import { Link } from 'react-router-dom';

// The header from Anjitha's index.html, turned into a React component.
// Two differences from plain HTML:
// - class becomes className
// - links to our own pages use <Link to="..."> instead of <a href="...">
export default function Header() {
  return (
    <header>
      <h1 className="logo">ReciMe</h1>

      <nav>
        <Link to="/">Home</Link>
        <Link to="/login">Sign in</Link>
      </nav>
    </header>
  );
}
