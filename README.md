# MealMate

CS353 Group 20. A web app for finding recipes and seeing what each one costs and its macros per serving.

## Team

Yuting, Ella, Anjitha, Conor, Darragh, Ryan and Faye

## What it does

- Search recipes by name or ingredient
- Filter by max price per serving, high protein (30 g or more) or low calorie (500 kcal or less)
- See each recipe's estimated price and its calories, protein, carbs and fat per serving, worked out from its ingredients
- Open a recipe to see its ingredients, method and nutrition
- Add your own recipe by picking ingredients and amounts
- Create an account, sign in and sign out

Still to come: a profile page, and cook time and ingredient filters on the home page (the server already supports both).

## Built with

- React (Vite) for the site
- Node.js and Express for the server
- Supabase for the database and accounts
- Vitest and Supertest for tests

## Folders

- `client`: the React site
- `server`: the API that works out prices and macros
- `supabase`: the database tables and sample data

## Running it

Copy `.env.example` to `.env` in both `server` and `client` (ask Conor for the keys, and never commit `.env`). Then run `npm install` and `npm run dev` in each folder. The site opens at http://localhost:5173, and `npx vitest run` in either folder runs the tests.

We work on feature branches, write tests first, and merge through reviewed merge requests.