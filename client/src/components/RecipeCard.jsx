import { Link } from 'react-router-dom';
import RecipeImage from './RecipeImage.jsx';
import { ClockIcon } from './Icons.jsx';
import './RecipeCard.css';

// One recipe in the home page list, following the team's home page wireframe:
// photo on the left; name, description, time, cost and macros on the right.
// The link on the title is stretched over the whole card (see RecipeCard.css),
// so clicking anywhere on the card opens the recipe.
export default function RecipeCard({ recipe }) {
  return (
    <article className="recipe-card">
      <RecipeImage recipe={recipe} className="recipe-card-image" />

      <div className="recipe-card-body">
        <h3 className="recipe-card-title">
          <Link to={`/recipes/${recipe.id}`}>{recipe.title}</Link>
        </h3>

        {recipe.description && <p className="recipe-card-description">{recipe.description}</p>}

        <div className="recipe-card-details">
          <ul className="chips" aria-label="Recipe details">
            {recipe.cook_time_minutes && (
              <li className="chip">
                <ClockIcon />
                {recipe.cook_time_minutes} min
              </li>
            )}
            <li className="chip chip-price">
              <span className="chip-price-amount">€{recipe.pricePerServing.toFixed(2)}</span> per
              serving
            </li>
          </ul>

          <ul className="recipe-card-macros" aria-label="Per serving">
            <li>{recipe.perServing.calories} kcal</li>
            <li>{recipe.perServing.protein} g protein</li>
          </ul>
        </div>
      </div>
    </article>
  );
}
