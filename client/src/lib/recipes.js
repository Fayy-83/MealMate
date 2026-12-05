import { getAccessToken } from './auth.js';

const DELETE_ERROR = "The recipe couldn't be deleted. Check your connection and try again.";

// Deletes a recipe. The server only lets the person who added it do this, so we send
// their sign-in token. Gives back { error }: null if it worked, or a message to show.
export async function deleteRecipe(recipeId) {
  try {
    const token = await getAccessToken();
    const res = await fetch(`/api/recipes/${recipeId}`, {
      method: 'DELETE',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (res.ok) return { error: null };

    // The server says why it refused, e.g. "You can only change recipes you added."
    const data = await res.json().catch(() => ({}));
    return { error: data.error ?? DELETE_ERROR };
  } catch {
    return { error: DELETE_ERROR };
  }
}
