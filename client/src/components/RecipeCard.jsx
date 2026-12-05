import { Link } from 'react-router-dom';
import RecipeImage from './RecipeImage.jsx';
import { ClockIcon, ServesIcon } from './Icons.jsx';
import './RecipeCard.css';

// How many ingredients a card lists before it says "+ 2 more"
const INGREDIENTS_SHOWN = 4;

// One recipe in a list of recipes (the home, Saved and profile pages), in Faye's design:
// - left: the photo, with the ingredient list under it
// - right: the name, then time, price per serving and servings, then the macros
//   and the description
// The link on the title is stretched over the whole card (see RecipeCard.css),
// so clicking anywhere on the card opens the recipe.
export default function RecipeCard({ recipe }) {
  const ingredients = recipe.ingredients ?? [];
  const shown = ingredients.slice(0, INGREDIENTS_SHOWN);
  const moreCount = ingredients.length - shown.length;

  return (
    <article className="recipe-card">
      <div className="recipe-card-side">
        <RecipeImage recipe={recipe} className="recipe-card-image" />

        {ingredients.length > 0 && (
          <div className="recipe-card-ingredients">
            <p className="recipe-card-ingredients-title">Ingredient list</p>
            <ul>
              {shown.map((item) => (
                <li key={item.name}>
                  <span>{item.name}</span>
                  <span className="recipe-card-amount">{item.quantity_g} g</span>
                </li>
              ))}
              {moreCount > 0 && <li className="recipe-card-more">+ {moreCount} more</li>}
            </ul>
          </div>
        )}
      </div>

      <div className="recipe-card-body">
        <h3 className="recipe-card-title">
          <Link to={`/recipes/${recipe.id}`}>{recipe.title}</Link>
        </h3>

        <ul className="recipe-card-tags">
          {recipe.cook_time_minutes && (
            <li className="recipe-card-tag">
              <ClockIcon />
              {recipe.cook_time_minutes} minutes
            </li>
          )}
          <li className="recipe-card-tag">
            <span className="chip-price-amount">€{recipe.pricePerServing.toFixed(2)}</span>
            per serving
          </li>
          {recipe.servings && (
            <li className="recipe-card-tag">
              <ServesIcon />
              Serves {recipe.servings}
            </li>
          )}
        </ul>

        <ul className="recipe-card-macros" aria-label="Per serving">
          <li>{recipe.perServing.calories} kcal</li>
          <li>{recipe.perServing.protein} g protein</li>
        </ul>

        {recipe.description && <p className="recipe-card-description">{recipe.description}</p>}
      </div>
    </article>
  );
}
