import { useEffect, useState } from 'react';
import { buildShoppingList, shoppingListCost } from '../lib/shoppingList';
import './ShoppingListPage.css';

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
  const cost = shoppingListCost(meals);

  return (
  <section className="shopping">
    <div className="shopping-intro">
      <h2 className="shopping-title">Shopping list</h2>
      <p className="shopping-subtitle">
        Add your meals and we'll add up everything you need to buy.
      </p>
    </div>

    <div className="shopping-picker">
      <div className="shopping-field">
        <label htmlFor="meal">Meal</label>
        <select id="meal" value={chosenId} onChange={(event) => setChosenId(event.target.value)}>
          <option value="">Choose a meal</option>
          {recipes.map((recipe) => (
            <option key={recipe.id} value={recipe.id}>
              {`${recipe.title} (€${recipe.totalPrice.toFixed(2)})`}
            </option>
          ))}
        </select>
      </div>

      <button className="button" type="button" onClick={addMeal}>
         Add meal
      </button>
    </div>

    <ul className="shopping-meals" aria-label="Chosen meals">
      {meals.map((meal, index) => (
        // The same meal can be added twice (e.g. two nights), so the
        // position is added to the key to keep each one unique
        <li key={`${meal.id}-${index}`}>{meal.title}</li>
      ))}
    </ul>

    <ul className="shopping-list" aria-label="Shopping list">
      {shoppingList.map((item) => (
        <li key={item.id}>{`${item.name}: ${item.quantity_g} g`}</li>
      ))}
    </ul>
    
    {/* Only shown once a meal has been added */}
    {meals.length > 0 && (
      <p className="shopping-cost">{`Estimated cost: €${cost.toFixed(2)}`}</p>
    )}
  </section>
  );
}