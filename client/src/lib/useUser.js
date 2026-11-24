import { useEffect, useState } from 'react';
import { supabase } from './supabase.js';

// Tells a component who is signed in. It gives back:
// - undefined while Supabase is still checking (only for a moment when a page opens)
// - null if nobody is signed in
// - the Supabase user if someone is, e.g. user.id and user.email
// The component shows again by itself whenever someone signs in or out.
//
// Use it inside a component like this:
//   const user = useUser();
//   if (user === undefined) return null; // still checking, show nothing yet
//   if (user) { ... show things for signed-in people ... }
export function useUser() {
  const [user, setUser] = useState(undefined);

  useEffect(() => {
    // Supabase calls this straight away with whoever is signed in,
    // then again every time someone signs in or out.
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
    });

    // Stop listening when the component goes away
    return () => data.subscription.unsubscribe();
  }, []);

  return user;
}
