# Recipe & Meal Planning App

CS353 Team Project, Group 20.

A web app for finding recipes, seeing their estimated price and macros, planning meals for the week and building a shopping list.

## Team

Yuting, Ella, Anjitha, Conor, Darragh, Faye

## Tech stack

| Part | Tool |
| --- | --- |
| Front end | React with Vite (JavaScript), React Router |
| Back end | Node.js with Express |
| Database and login | Supabase (PostgreSQL, Google sign-in) |
| Testing | Vitest, Supertest |
| Hosting | Docker |

## Project structure

```
client/     React front end
server/     Express API
supabase/   Database schema and sample data
```

## Getting started

You need **Node.js (LTS version)** and **Git** installed.

1. Clone the repo and install dependencies:

   ```
   git clone <copy the address from the Code button in GitLab>
   cd group20
   cd server && npm install
   cd ../client && npm install
   ```

2. Set up your environment files. Ask the team for the Supabase keys, and never commit them.

   - Copy `server/.env.example` to `server/.env` and fill in the values.
   - Copy `client/.env.example` to `client/.env` and fill in the values.

3. Start the app in two terminals:

   ```
   cd server && npm run dev
   cd client && npm run dev
   ```

   The API runs at http://localhost:3000 and the website at http://localhost:5173.

## Running tests

```
cd server && npm test
```

## Database

The database runs on Supabase. The tables and security rules are in `supabase/schema.sql`, and sample recipes are in `supabase/seed.sql`. If you change the database, update `schema.sql` too, so the repo always matches.

## How we work

- Never push straight to `main`. Create a branch for each user story, for example `feature/search-filters`.
- Write the test first, then the code that makes it pass.
- Open a merge request when you're done, and get one teammate to review it before merging.
- Keep secrets out of the repo: `.env` files are ignored by Git for a reason.
