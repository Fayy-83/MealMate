import { useEffect, useState } from 'react';
import { supabase } from './supabase.js';

// Tells a component who is signed in: the Supabase user, or null if nobody is.
// The component shows again by itself whenever someone signs in or out.
//
// Use it inside a component like this:
//   const user = useUser();
//   if (user) { ... show things for signed-in people, e.g. user.email ... }
export function useUser() {
  const [user, setUser] = useState(null);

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
