import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import RecipeCard from '../components/RecipeCard.jsx';
import { BookmarkIcon, ListIcon } from '../components/Icons.jsx';
import { useUser } from '../lib/useUser.js';
import { getProfile, updateProfile, MAX_NAME_LENGTH } from '../lib/profile.js';
import { getSavedRecipeIds } from '../lib/savedRecipes.js';
import './ProfilePage.css';

// The profile page (/profile), based on Anjitha's design: a banner with the
// person's initial, their name and email, how many recipes they've added and
// saved, their bio, and the recipes they've added.
// - The name and bio come from the profiles table, and "Edit profile" saves them there
// - "My recipes" are the recipes created while signed in (their author_id is this person)
export default function ProfilePage() {
  const user = useUser();
  const userId = user?.id;

  const [profile, setProfile] = useState(null); // { display_name, bio }
  const [myRecipes, setMyRecipes] = useState([]);
  const [recipesFailed, setRecipesFailed] = useState(false);
  const [savedCount, setSavedCount] = useState(0);
  const [status, setStatus] = useState('loading'); // 'loading', 'ready' or 'error'
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);

  // Once we know who's signed in, load their profile, saved recipes and recipes, all at once
  useEffect(() => {
    if (!userId) return;
    let ignore = false; // set if the page closes before the answers arrive

    async function loadProfile() {
      const [profileResult, savedResult, allRecipes] = await Promise.all([
        getProfile(userId),
        getSavedRecipeIds(userId),
        fetch('/api/recipes')
          .then((res) => (res.ok ? res.json() : null))
          .catch(() => null),
      ]);
      if (ignore) return;

      if (profileResult.error) {
        setError(profileResult.error);
        setStatus('error');
        return;
      }
      setProfile(profileResult.profile);
      setSavedCount(savedResult.ids.length);
      if (allRecipes) {
        setMyRecipes(allRecipes.filter((recipe) => recipe.author_id === userId));
      } else {
        setRecipesFailed(true);
      }
      setStatus('ready');
    }

    loadProfile();
    return () => {
      ignore = true;
    };
  }, [userId]);

  // Still checking who's signed in
  if (user === undefined) return null;

  if (user === null) {
    return (
      <section className="profile-page">
        <p className="profile-status">
          <Link to="/login">Sign in</Link> to see your profile.
        </p>
      </section>
    );
  }

  if (status === 'loading') {
    return (
      <section className="profile-page">
        <p className="profile-status" role="status">
          Loading your profile…
        </p>
      </section>
    );
  }

  if (status === 'error') {
    return (
      <section className="profile-page">
        <p className="profile-status profile-error" role="alert">
          {error}
        </p>
      </section>
    );
  }

  // No name set yet? Use the start of their email, e.g. "aoife" for aoife@example.com
  const name = profile.display_name || user.email.split('@')[0];

  return (
    <section className="profile-page">
      <div className="profile-card">
        <div className="profile-banner" />
        <div className="profile-avatar" aria-hidden="true">
          {name.charAt(0).toUpperCase()}
        </div>

        <div className="profile-info">
          <div className="profile-top-row">
            <div>
              <h2 className="profile-name">{name}</h2>
              <p className="profile-email">{user.email}</p>
              <button type="button" className="button" onClick={() => setEditing(true)}>
                Edit profile
              </button>
            </div>

            <div className="profile-stats">
              <p className="profile-stat">
                <ListIcon />
                {`${myRecipes.length} ${myRecipes.length === 1 ? 'recipe' : 'recipes'}`}
              </p>
              <Link to="/saved" className="profile-stat">
                <BookmarkIcon filled />
                {`${savedCount} saved`}
              </Link>
            </div>
          </div>

          <div className="profile-divider" />
          {profile.bio ? (
            <p className="profile-bio">{profile.bio}</p>
          ) : (
            <p className="profile-bio profile-bio-empty">No bio yet. Click Edit profile to add one.</p>
          )}
        </div>
      </div>

      <section className="profile-recipes" aria-labelledby="my-recipes-title">
        <div className="profile-recipes-heading">
          <h2 id="my-recipes-title">My recipes</h2>
          <Link to="/recipes/new" className="button">
            + Add a recipe
          </Link>
        </div>

        {recipesFailed && (
          <p className="profile-status profile-error" role="alert">
            Your recipes couldn't be loaded. Refresh the page to try again.
          </p>
        )}

        {!recipesFailed && myRecipes.length === 0 && (
          <p className="profile-status">
            You haven't added any recipes yet. Recipes you create while signed in show up here.
          </p>
        )}

        {myRecipes.length > 0 && (
          // recipe-list is the same list style as the home page (HomePage.css)
          <ul className="recipe-list">
            {myRecipes.map((recipe) => (
              <li key={recipe.id}>
                <RecipeCard recipe={recipe} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {editing && (
        <EditProfileDialog
          userId={userId}
          profile={profile}
          onClose={() => setEditing(false)}
          onSaved={(newProfile) => {
            setProfile(newProfile);
            setEditing(false);
          }}
        />
      )}
    </section>
  );
}

// The "Edit profile" box that opens over the page.
// Clicking outside it, Cancel, or the Escape key closes it without saving.
function EditProfileDialog({ userId, profile, onClose, onSaved }) {
  const [name, setName] = useState(profile.display_name ?? '');
  const [bio, setBio] = useState(profile.bio ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  async function handleSubmit(event) {
    event.preventDefault(); // stop the browser reloading the page
    setSaving(true);
    setError('');

    const result = await updateProfile(userId, { name, bio });

    setSaving(false);
    if (result.error) {
      setError(result.error);
    } else {
      onSaved({ display_name: name.trim() || null, bio: bio.trim() || null });
    }
  }

  return (
    <div className="profile-dialog-backdrop" onClick={onClose}>
      <div
        className="profile-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-profile-title"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="edit-profile-title">Edit profile</h2>
        <form onSubmit={handleSubmit}>
          <label htmlFor="profile-name">Name</label>
          <input
            id="profile-name"
            className="input"
            value={name}
            maxLength={MAX_NAME_LENGTH}
            onChange={(event) => setName(event.target.value)}
            autoFocus
          />

          <label htmlFor="profile-bio">Bio</label>
          <textarea
            id="profile-bio"
            rows="4"
            placeholder="A line about you and what you like to cook"
            value={bio}
            onChange={(event) => setBio(event.target.value)}
          />

          {error && (
            <p className="profile-error" role="alert">
              {error}
            </p>
          )}

          <div className="profile-dialog-buttons">
            <button type="button" className="profile-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="button" disabled={saving}>
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
