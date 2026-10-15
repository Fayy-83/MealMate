import express from 'express';
import { getSupabase } from './supabase.js';

const app = express();
app.use(express.json());

// Health check: confirms the server is running
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// List all recipes from the database
app.get('/api/recipes', async (req, res) => {
  const { data, error } = await getSupabase()
    .from('recipes')
    .select('id, title, description, servings, cook_time_minutes')
    .order('id');

  if (error) {
    return res.status(500).json({ error: error.message });
  }
  res.json(data);
});

// Send any unexpected error back as JSON instead of an HTML error page
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message });
});

export default app;
