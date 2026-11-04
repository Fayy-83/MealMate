# Group 20 - Recipe & Meal Planning App

CS353 team project. A web app for finding recipes, seeing roughly how much they cost and what their macros are, planning meals for the week and making a shopping list.

## Team

Yuting, Ella, Anjitha, Conor, Darragh, Ryan and Faye

## Built with

- React (Vite) for the front end
- Node.js and Express for the server
- Supabase for the database and login
- Vitest and Supertest for testing

## Running it locally

You'll need Node.js and Git installed.

Install the packages in both folders:

```
cd server
npm install
cd ../client
npm install
```

Then copy `.env.example` to `.env` in both the `server` and `client` folders and fill in the Supabase keys. Ask Conor for them, and don't commit your `.env` files.

Start the server and the client in two separate terminals:

```
cd server
npm run dev
```

```
cd client
npm run dev
```

The API runs on http://localhost:3000 and the site on http://localhost:5173.

## Tests

```
cd server
npm test
```

## Database

The tables and sample data are in the `supabase` folder. If you change anything in the database, update `schema.sql` too so it stays in sync.

## Working on the project

- Don't push straight to main. Make a branch for your story, e.g. `feature/search-bar`
- Write the tests first, then the code
- Open a merge request when you're done and get someone to review it before merging