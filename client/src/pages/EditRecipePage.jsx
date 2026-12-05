import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import CreateRecipePage from './CreateRecipePage.jsx';
import { useUser } from '../lib/useUser.js';

// The edit page (/recipes/5/edit). Loads the recipe, checks the signed-in person
// added it, then shows the create recipe form with the recipe filled in.
// Once the changes are saved, it goes back to the recipe's page.
export default function EditRecipePage() {
  const { id } = useParams();
  const user = useUser();
  const navigate = useNavigate();

  const [recipe, setRecipe] = useState(null);
  const [status, setStatus] = useState('loading'); // 'loading', 'ready', 'not-found' or 'error'

  useEffect(() => {
    let ignore = false; // set if the page closes before the answer arrives

    fetch(`/api/recipes/${id}`)
      .then(async (res) => {
        if (res.status === 404) {
          if (!ignore) setStatus('not-found');
          return;
        }
        if (!res.ok) throw new Error(`Server replied ${res.status}`);
        const data = await res.json();
        if (ignore) return;
        setRecipe(data);
        setStatus('ready');
      })
      .catch(() => {
        if (!ignore) setStatus('error');
      });

    return () => {
      ignore = true;
    };
  }, [id]);

  if (status === 'loading' || user === undefined) {
    return (
      <p className="recipe-status" role="status">
        Loading recipe…
      </p>
    );
  }

  if (status === 'not-found') {
    return (
      <section className="recipe-missing">
        <h2>Recipe not found</h2>
        <Link to="/">Back to all recipes</Link>
      </section>
    );
  }

  if (status === 'error') {
    return (
      <p className="recipe-status" role="alert">
        This recipe couldn't be loaded. Refresh the page to try again.
      </p>
    );
  }

  if (user === null) {
    return (
      <p className="recipe-status">
        <Link to="/login">Sign in</Link> to edit your recipes.
      </p>
    );
  }

  if (user.id !== recipe.author_id) {
    return (
      <section className="recipe-missing">
        <p>You can only edit recipes you added.</p>
        <Link to={`/recipes/${recipe.id}`}>Back to the recipe</Link>
      </section>
    );
  }

  return (
    <CreateRecipePage
      key={recipe.id}
      recipeToEdit={recipe}
      onSaved={(saved) => navigate(`/recipes/${saved.id}`)}
    />
  );
}
