import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import RecipeCard from '../components/RecipeCard.jsx';
import { useUser } from '../lib/useUser.js';
import { getSavedRecipeIds } from '../lib/savedRecipes.js';
import './SavedPage.css';

const LOAD_ERROR = "Your saved recipes couldn't be loaded. Refresh the page to try again.";

// The Saved page (/saved): the recipes the signed-in person has saved, newest first.
// Which recipes they saved comes from Supabase, and the recipes themselves
// (with their prices and macros) come from our server, like on the home page.
export default function SavedPage() {
  const user = useUser();
  const userId = user?.id;

  const [recipes, setRecipes] = useState([]);
  const [status, setStatus] = useState('loading'); // 'loading', 'ready' or 'error'
  const [error, setError] = useState('');

  useEffect(() => {
    if (!userId) return;
    let ignore = false; // set if the page closes before the answers arrive

    async function loadSavedRecipes() {
      const saved = await getSavedRecipeIds(userId);
      if (ignore) return;
      if (saved.error) {
        setError(saved.error);
        setStatus('error');
        return;
      }

      try {
        const res = await fetch('/api/recipes');
        if (!res.ok) throw new Error(`Server replied ${res.status}`);
        const allRecipes = await res.json();
        if (ignore) return;

        // Put them in the order they were saved, leaving out any recipe that's since been deleted
        const savedRecipes = saved.ids
          .map((id) => allRecipes.find((recipe) => recipe.id === id))
          .filter(Boolean);
        setRecipes(savedRecipes);
        setStatus('ready');
      } catch {
        if (!ignore) {
          setError(LOAD_ERROR);
          setStatus('error');
        }
      }
    }

    loadSavedRecipes();
    return () => {
      ignore = true;
    };
  }, [userId]);

  return (
    <section className="saved">
      <div className="saved-intro">
        <h2 className="saved-title">Saved recipes</h2>
        <p className="saved-subtitle">The recipes you've saved, newest first.</p>
      </div>

      {user === null && (
        <p className="saved-status">
          <Link to="/login">Sign in</Link> to see the recipes you've saved.
        </p>
      )}

      {user && status === 'loading' && (
        <p className="saved-status" role="status">
          Loading your saved recipes…
        </p>
      )}

      {user && status === 'error' && (
        <p className="saved-status saved-error" role="alert">
          {error}
        </p>
      )}

      {user && status === 'ready' && recipes.length === 0 && (
        <>
          <p className="saved-status">
            You haven't saved any recipes yet. Open a recipe and click Save recipe to keep it
            here.
          </p>
          <Link to="/" className="button saved-browse">
            Find something to cook
          </Link>
        </>
      )}

      {user && status === 'ready' && recipes.length > 0 && (
        <>
          <p className="saved-count">
            {recipes.length} saved {recipes.length === 1 ? 'recipe' : 'recipes'}
          </p>
          {/* recipe-list is the same list style as the home page (HomePage.css) */}
          <ul className="recipe-list">
            {recipes.map((recipe) => (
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
