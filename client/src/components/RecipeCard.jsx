import { Link } from 'react-router-dom';
import RecipeImage from './RecipeImage.jsx';
import { ClockIcon, BookmarkIcon, ServesIcon} from './Icons.jsx';
import './RecipeCard.css';

// One recipe in the home page list, following the team's home page wireframe:
// photo on the left; name, description, time, cost and macros on the right.
// The link on the title is stretched over the whole card (see RecipeCard.css),
// so clicking anywhere on the card opens the recipe.
export default function RecipeCard({ recipe }) {
  return (
    <article className="recipe-card">
	  <div className="image-box">
		<RecipeImage recipe={recipe} className="recipe-card-image" />
		<div className="listbox">
			<div className="ingredients">Ingredient list</div>
			<ul className="ingredient-list">
              {recipe.ingredients.map((item) => (
                <li key={item.name} className="ingredient">
                  <span className="ingredient-name">{item.name}</span>
                  <span className="ingredient-amount">{item.quantity_g} g</span>
                </li>
              ))}
            </ul>
		</div>
	  </div>

      <div className="recipe-card-body">
	  <div className="top">
		<div className="titlereview">
        <h3 className="recipe-card-title">
          <Link to={`/recipes/${recipe.id}`}>{recipe.title}</Link>
        </h3>
		reviews!
		</div>
		<div className="icons">
			<BookmarkIcon />
			<BookmarkIcon />
			<BookmarkIcon />
		</div>
		</div>
		<div className="tagbox">
            {recipe.cook_time_minutes && (
              <li className="tag">
                <ClockIcon />
                {recipe.cook_time_minutes} minutes
              </li>
            )}
            <li className="tag">
              <span className="chip-price-amount">€{recipe.pricePerServing.toFixed(2)}</span>
            </li>
			<li className="tag"><ServesIcon />Serves {recipe.servings}</li>
			<li className="tag">Delicious</li>
          </div>

        {recipe.description && <p className="recipe-card-description">{recipe.description}</p>}

      </div>
    </article>
  );
}
