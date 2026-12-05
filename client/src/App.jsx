import { Routes, Route } from 'react-router-dom';
import Header from './components/Header.jsx';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import CreateRecipePage from './pages/CreateRecipePage.jsx';
import RecipePage from './pages/RecipePage.jsx';
import ShoppingListPage from './pages/ShoppingListPage.jsx';
import SavedPage from './pages/SavedPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import PlannerPage from './pages/PlannerPage.jsx';
import EditRecipePage from './pages/EditRecipePage.jsx';

// The header shows on every page. Underneath it, React shows whichever
// page matches the address: / is the home page and /login is sign in.
// /recipes/:id is one recipe's page, where :id is the recipe's number, e.g. /recipes/1
//
// To add a new page:
// 1. Create it in src/pages, e.g. AboutPage.jsx (copy HomePage.jsx as a start)
// 2. Import it at the top of this file
// 3. Add a <Route> for it below, e.g. <Route path="/about" element={<AboutPage />} />
export default function App() {
  return (
    <>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/recipes/new" element={<CreateRecipePage />} />
          <Route path="/recipes/:id" element={<RecipePage />} />
          <Route path="/recipes/:id/edit" element={<EditRecipePage />} />
          <Route path="/shopping-list" element={<ShoppingListPage />} />
          <Route path="/saved" element={<SavedPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/planner" element={<PlannerPage />} />
        </Routes>
      </main>
    </>
  );
}
