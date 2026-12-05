# MealMate

CS353 Group 20. A web app for finding recipes and seeing what each one costs and its macros per serving.

## Team

Yuting, Ella, Anjitha, Conor, Darragh, Ryan and Faye

## What it does

- Search recipes by name or ingredient
- Filter by max price per serving, max cook time, high protein (30 g or more), low calorie (500 kcal or less), or recipes that use every ingredient you pick
- See each recipe's estimated price and its calories, protein, carbs and fat per serving, worked out from its ingredients
- Open a recipe to see its ingredients, method and nutrition
- Add your own recipe by picking ingredients and amounts, and edit or delete the recipes you've added
- Make a shopping list from the meals you pick, with the same ingredients added together and an estimated total cost
- Plan your meals for the week, with each day's cost, calories and protein, the week's total, and a shopping list for the week
- Create an account, sign in, and save recipes to come back to on your Saved page
- See your profile: your name and bio, how many recipes you've added and saved, and the recipes you've added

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