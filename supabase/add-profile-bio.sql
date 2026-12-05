-- =====================================================================
-- Adds a bio to profiles, for the profile page's "Edit profile" box.
-- Run once in Supabase: SQL Editor > New query > paste this file > Run
-- Safe to run on a new database too (after schema.sql).
-- =====================================================================

alter table public.profiles add column if not exists bio text;
