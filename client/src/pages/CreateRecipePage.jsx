import { useEffect, useState } from 'react';
import './CreateRecipePage.css';
import { getAccessToken } from '../lib/auth.js';

// The create-recipe page. The creator fills in the recipe here, and the
// server works out its price and macros.
// It's also the form for editing a recipe (see EditRecipePage.jsx): give it
// recipeToEdit and it opens with that recipe filled in, saves the changes
// instead of creating a new recipe, then calls onSaved with the saved recipe.
export default function CreateRecipePage({ recipeToEdit = null, onSaved } = {}) {
  const editing = recipeToEdit !== null;

  // The ingredients the creator can choose from (from the server)
  const [ingredients, setIngredients] = useState([]);

  // What's typed in the recipe's boxes
  const [form, setForm] = useState(() =>
    editing
      ? {
          title: recipeToEdit.title,
          description: recipeToEdit.description ?? '',
          instructions: recipeToEdit.instructions,
          servings: String(recipeToEdit.servings),
          cook_time_minutes: recipeToEdit.cook_time_minutes
            ? String(recipeToEdit.cook_time_minutes)
            : '',
          image_url: recipeToEdit.image_url ?? '',
        }
      : {
          title: '',
          description: '',
          instructions: '',
          servings: '',
          cook_time_minutes: '',
          image_url: '',
        }
  );

  // What's currently picked in the dropdown and typed in the Quantity box
  const [chosenId, setChosenId] = useState('');
  const [quantity, setQuantity] = useState('');

  // The ingredients added to this recipe so far (when editing, the recipe's own)
  const [recipeIngredients, setRecipeIngredients] = useState(() =>
    editing
      ? recipeToEdit.ingredients.map((item) => ({
          ingredient_id: item.id,
          name: item.name,
          quantity_g: item.quantity_g,
        }))
      : []
  );

  // The recipe the server sends back after it's created (with its totals)
  const [createdRecipe, setCreatedRecipe] = useState(null);
    // The problems the server found with the recipe, if any
  const [errors, setErrors] = useState([]);

  // When the page first opens, ask the server for the ingredient list
  useEffect(() => {
    fetch('/api/ingredients')
      .then((res) => res.json())
      .then((data) => setIngredients(data));
  }, []);

  // Update one box in the form. The box's "name" says which one.
  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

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

  // Take an ingredient back out of the recipe's list
  function removeIngredient(position) {
    setRecipeIngredients(recipeIngredients.filter((item, index) => index !== position));
  }

  // Send the recipe to the server, which saves it and works out its totals
  async function handleSubmit(event) {
    event.preventDefault(); // stop the browser reloading the page

    const recipe = {
      title: form.title,
      description: form.description,
      instructions: form.instructions,
      servings: Number(form.servings),
      // Optional: if the box is empty, leave it out so the server skips it
      cook_time_minutes: form.cook_time_minutes === '' ? undefined : Number(form.cook_time_minutes),
      // Optional too: a link to a photo of the dish
      image_url: form.image_url.trim() === '' ? undefined : form.image_url.trim(),
      // The server only wants the id and grams, not the name
      ingredients: recipeIngredients.map((item) => ({
        ingredient_id: item.ingredient_id,
        quantity_g: item.quantity_g,
      })),
    };

        // Send the recipe. If the server can't be reached, or its reply isn't
    // JSON, show a friendly message instead of crashing.
    let res;
    let data;
    try {
      // If someone is signed in, send their sign-in token so the recipe is linked to them
      const headers = { 'Content-Type': 'application/json' };
      const token = await getAccessToken();
      if (token) headers.Authorization = `Bearer ${token}`;

      // Creating sends a new recipe (POST); editing saves over the old one (PUT)
      res = await fetch(editing ? `/api/recipes/${recipeToEdit.id}` : '/api/recipes', {
        method: editing ? 'PUT' : 'POST',
        headers,
        body: JSON.stringify(recipe),
      });
      data = await res.json();
    } catch {
      setErrors(['Something went wrong saving your recipe. Please try again.']);
      setCreatedRecipe(null);
      return;
    }
    
    // 400 means the server found problems with the recipe
    if (res.status === 400) {
      setErrors(data.errors);
      setCreatedRecipe(null);
      return;
    }

    // Not signed in, not the recipe's author, or the recipe is gone: show the server's reason
    if (res.status === 401 || res.status === 403 || res.status === 404) {
      setErrors([data.error]);
      setCreatedRecipe(null);
      return;
    }

     // Any other failure (e.g. 500, a database problem): show a friendly message
    if (!res.ok) {
      setErrors(['Something went wrong saving your recipe. Please try again.']);
      setCreatedRecipe(null);
      return;
    }

    setErrors([]);
    if (editing) {
      onSaved?.(data);
      return;
    }
    setCreatedRecipe(data);
  }

   return (
    <section className="create">
      <div className="create-intro">
        <h2 className="create-title">{editing ? 'Edit recipe' : 'Create a recipe'}</h2>
        <p className="create-subtitle">
          {editing
            ? "Change anything you like and we'll work out the price and nutrition again."
            : "Add your ingredients and we'll work out the price and nutrition."}
        </p>
      </div>

      <form className="create-form" onSubmit={handleSubmit}>
        <div className="create-field create-field-wide">
          <label htmlFor="title">Title</label>
          <input id="title" name="title" type="text" value={form.title} onChange={handleChange} />
        </div>

        <div className="create-field create-field-wide">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            value={form.description}
            onChange={handleChange}
          />
        </div>

        <div className="create-field create-field-wide">
          <label htmlFor="image_url">Photo link (optional)</label>
          <input
            id="image_url"
            name="image_url"
            type="url"
            placeholder="https://images.unsplash.com/..."
            value={form.image_url}
            onChange={handleChange}
          />
        </div>

        <div className="create-field create-field-wide">
          <label htmlFor="instructions">Instructions</label>
          <textarea
            id="instructions"
            name="instructions"
            value={form.instructions}
            onChange={handleChange}
          />
        </div>

        <div className="create-field">
          <label htmlFor="servings">Servings</label>
          <input
            id="servings"
            name="servings"
            type="number"
            min="1"
            value={form.servings}
            onChange={handleChange}
          />
        </div>

        <div className="create-field">
          <label htmlFor="cook_time_minutes">Cook time (minutes)</label>
          <input
            id="cook_time_minutes"
            name="cook_time_minutes"
            type="number"
            min="1"
            value={form.cook_time_minutes}
            onChange={handleChange}
          />
        </div>

        <div className="create-ingredient-row">
          <div className="create-field">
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
          </div>

          <div className="create-field">
            <label htmlFor="quantity_g">Quantity (g)</label>
            <input
              id="quantity_g"
              name="quantity_g"
              type="number"
              min="1"
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
            />
          </div>

          {/* type="button" so this adds an ingredient instead of sending the form */}
            <button className="button" type="button" onClick={addIngredient}>
            Add ingredient
          </button>
        </div>

        <ul className="create-ingredient-list" aria-label="Ingredients in this recipe">
          {recipeIngredients.map((item, index) => (
            <li key={`${item.ingredient_id}-${index}`}>
              {item.name}: {item.quantity_g} g
              <button
                type="button"
                className="create-remove"
                aria-label={`Remove ${item.name}`}
                title="Remove"
                onClick={() => removeIngredient(index)}
              >
                ×
              </button>
            </li>
          ))}
        </ul>

        <button className="button create-submit" type="submit">
          {editing ? 'Save changes' : 'Create recipe'}
        </button>
      </form>

      {/* Shown when the server finds problems with the recipe */}
      {errors.length > 0 && (
        <ul role="alert" className="form-errors">
          {errors.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}

      {/* Shown once the server has created the recipe */}
      {createdRecipe && (
        <section className="create-result" aria-label="New recipe">
          <h3>{createdRecipe.title}</h3>
          <p>Total price: €{createdRecipe.totalPrice.toFixed(2)}</p>
          <p>Price per serving: €{createdRecipe.pricePerServing.toFixed(2)}</p>
          <h4>Per serving</h4>
          <ul>
            <li>Calories: {createdRecipe.perServing.calories} kcal</li>
            <li>Protein: {createdRecipe.perServing.protein} g</li>
            <li>Carbs: {createdRecipe.perServing.carbs} g</li>
            <li>Fat: {createdRecipe.perServing.fat} g</li>
          </ul>
        </section>
      )}
    </section>
  );
}
