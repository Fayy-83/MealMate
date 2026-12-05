import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useUser } from '../lib/useUser.js';
import { getPlannedMeals, addPlannedMeal, removePlannedMeal } from '../lib/mealPlan.js';
import { DAYS, dayTotals, weekSummary, weekShoppingList } from '../lib/planTotals.js';
import './PlannerPage.css';

const RECIPES_ERROR = "Recipes couldn't be loaded. Refresh the page to try again.";

// The weekly meal planner (/planner). People add recipes to each day of the week,
// one serving each, and see:
// - each day's cost, calories and protein
// - the week's total cost and average calories a day
// - everything to buy for the week
// The plan is saved to their account (the planned_meals table), so it's still there next time.
export default function PlannerPage() {
  const user = useUser();
  const userId = user?.id;

  const [recipes, setRecipes] = useState([]);
  const [meals, setMeals] = useState([]); // the planned meals: { id, day, recipe_id }
  const [status, setStatus] = useState('loading'); // 'loading', 'ready' or 'error'
  const [error, setError] = useState('');

  // Once we know who's signed in, load their plan and all the recipes, at the same time
  useEffect(() => {
    if (!userId) return;
    let ignore = false; // set if the page closes before the answers arrive

    async function loadPlan() {
      const [planResult, allRecipes] = await Promise.all([
        getPlannedMeals(userId),
        fetch('/api/recipes')
          .then((res) => (res.ok ? res.json() : null))
          .catch(() => null),
      ]);
      if (ignore) return;

      if (planResult.error || !allRecipes) {
        setError(planResult.error ?? RECIPES_ERROR);
        setStatus('error');
        return;
      }
      setMeals(planResult.meals);
      setRecipes(allRecipes);
      setStatus('ready');
    }

    loadPlan();
    return () => {
      ignore = true;
    };
  }, [userId]);

  // Gives back a message if adding didn't work, or null if it did
  async function addMeal(day, recipeId) {
    const result = await addPlannedMeal(userId, day, recipeId);
    if (result.error) return result.error;
    setMeals((current) => [...current, result.meal]);
    return null;
  }

  // Gives back a message if removing didn't work, or null if it did
  async function removeMeal(mealId) {
    const result = await removePlannedMeal(mealId);
    if (result.error) return result.error;
    setMeals((current) => current.filter((meal) => meal.id !== mealId));
    return null;
  }

  const intro = (
    <div className="planner-intro">
      <h2 className="planner-title">Plan your week</h2>
      <p className="planner-subtitle">
        Add meals to each day to see what your week costs and how it adds up. Each meal is one
        serving.
      </p>
    </div>
  );

  // Still checking who's signed in
  if (user === undefined) return null;

  if (user === null) {
    return (
      <section className="planner">
        {intro}
        <p className="planner-status">
          <Link to="/login">Sign in</Link> to plan your meals for the week.
        </p>
      </section>
    );
  }

  if (status !== 'ready') {
    return (
      <section className="planner">
        {intro}
        {status === 'loading' ? (
          <p className="planner-status" role="status">
            Loading your plan…
          </p>
        ) : (
          <p className="planner-status planner-error" role="alert">
            {error}
          </p>
        )}
      </section>
    );
  }

  // Each planned meal with its recipe. Meals whose recipe has been deleted are left out.
  const recipeById = new Map(recipes.map((recipe) => [recipe.id, recipe]));
  const planned = meals
    .map((meal) => ({ ...meal, recipe: recipeById.get(meal.recipe_id) }))
    .filter((meal) => meal.recipe);

  const summary = weekSummary(planned);
  const shoppingList = weekShoppingList(planned.map((meal) => meal.recipe));

  return (
    <section className="planner">
      {intro}

      <ul className="planner-summary" aria-label="This week">
        <li>€{summary.cost.toFixed(2)} for the week</li>
        <li>
          {summary.meals} {summary.meals === 1 ? 'meal' : 'meals'}
        </li>
        {summary.meals > 0 && <li>About {summary.averageCalories} kcal a day</li>}
      </ul>

      <div className="planner-days">
        {DAYS.map((day) => (
          <DayPlan
            key={day.key}
            day={day}
            planned={planned.filter((meal) => meal.day === day.key)}
            recipes={recipes}
            onAdd={addMeal}
            onRemove={removeMeal}
          />
        ))}
      </div>

      <section className="planner-shopping" aria-labelledby="planner-shopping-title">
        <h3 id="planner-shopping-title">Shopping list for the week</h3>
        {shoppingList.length === 0 ? (
          <p className="planner-empty">Add meals to your week to see what to buy.</p>
        ) : (
          <ul>
            {shoppingList.map((item) => (
              <li key={item.id}>
                <span>{item.name}</span>
                <span className="planner-amount">{item.quantity_g} g</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}

// One day of the plan: its meals and totals, and a menu to add another meal
function DayPlan({ day, planned, recipes, onAdd, onRemove }) {
  const [chosenId, setChosenId] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const totals = dayTotals(planned.map((meal) => meal.recipe));
  const titleId = `planner-day-${day.key}`;

  async function handleAdd(event) {
    event.preventDefault(); // stop the browser reloading the page
    if (!chosenId) return;
    setBusy(true);
    setError('');

    const problem = await onAdd(day.key, Number(chosenId));

    setBusy(false);
    if (problem) {
      setError(problem);
    } else {
      setChosenId('');
    }
  }

  async function handleRemove(meal) {
    setError('');
    const problem = await onRemove(meal.id);
    if (problem) setError(problem);
  }

  return (
    <section className="planner-day" aria-labelledby={titleId}>
      <div className="planner-day-heading">
        <h3 id={titleId}>{day.label}</h3>
        {planned.length > 0 && (
          <ul className="planner-day-totals" aria-label={`${day.label} totals`}>
            <li>€{totals.cost.toFixed(2)}</li>
            <li>{totals.calories} kcal</li>
            <li>{totals.protein} g protein</li>
          </ul>
        )}
      </div>

      {planned.length === 0 ? (
        <p className="planner-empty">Nothing planned yet.</p>
      ) : (
        <ul className="planner-meals">
          {planned.map((meal) => (
            <li key={meal.id} className="planner-meal">
              <div className="planner-meal-text">
                <Link to={`/recipes/${meal.recipe.id}`}>{meal.recipe.title}</Link>
                <span className="planner-meal-details">
                  <span>€{meal.recipe.pricePerServing.toFixed(2)}</span>
                  <span>{meal.recipe.perServing.calories} kcal</span>
                </span>
              </div>
              <button
                type="button"
                className="planner-remove"
                aria-label={`Remove ${meal.recipe.title} from ${day.label}`}
                title="Remove"
                onClick={() => handleRemove(meal)}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      <form className="planner-add" onSubmit={handleAdd}>
        <select
          aria-label={`Add a meal to ${day.label}`}
          value={chosenId}
          onChange={(event) => setChosenId(event.target.value)}
        >
          <option value="">Add a meal…</option>
          {recipes.map((recipe) => (
            <option key={recipe.id} value={recipe.id}>
              {`${recipe.title} (€${recipe.pricePerServing.toFixed(2)})`}
            </option>
          ))}
        </select>
        <button type="submit" className="button planner-add-button" disabled={!chosenId || busy}>
          Add
        </button>
      </form>

      {error && (
        <p className="planner-error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
