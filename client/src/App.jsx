import { Routes, Route } from 'react-router-dom';
import Header from './components/Header.jsx';
import HomePage from './pages/HomePage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import CreateRecipePage from './pages/CreateRecipePage.jsx';

// The header shows on every page. Underneath it, React shows whichever
// page matches the address: / is the home page and /login is sign in.
//
// To add a new page:
// 1. Create it in src/pages, e.g. RecipePage.jsx (copy HomePage.jsx as a start)
// 2. Import it at the top of this file
// 3. Add a <Route> for it below, e.g. <Route path="/recipe" element={<RecipePage />} />
export default function App() {
  return (
    <>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/recipes/new" element={<CreateRecipePage />} />
        </Routes>
      </main>
    </>
  );
}
