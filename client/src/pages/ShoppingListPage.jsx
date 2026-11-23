import { useEffect, useState } from 'react';
import { buildShoppingList } from '../lib/shoppingList';

// The shopping list page. The user adds meals, and the list shows every
// ingredient they need, with the same ingredient from different meals added together.
export default function ShoppingListPage() {
  // All recipes from the server (each with its ingredients)
  const [recipes, setRecipes] = useState([]);

  // What's currently picked in the Meal dropdown
  const [chosenId, setChosenId] = useState('');

  // The meals added so far
  const [meals, setMeals] = useState([]);

  // When the page first opens, ask the server for the recipes
  useEffect(() => {
    fetch('/api/recipes')
      .then((res) => res.json())
      .then((data) => setRecipes(data));
  }, []);

  // Add the chosen recipe to the meals
  function addMeal() {
    const chosen = recipes.find((recipe) => String(recipe.id) === chosenId);
    if (!chosen) return; 
    setMeals([...meals, chosen]);
    setChosenId(''); 
  }

  // Worked out fresh from the meals every time the page redraws
  const shoppingList = buildShoppingList(meals);

  return (
    <section>
      <h2>Shopping list</h2>

      <label htmlFor="meal">Meal</label>
      <select id="meal" value={chosenId} onChange={(event) => setChosenId(event.target.value)}>
        <option value="">Choose a meal</option>
        {recipes.map((recipe) => (
          <option key={recipe.id} value={recipe.id}>
            {recipe.title}
          </option>
        ))}
      </select>

      <button type="button" onClick={addMeal}>
        Add meal
      </button>
            <ul aria-label="Chosen meals">
        {meals.map((meal, index) => (
          // The same meal can be added twice (e.g. two nights), so the
          // position is added to the key to keep each one unique
          <li key={`${meal.id}-${index}`}>{meal.title}</li>
        ))}
      </ul>

      <ul aria-label="Shopping list">
        {shoppingList.map((item) => (
          <li key={item.id}>{`${item.name}: ${item.quantity_g} g`}</li>
        ))}
      </ul>
    </section>
  );
}