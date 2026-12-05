import { supabase } from './supabase.js';

// Reading and changing someone's profile (their name and bio), using the
// profiles table in Supabase. Every account gets a profile row when it's created.
// The table's security rules only let people change their OWN profile.

const LOAD_ERROR = "Your profile couldn't be loaded. Refresh the page to try again.";
const SAVE_ERROR = "Your profile didn't save. Check your connection and try again.";
export const MAX_NAME_LENGTH = 60;

export async function getProfile(userId) {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('display_name, bio')
      .eq('id', userId)
      .maybeSingle();

    if (error) return { profile: null, error: LOAD_ERROR };
    return {
      profile: { display_name: data?.display_name ?? null, bio: data?.bio ?? null },
      error: null,
    };
  } catch {
    return { profile: null, error: LOAD_ERROR };
  }
}

// Saves a new name and bio. Empty boxes are saved as nothing (null).
export async function updateProfile(userId, { name, bio }) {
  const cleanName = name.trim();
  const cleanBio = bio.trim();
  if (cleanName.length > MAX_NAME_LENGTH) {
    return { error: `Keep your name to ${MAX_NAME_LENGTH} characters or fewer.` };
  }

  try {
    const { error } = await supabase
      .from('profiles')
      .update({ display_name: cleanName || null, bio: cleanBio || null })
      .eq('id', userId);

    if (error) return { error: SAVE_ERROR };
    return { error: null };
  } catch {
    return { error: SAVE_ERROR };
  }
}
