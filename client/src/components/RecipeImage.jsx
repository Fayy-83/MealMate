import { PlateIcon } from './Icons.jsx';

// A recipe's photo. Recipes don't have photos in the database yet, so this
// shows a soft gradient placeholder instead. Once the recipes table has an
// image_url column, the real photo will show here automatically.
export default function RecipeImage({ recipe, className = '' }) {
  if (recipe.image_url) {
    return <img className={`recipe-image ${className}`} src={recipe.image_url} alt="" />;
  }

  return (
    <div className={`recipe-image recipe-image-empty ${className}`} aria-hidden="true">
      <PlateIcon />
    </div>
  );
}
