import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import RecipeCard from '../components/RecipeCard.jsx';
import './HomePage.css';
import { sortRecipes, SORT_OPTIONS } from '../lib/sortRecipes.js';

// Builds the address to ask the server for, e.g.
// /api/recipes?search=chicken&maxPrice=3&highProtein=true
// Filters that are left empty aren't sent.
function recipesAddress(filters) {
  const params = new URLSearchParams();
  if (filters.search.trim()) params.append('search', filters.search.trim());
  if (filters.maxPrice !== '') params.append('maxPrice', filters.maxPrice);
  if (filters.maxCookTime !== '') params.append('maxCookTime', filters.maxCookTime);
  if (filters.highProtein) params.append('highProtein', 'true');
  if (filters.lowCalorie) params.append('lowCalorie', 'true');
  if (filters.ingredients.length > 0) params.append('ingredients', filters.ingredients.join(','));

  const query = params.toString();
  return query ? `/api/recipes?${query}` : '/api/recipes';
}

// The home page: a search bar with filters, and the recipes that match
export default function HomePage() {
  // A search from the box in the header arrives in the page's address, e.g. /?search=pasta
  const [searchParams] = useSearchParams();
  const headerSearch = searchParams.get('search') ?? '';

  // What's typed or ticked in the search form
  const [filters, setFilters] = useState({
    search: headerSearch,
    maxPrice: '',
    maxCookTime: '',
    highProtein: false,
    lowCalorie: false,
    ingredients: [],
  });

  // The address the recipes were last fetched from. Changing it fetches again.
  const [address, setAddress] = useState(() => recipesAddress(filters));

  const [recipes, setRecipes] = useState([]);
  const [status, setStatus] = useState('loading'); // 'loading', 'ready' or 'error'
  const [sortBy, setSortBy] = useState('match'); // how the results are sorted (see sortRecipes.js)

  // If someone searches from the header while already on this page, the address
  // changes but the page stays open, so put the new search in and fetch again.
  const [lastHeaderSearch, setLastHeaderSearch] = useState(headerSearch);
  if (headerSearch !== lastHeaderSearch) {
    setLastHeaderSearch(headerSearch);
    const newFilters = { ...filters, search: headerSearch };
    setFilters(newFilters);
    const newAddress = recipesAddress(newFilters);
    if (newAddress !== address) {
      setStatus('loading');
      setAddress(newAddress);
    }
  }

  // Fetch the recipes when the page opens, and again after each new search
  useEffect(() => {
    let ignore = false; // set when a newer search starts, so an old answer is ignored

    fetch(address)
      .then((res) => {
        if (!res.ok) throw new Error(`Server replied ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (ignore) return;
        setRecipes(data);
        setStatus('ready');
      })
      .catch(() => {
        if (!ignore) setStatus('error');
      });

    return () => {
      ignore = true;
    };
  }, [address]);

  // The ingredients the user can choose from, loaded once when the page opens.
  // If they can't be loaded, the checkboxes just don't appear. The recipes still work.
  const [ingredientList, setIngredientList] = useState([]);

  useEffect(() => {
    fetch('/api/ingredients')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setIngredientList(data))
      .catch(() => {});
  }, []);

  // Tick adds the ingredient's id to the list, untick takes it out
  function handleIngredientChange(event) {
    const id = Number(event.target.value);
    const chosen = event.target.checked
      ? [...filters.ingredients, id]
      : filters.ingredients.filter((item) => item !== id);
    setFilters({ ...filters, ingredients: chosen });
  }

  // Update one box in the form. Checkboxes use "checked" instead of "value".
  function handleChange(event) {
    const { name, type, checked, value } = event.target;
    setFilters({ ...filters, [name]: type === 'checkbox' ? checked : value });
  }

  function handleSubmit(event) {
    event.preventDefault(); // stop the browser reloading the page

    const newAddress = recipesAddress(filters);
    if (newAddress !== address) {
      setStatus('loading');
      setAddress(newAddress);
    }
  }

  return (
    <section className="home">
      <div className="home-intro">
        <h2 className="home-title">Find something to cook</h2>
        <p className="home-subtitle">Every recipe shows what it costs and its macros per serving.</p>
      </div>

      <form className="search-form" role="search" onSubmit={handleSubmit}>
        <div className="search-field search-field-text">
          <label htmlFor="search">Search recipes or ingredients</label>
          <input
            id="search"
            className="input"
            name="search"
            type="search"
            placeholder="e.g. chicken, pasta, oats"
            value={filters.search}
            onChange={handleChange}
          />
        </div>

        <div className="search-field search-field-price">
          <label htmlFor="maxPrice">Max price per serving (€)</label>
          <input
            id="maxPrice"
            className="input"
            name="maxPrice"
            type="number"
            min="0"
            step="0.5"
            inputMode="decimal"
            value={filters.maxPrice}
            onChange={handleChange}
          />
        </div>
        
        <div className="search-field search-field-time">
          <label htmlFor="maxCookTime">Max cook time (minutes)</label>
          <input
            id="maxCookTime"
            className="input"
            name="maxCookTime"
            type="number"
            min="0"
            step="5"
            inputMode="numeric"
            value={filters.maxCookTime}
            onChange={handleChange}
          />
        </div>
       
        <button type="submit" className="button search-button">
          Search
        </button>

        <div className="search-checks">
          <label className="check">
            <input
              type="checkbox"
              name="highProtein"
              checked={filters.highProtein}
              onChange={handleChange}
            />
            High protein (30 g or more)
          </label>
          <label className="check">
            <input
              type="checkbox"
              name="lowCalorie"
              checked={filters.lowCalorie}
              onChange={handleChange}
            />
            Low calorie (500 kcal or less)
          </label>
        </div>
      
         {ingredientList.length > 0 && (
          <fieldset className="search-ingredients">
            <legend>Ingredients I have</legend>
            {ingredientList.map((ingredient) => (
              <label className="check" key={ingredient.id}>
                <input
                  type="checkbox"
                  value={ingredient.id}
                  checked={filters.ingredients.includes(ingredient.id)}
                  onChange={handleIngredientChange}
                />
                {ingredient.name}
              </label>
            ))}
          </fieldset>
        )}
      </form>

      {status === 'loading' && (
        <p className="home-status" role="status">
          Loading recipes…
        </p>
      )}

      {status === 'error' && (
        <p className="home-status home-error" role="alert">
          Recipes couldn't be loaded. Refresh the page to try again.
        </p>
      )}

      {status === 'ready' && recipes.length === 0 && (
        <p className="home-status">No recipes match. Try another word or remove a filter.</p>
      )}

      {status === 'ready' && recipes.length > 0 && (
        <>
          <div className="home-results-bar">
            <p className="home-count">
              {recipes.length} {recipes.length === 1 ? 'recipe' : 'recipes'}
            </p>
            <label className="home-sort">
              Sort by
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <ul className="recipe-list">
            {sortRecipes(recipes, sortBy).map((recipe) => (
              <li key={recipe.id}>
                <RecipeCard recipe={recipe} />
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
