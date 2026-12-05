import { supabase } from './supabase.js';

// Signing in, creating an account and signing out, using Supabase Auth.
// Pages call these instead of talking to Supabase directly.
// Every function gives back { user, error }. error is null when it worked,
// otherwise it's a message that can be shown on the page as it is.

export const MIN_PASSWORD_LENGTH = 6;

const GENERAL_ERROR = 'Something went wrong. Check your connection and try again.';

// Supabase's error codes, and what to show instead.
// To handle another one, add a line here. The full list of codes is in
// node_modules/@supabase/auth-js/dist/module/lib/error-codes.d.ts
const ERROR_MESSAGES = {
  invalid_credentials: "That email and password don't match an account.",
  user_already_exists: "There's already an account with that email. Try signing in instead.",
  email_exists: "There's already an account with that email. Try signing in instead.",
  email_not_confirmed: 'Confirm your email first, using the link we sent you.',
  email_address_invalid: "That email address doesn't look right.",
  weak_password: `Use a password with at least ${MIN_PASSWORD_LENGTH} characters.`,
  over_email_send_rate_limit: 'Too many tries. Wait a few minutes and try again.',
  over_request_rate_limit: 'Too many tries. Wait a few minutes and try again.',
};

function messageFor(error) {
  return ERROR_MESSAGES[error?.code] ?? GENERAL_ERROR;
}

// Checks the form before bothering Supabase. Gives back a message, or null if it's fine.
function checkDetails(email, password) {
  if (!email.trim()) return 'Enter your email.';
  if (!password) return 'Enter your password.';
  return null;
}

export async function signIn(email, password) {
  const problem = checkDetails(email, password);
  if (problem) return { user: null, error: problem };

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) return { user: null, error: messageFor(error) };
    return { user: data.user, error: null };
  } catch {
    return { user: null, error: GENERAL_ERROR };
  }
}

// needsConfirmation is true when Supabase wants the person to click a link
// in an email before they can sign in ("Confirm email" in the Supabase settings).
export async function signUp(email, password) {
  const problem = checkDetails(email, password);
  if (problem) return { user: null, needsConfirmation: false, error: problem };
  if (password.length < MIN_PASSWORD_LENGTH) {
    return { user: null, needsConfirmation: false, error: ERROR_MESSAGES.weak_password };
  }

  try {
    const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
    if (error) return { user: null, needsConfirmation: false, error: messageFor(error) };
    return { user: data.user, needsConfirmation: !data.session, error: null };
  } catch {
    return { user: null, needsConfirmation: false, error: GENERAL_ERROR };
  }
}

export async function signOut() {
  try {
    const { error } = await supabase.auth.signOut();
    return { error: error ? messageFor(error) : null };
  } catch {
    return { error: GENERAL_ERROR };
  }
}

// The signed-in person's token, which the site sends to our server so it knows
// who is creating a recipe. Gives back null if nobody is signed in.
export async function getAccessToken() {
  try {
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token ?? null;
  } catch {
    return null;
  }
}
