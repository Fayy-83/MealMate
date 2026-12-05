// Works out who is creating a recipe, from the sign-in token the site sends in
// the "Authorization: Bearer <token>" header. getUser checks the token with
// Supabase (supabase.auth.getUser). Gives back the person's id, or null if
// nobody is signed in or the token isn't valid, so the recipe is still saved,
// just without an author.
export async function signedInUserId(authorizationHeader, getUser) {
  const match = /^Bearer (.+)$/.exec(authorizationHeader ?? '');
  if (!match) return null;

  try {
    const { data, error } = await getUser(match[1]);
    if (error || !data?.user) return null;
    return data.user.id;
  } catch {
    return null; // Supabase couldn't be reached
  }
}
