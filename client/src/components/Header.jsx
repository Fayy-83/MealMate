import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useUser } from '../lib/useUser.js';
import { signOut } from '../lib/auth.js';
import {
  BookmarkIcon,
  CalendarIcon,
  HomeIcon,
  ListIcon,
  PlusIcon,
  SearchIcon,
  UserIcon,
} from './Icons.jsx';

// The bar along the top of every page and the sidebar down the left.
// - The top bar has the MM logo, a search box, and Sign in or Sign out
// - Searching goes to the home page with the search in the address, e.g. /?search=pasta,
//   and the home page picks it up from there
// - The sidebar links to each page. NavLink marks the page you're on as "active".
//   Saved, Plan and Profile only show when someone is signed in
export default function Header() {
  const user = useUser();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  async function handleSignOut() {
    await signOut();
    navigate('/');
  }

  function handleSearch(event) {
    event.preventDefault(); // stop the browser reloading the page
    const words = search.trim();
    navigate(words ? `/?search=${encodeURIComponent(words)}` : '/');
  }

  return (
    <>
      <header className="site-header">
        <h1 className="logo">
          <Link to="/" title="MealMate home">
            MM
          </Link>
        </h1>

        <form className="header-search" role="search" onSubmit={handleSearch}>
          <SearchIcon />
          <input
            type="search"
            aria-label="Search recipes"
            placeholder="Search recipes or ingredients"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </form>

        <div className="header-account">
          {user ? (
            <button type="button" className="nav-button" onClick={handleSignOut}>
              Sign out
            </button>
          ) : (
            <NavLink to="/login" className="nav-button">
              Sign in
            </NavLink>
          )}
        </div>
      </header>

      <nav className="sidebar" aria-label="Main">
        <NavLink to="/" end className="side-item">
          <HomeIcon />
          Home
        </NavLink>
        {user && (
          <NavLink to="/saved" className="side-item">
            <BookmarkIcon />
            Saved
          </NavLink>
        )}
        {user && (
          <NavLink to="/planner" className="side-item" title="Plan your week">
            <CalendarIcon />
            Plan
          </NavLink>
        )}
        <NavLink to="/shopping-list" className="side-item" title="Shopping list">
          <ListIcon />
          List
        </NavLink>
        <NavLink to="/recipes/new" className="side-item" title="Create a recipe">
          <PlusIcon />
          Create
        </NavLink>
        {user && (
          <NavLink to="/profile" className="side-item" title="Your profile">
            <UserIcon />
            Profile
          </NavLink>
        )}
      </nav>
    </>
  );
}
