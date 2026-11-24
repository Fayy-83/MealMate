import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useUser } from '../lib/useUser.js';
import { getSavedRecipeIds, saveRecipe, unsaveRecipe } from '../lib/savedRecipes.js';
import { BookmarkIcon } from './Icons.jsx';
import './SaveButton.css';

// A button that saves a recipe for the signed-in person, or takes it back off
// their saved list. People who aren't signed in get a link to sign in instead.
export default function SaveButton({ recipeId }) {
  const user = useUser();
  const userId = user?.id;

  const [saved, setSaved] = useState(false);
  const [checked, setChecked] = useState(false); // true once we know if it's saved
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // Once we know who's signed in, check whether they've already saved this recipe
  useEffect(() => {
    if (!userId) return;
    let ignore = false; // set if the page closes before the answer arrives

    getSavedRecipeIds(userId).then(({ ids }) => {
      if (ignore) return;
      setSaved(ids.includes(recipeId));
      setChecked(true);
    });

    return () => {
      ignore = true;
    };
  }, [userId, recipeId]);

  async function handleClick() {
    setBusy(true);
    setError('');

    const result = saved
      ? await unsaveRecipe(userId, recipeId)
      : await saveRecipe(userId, recipeId);

    setBusy(false);
    if (result.error) {
      setError(result.error);
    } else {
      setSaved(!saved);
    }
  }

  // Still checking who's signed in, or whether it's saved: show nothing yet
  if (user === undefined) return null;

  if (user === null) {
    return (
      <Link to="/login" className="save-signin">
        Sign in to save recipes
      </Link>
    );
  }

  if (!checked) return null;

  return (
    <div className="save">
      <button
        type="button"
        className="save-button"
        aria-pressed={saved}
        onClick={handleClick}
        disabled={busy}
      >
        <BookmarkIcon filled={saved} />
        {saved ? 'Saved' : 'Save recipe'}
      </button>
      {error && (
        <p className="save-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
