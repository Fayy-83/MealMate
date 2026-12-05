import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { deleteRecipe } from '../lib/recipes.js';
import './RecipeOwnerActions.css';

// "Edit recipe" and "Delete recipe", shown on a recipe's page to the person who added it.
// Deleting asks first, since it can't be undone.
export default function RecipeOwnerActions({ recipeId }) {
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleDelete() {
    setBusy(true);
    setError('');
    const result = await deleteRecipe(recipeId);
    setBusy(false);

    if (result.error) {
      setError(result.error);
    } else {
      navigate('/profile'); // back to their recipes
    }
  }

  return (
    <div className="owner-actions">
      {confirming ? (
        <div className="owner-confirm">
          <p>Delete this recipe for good? This can't be undone.</p>
          <button type="button" className="owner-delete" onClick={handleDelete} disabled={busy}>
            {busy ? 'Deleting…' : 'Yes, delete it'}
          </button>
          <button type="button" className="owner-button" onClick={() => setConfirming(false)}>
            Cancel
          </button>
        </div>
      ) : (
        <>
          <Link to={`/recipes/${recipeId}/edit`} className="owner-button">
            Edit recipe
          </Link>
          <button type="button" className="owner-button" onClick={() => setConfirming(true)}>
            Delete recipe
          </button>
        </>
      )}

      {error && (
        <p className="owner-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
