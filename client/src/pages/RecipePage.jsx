import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import RecipeImage from '../components/RecipeImage.jsx';
import SaveButton from '../components/SaveButton.jsx';
import { ClockIcon, ServesIcon } from '../components/Icons.jsx';
import './RecipePage.css';
import { scaleAmount, scaleTotal, MIN_SERVINGS, MAX_SERVINGS } from '../lib/scaleServings.js';
import RecipeOwnerActions from '../components/RecipeOwnerActions.jsx';
import { useUser } from '../lib/useUser.js';

// One recipe's page, e.g. /recipes/1, following the team's recipe page wireframe:
// photo at the top, then the name, time, cost, description, ingredients and method,
// with the macros alongside
export default function RecipePage() {
  const { id } = useParams(); // the number at the end of the address

  const user = useUser();
  const [recipe, setRecipe] = useState(null);
  const [status, setStatus] = useState('loading'); // 'loading', 'ready', 'not-found' or 'error'
  // How many servings to show the ingredients and cost for. Starts at the recipe's own number.
  const [servings, setServings] = useState(null);

  // Ask the server for this recipe when the page opens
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
        setServings(data.servings);
        setStatus('ready');
      })
      .catch(() => {
        if (!ignore) setStatus('error');
      });

    return () => {
      ignore = true;
    };
  }, [id]);

  if (status === 'loading') {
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
        <p>It may have been deleted, or the link is wrong.</p>
        <Link to="/">Back to all recipes</Link>
      </section>
    );
  }

  if (status === 'error') {
    return (
      <p className="recipe-status recipe-error" role="alert">
        This recipe couldn't be loaded. Refresh the page to try again.
      </p>
    );
  }

  const { perServing } = recipe;

  return (
    <article className="recipe">
      <Link to="/" className="recipe-back">
        Back to all recipes
      </Link>

      <RecipeImage recipe={recipe} className="recipe-hero" />

      <header className="recipe-header">
        <h2 className="recipe-title">{recipe.title}</h2>

        <ul className="chips" aria-label="Recipe details">
          {recipe.cook_time_minutes && (
            <li className="chip">
              <ClockIcon />
              {recipe.cook_time_minutes} minutes
            </li>
          )}
          <li className="chip chip-price">
            <span className="chip-price-amount">€{recipe.pricePerServing.toFixed(2)}</span> per
            serving
          </li>
          <li className="chip">
            <ServesIcon />
            Serves {recipe.servings}
          </li>
        </ul>

        {recipe.description && <p className="recipe-description">{recipe.description}</p>}

        <SaveButton recipeId={recipe.id} />
        {/* Only the person who added the recipe can edit or delete it */}
        {user && recipe.author_id && user.id === recipe.author_id && (
          <RecipeOwnerActions recipeId={recipe.id} />
        )}
      </header>

      <div className="recipe-layout">
        <div className="recipe-main">
          <section className="recipe-section">
            <div className="recipe-section-heading">
              <h3>Ingredients</h3>
              {/* Change the servings, and the amounts and total cost change with them */}
              <div className="servings" role="group" aria-label="Servings">
                <button
                  type="button"
                  aria-label="Fewer servings"
                  disabled={servings <= MIN_SERVINGS}
                  onClick={() => setServings(servings - 1)}
                >
                  −
                </button>
                <span aria-live="polite">
                  {servings} {servings === 1 ? 'serving' : 'servings'}
                </span>
                <button
                  type="button"
                  aria-label="More servings"
                  disabled={servings >= MAX_SERVINGS}
                  onClick={() => setServings(servings + 1)}
                >
                  +
                </button>
              </div>
            </div>
            <ul className="ingredient-list">
              {recipe.ingredients.map((item) => (
                <li key={item.name} className="ingredient">
                  <span className="ingredient-name">{item.name}</span>
                  <span className="ingredient-amount">
                    {scaleAmount(item.quantity_g, recipe.servings, servings)} g
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="recipe-section">
            <h3>Method</h3>
            <p className="recipe-method">{recipe.instructions}</p>
          </section>
        </div>

        <aside className="recipe-aside" aria-label="Nutrition and cost">
          <section className="nutrition" aria-labelledby="nutrition-title">
            <h3 id="nutrition-title" className="nutrition-title">
              Per serving
            </h3>
            <dl className="nutrition-rows">
              <div className="nutrition-row nutrition-row-main">
                <dt>Calories</dt>
                <dd>{perServing.calories} kcal</dd>
              </div>
              <div className="nutrition-row">
                <dt>Protein</dt>
                <dd>{perServing.protein} g</dd>
              </div>
              <div className="nutrition-row">
                <dt>Carbs</dt>
                <dd>{perServing.carbs} g</dd>
              </div>
              <div className="nutrition-row">
                <dt>Fat</dt>
                <dd>{perServing.fat} g</dd>
              </div>
            </dl>
            <p className="recipe-total">
              €{scaleTotal(recipe.totalPrice, recipe.servings, servings).toFixed(2)} for {servings}{' '}
              {servings === 1 ? 'serving' : 'servings'}
            </p>
          </section>
        </aside>
      </div>
    </article>
  );
}
