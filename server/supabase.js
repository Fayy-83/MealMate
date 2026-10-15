import { createClient } from '@supabase/supabase-js';

let client;

// Creates the Supabase connection the first time it's needed.
// This uses the SECRET key, so this file must only ever run on the server.
export function getSupabase() {
  if (!client) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SECRET_KEY;
    if (!url || !key) {
      throw new Error('Missing SUPABASE_URL or SUPABASE_SECRET_KEY in server/.env');
    }
    client = createClient(url, key);
  }
  return client;
}
