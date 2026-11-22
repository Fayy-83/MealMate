
import './LoginPage.css';

export default function LoginPage() {
  return (
    <main className="login-page">
      <section className="food-panel">
        <img
          className="food-photo"
          src="https://www.tasteofhome.com/wp-content/uploads/2025/02/Favorite-Mediterranean-Salad_EXPS_TOHcom25_41556_MD_P2_02_05_1b.jpg"
          alt="A colourful fresh salad"
        />

        <div className="recipe-card">
          <p className="recipe-label">TODAY'S PICK</p>
          <h2>Sunset citrus salad</h2>
          <p className="recipe-meta">
            ◷ 20 min　♧ Serves 4　♨ Easy
          </p>
          <ul>
            <li>Ripe cherry tomatoes</li>
            <li>Blood orange slices</li>
            <li>Crumbled feta & basil</li>
          </ul>
        </div>
      </section>

      <section className="login-panel">
        <div className="brand-icon">♧</div>
        <p className="welcome-label">WELCOME TO MEALMATE</p>

        <h1>
          Welcome to your <span>recipe box</span>
        </h1>

        <p className="intro">
          Save the dishes you love, plan what to cook,
          and share them with friends.
        </p>

        <div className="login-card">
          <div className="tab-row">
            <button className="tab active" type="button">
              Sign in
            </button>
            <button className="tab" type="button">
              Create account
            </button>
          </div>

          <form>
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              placeholder="you@kitchen.com"
            />

            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="••••••••"
            />

            <button className="sign-in-button" type="button">
              Sign in
            </button>
          </form>
        </div>

        <p className="footer-note">
          Cook something colourful today.
        </p>
      </section>
    </main>
  );
}
