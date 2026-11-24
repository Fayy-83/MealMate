import { useState } from 'react';
import { PlateIcon } from './Icons.jsx';

// A recipe's photo, from the image_url column in the recipes table.
// Recipes without a photo show a soft gradient placeholder instead,
// and so does a photo whose link no longer works, rather than a broken picture.
export default function RecipeImage({ recipe, className = '' }) {
  // The photo link that failed to load, if any
  const [brokenLink, setBrokenLink] = useState(null);

  if (recipe.image_url && recipe.image_url !== brokenLink) {
    return (
      <img
        className={`recipe-image ${className}`}
        src={recipe.image_url}
        alt=""
        loading="lazy"
        onError={() => setBrokenLink(recipe.image_url)}
      />
    );
  }

  return (
    <div className={`recipe-image recipe-image-empty ${className}`} aria-hidden="true">
      <PlateIcon />
    </div>
  );
}
