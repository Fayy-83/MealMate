import { createClient } from '@supabase/supabase-js';

// Browser connection to Supabase, using the PUBLISHABLE key (safe for the browser).
// Row Level Security in supabase/schema.sql controls what each user can see and change.
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
);
