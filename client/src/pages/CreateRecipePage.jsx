import { useEffect, useState } from 'react';

// The create-recipe page. The creator fills in the recipe here, and the
// server works out its price and macros.
export default function CreateRecipePage() {
  // The ingredients the creator can choose from (from the server)
  const [ingredients, setIngredients] = useState([]);

  // What's currently picked in the dropdown and typed in the Quantity box
  const [chosenId, setChosenId] = useState('');
  const [quantity, setQuantity] = useState('');

  // The ingredients added to this recipe so far
  const [recipeIngredients, setRecipeIngredients] = useState([]);

  // When the page first opens, ask the server for the ingredient list
  useEffect(() => {
    fetch('/api/ingredients')
      .then((res) => res.json())
      .then((data) => setIngredients(data));
  }, []);

  // Add the chosen ingredient and quantity to the recipe's list
  function addIngredient() {
    const chosen = ingredients.find((ingredient) => String(ingredient.id) === chosenId);
    setRecipeIngredients([
      ...recipeIngredients,
      { ingredient_id: chosen.id, name: chosen.name, quantity_g: Number(quantity) },
    ]);
    // Clear the boxes, ready for the next ingredient
    setChosenId('');
    setQuantity('');
  }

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
        <select
          id="ingredient"
          name="ingredient"
          value={chosenId}
          onChange={(event) => setChosenId(event.target.value)}
        >
          <option value="">Choose an ingredient</option>
          {ingredients.map((ingredient) => (
            <option key={ingredient.id} value={ingredient.id}>
              {ingredient.name}
            </option>
          ))}
        </select>

        <label htmlFor="quantity_g">Quantity (g)</label>
        <input
          id="quantity_g"
          name="quantity_g"
          type="number"
          min="1"
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
        />

        {/* type="button" so this adds an ingredient instead of sending the form */}
        <button type="button" onClick={addIngredient}>
          Add ingredient
        </button>

        <ul aria-label="Ingredients in this recipe">
          {recipeIngredients.map((item) => (
            <li key={item.ingredient_id}>
              {item.name}: {item.quantity_g} g
            </li>
          ))}
        </ul>

        <button type="submit">Create recipe</button>
      </form>
    </section>
  );
}
