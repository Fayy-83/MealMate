import { useEffect, useState } from 'react';

// The create-recipe page. The creator fills in the recipe here, and the
// server works out its price and macros.
export default function CreateRecipePage() {
  // The ingredients the creator can choose from (from the server)
  const [ingredients, setIngredients] = useState([]);

  // When the page first opens, ask the server for the ingredient list
  useEffect(() => {
    fetch('/api/ingredients')
      .then((res) => res.json())
      .then((data) => setIngredients(data));
  }, []);

  return (
    <section>
      <h2>Create a recipe</h2>

      <form>
        <label htmlFor="title">Title</label>
        <input id="title" name="title" type="text" />

        <label htmlFor="description">Description</label>
        <textarea id="description" name="description" />

        <label htmlFor="instructions">Instructions</label>
        <textarea id="instructions" name="instructions" />

        <label htmlFor="servings">Servings</label>
        <input id="servings" name="servings" type="number" min="1" />

        <label htmlFor="cook_time_minutes">Cook time (minutes)</label>
        <input id="cook_time_minutes" name="cook_time_minutes" type="number" min="0" />

        <label htmlFor="ingredient">Ingredient</label>
        <select id="ingredient" name="ingredient">
          <option value="">Choose an ingredient</option>
          {ingredients.map((ingredient) => (
            <option key={ingredient.id} value={ingredient.id}>
              {ingredient.name}
            </option>
          ))}
        </select>

        <button type="submit">Create recipe</button>
      </form>
    </section>
  );
}
