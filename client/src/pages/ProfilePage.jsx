import { useState } from 'react'
import './ProfilePage.css'

function ProfilePage() {
    const [name, setName] = useState('Username')
    const [bio, setBio] = useState('')
    const [privacy, setPrivacy] = useState('public')
    const [profileImage, setProfileImage] = useState(null)

    const [editModal, setEditModal] = useState(false)
    const [nameInput, setNameInput] = useState('Username')
    const [bioInput, setBioInput] = useState('')
    const [privacyInput, setPrivacyInput] = useState('public')

    const [recipeModal, setRecipeModal] = useState(false)
    const [recipeName, setRecipeName] = useState('')
    const [recipeDescription, setRecipeDescription] = useState('')
    const [recipeImage, setRecipeImage] = useState('')
    const [recipeRating, setRecipeRating] = useState(0)
    const [recipeTime, setRecipeTime] = useState('')
    const [recipePrice, setRecipePrice] = useState('')
    const [recipeTags, setRecipeTags] = useState('')

    const [recipes, setRecipes] = useState([])
    const [searchTerm, setSearchTerm] = useState('')

    function openEditProfile() {
        setNameInput(name)
        setBioInput(bio)
        setPrivacyInput(privacy)
        setEditModal(true)
    }

    function saveProfile(event) {
        event.preventDefault()

        if (!nameInput.trim()) return

        setName(nameInput.trim())
        setBio(bioInput.trim())
        setPrivacy(privacyInput)
        setEditModal(false)
    }

    function uploadProfilePicture(event) {
        const file = event.target.files[0]
        if (!file) return

        if (!file.type.startsWith('image/')) {
            alert('Please select an image file.')
            return
        }

        setProfileImage(URL.createObjectURL(file))
    }

    function resetRecipeForm() {
        setRecipeName('')
        setRecipeDescription('')
        setRecipeImage('')
        setRecipeRating(0)
        setRecipeTime('')
        setRecipePrice('')
        setRecipeTags('')
    }

    function uploadRecipePicture(event) {
        const file = event.target.files[0]
        if (!file) return

        if (!file.type.startsWith('image/')) {
            alert('Please select an image file.')
            return
        }

        const reader = new FileReader()
        reader.onloadend = () => setRecipeImage(reader.result)
        reader.readAsDataURL(file)
    }

    function addRecipe(event) {
        event.preventDefault()

        if (!recipeName.trim() || !recipeDescription.trim()) return

        if (recipeRating === 0) {
            alert('Please select a recipe rating.')
            return
        }

        const newRecipe = {
            id: Date.now(),
            name: recipeName.trim(),
            description: recipeDescription.trim(),
            image: recipeImage,
            rating: recipeRating,
            time: recipeTime,
            price: recipePrice,
            tags: recipeTags.split(',')
                .map(tag => tag.trim())
                .filter(tag => tag !== ''),
            liked: false,
            saved: false
        }

        setRecipes(previous => [...previous, newRecipe])
        setRecipeModal(false)
        resetRecipeForm()
    }

    function toggleRecipeLike(id) {
        setRecipes(previous =>
            previous.map(recipe =>
                recipe.id === id
                    ? { ...recipe, liked: !recipe.liked }
                    : recipe
            )
        )
    }

    function toggleRecipeSave(id) {
        setRecipes(previous =>
            previous.map(recipe =>
                recipe.id === id
                    ? { ...recipe, saved: !recipe.saved }
                    : recipe
            )
        )
    }

    async function shareRecipe(recipe) {
        const shareText = `${recipe.name}\n\n${recipe.description}`

        if (navigator.share) {
            try {
                await navigator.share({
                    title: recipe.name,
                    text: shareText
                })
            } catch (error) {
                if (error.name !== 'AbortError') {
                    console.error(error)
                }
            }
        } else if (navigator.clipboard) {
            try {
                await navigator.clipboard.writeText(shareText)
                alert('Recipe details copied to clipboard!')
            } catch {
                alert(shareText)
            }
        } else {
            alert(shareText)
        }
    }

    const likedCount = recipes.filter(recipe => recipe.liked).length
    const savedCount = recipes.filter(recipe => recipe.saved).length

    const filteredRecipes = recipes.filter(recipe =>
        recipe.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        recipe.tags.some(tag =>
            tag.toLowerCase().includes(searchTerm.toLowerCase())
        )
    )

    function scrollToRecipes() {
        document.getElementById('my-recipes')?.scrollIntoView({
            behavior: 'smooth'
        })
    }

    function scrollToLikedRecipes() {
        document.getElementById('liked-recipes')?.scrollIntoView({
            behavior: 'smooth'
        })
    }

    return (
        <div className="app-layout">

            {/* LEFT SIDEBAR */}
            <aside className="sidebar">

                <div className="sidebar-logo">
                    <span>MM</span>
                </div>

                <a href="index.html" className="sidebar-link" title="Home">
                    <svg viewBox="0 0 24 24">
                        <path d="M3 10.5L12 3l9 7.5"></path>
                        <path d="M5.5 9.5V21h13V9.5"></path>
                        <path d="M9 21v-7h6v7"></path>
                    </svg>
                </a>

                <button
                    type="button"
                    className="sidebar-link"
                    title="Liked recipes"
                    onClick={scrollToLikedRecipes}
                >
                    <svg viewBox="0 0 24 24">
                        <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8z"></path>
                    </svg>
                </button>

                <button
                    type="button"
                    className="sidebar-link"
                    title="My recipes"
                    onClick={scrollToRecipes}
                >
                    <svg viewBox="0 0 24 24">
                        <path d="M9 6h12"></path>
                        <path d="M9 12h12"></path>
                        <path d="M9 18h12"></path>
                        <circle cx="4" cy="6" r="1"></circle>
                        <circle cx="4" cy="12" r="1"></circle>
                        <circle cx="4" cy="18" r="1"></circle>
                    </svg>
                </button>

                <button
                    type="button"
                    className="sidebar-link"
                    title="Add recipe"
                    onClick={() => {
                        resetRecipeForm()
                        setRecipeModal(true)
                    }}
                >
                    <svg viewBox="0 0 24 24">
                        <path d="M12 5v14"></path>
                        <path d="M5 12h14"></path>
                    </svg>
                </button>

            </aside>

            {/* MAIN CONTENT */}
            <div className="main-content">

                {/* TOP SEARCH BAR */}
                <header className="top-search-header">
                    <div className="top-search-container">

                        <svg viewBox="0 0 24 24">
                            <circle cx="11" cy="11" r="7"></circle>
                            <path d="m16 16 4 4"></path>
                        </svg>

                        <input
                            type="search"
                            placeholder="Search recipes..."
                            value={searchTerm}
                            onChange={event => setSearchTerm(event.target.value)}
                        />

                    </div>
                </header>

                <main className="page-content">

                    {/* PROFILE SECTION */}
                    <section className="profile-section">

                        <div className="profile-banner"></div>

                        <label
                            htmlFor="profile-picture"
                            className="profile-picture"
                        >
                            {profileImage ? (
                                <img src={profileImage} alt="Profile" />
                            ) : (
                                <span>+</span>
                            )}
                        </label>

                        <input
                            type="file"
                            id="profile-picture"
                            className="profile-picture-input"
                            accept="image/*"
                            onChange={uploadProfilePicture}
                        />

                        <div className="profile-info">

                            <div className="profile-top-row">

                                <div className="profile-identity">

                                    <div className="profile-name-row">
                                        <h2>{name}</h2>

                                        <span className="profile-visibility">
                                            {privacy === 'public' ? 'Public' : 'Private'}
                                        </span>
                                    </div>

                                    <p className="profile-username">
                                        @{name.replace(/\s+/g, '').toLowerCase()}
                                    </p>

                                    <button
                                        type="button"
                                        className="main-button profile-edit-button"
                                        onClick={openEditProfile}
                                    >
                                        Edit Profile
                                    </button>

                                </div>

                                {/* FOLLOWING AND FOLLOWERS */}
                                <div className="profile-stats">

                                    <div className="stat-pill">
                                        <svg className="stat-icon" viewBox="0 0 24 24">
                                            <circle cx="12" cy="8" r="4"></circle>
                                            <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"></path>
                                        </svg>

                                        <div className="stat-details">
                                            <strong>0</strong>
                                            <span>Following</span>
                                        </div>
                                    </div>

                                    <div className="stat-pill">
                                        <svg className="stat-icon" viewBox="0 0 24 24">
                                            <circle cx="12" cy="8" r="4"></circle>
                                            <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"></path>
                                        </svg>

                                        <div className="stat-details">
                                            <strong>0</strong>
                                            <span>Followers</span>
                                        </div>
                                    </div>

                                </div>

                            </div>

                            <div className="profile-divider"></div>

                            <div className="profile-bio-row">

                                <p className="profile-bio">{bio}</p>

                                {/* POSTS, LIKED AND SAVED */}
                                <div className="profile-extra-stats">

                                    <div className="stat-pill">
                                        <svg className="stat-icon" viewBox="0 0 24 24">
                                            <rect x="3" y="4" width="18" height="16" rx="2"></rect>
                                            <path d="M7 4v16"></path>
                                            <path d="M17 4v16"></path>
                                        </svg>

                                        <div className="stat-details">
                                            <strong>{recipes.length}</strong>
                                            <span>Posts</span>
                                        </div>
                                    </div>

                                    <div className="stat-pill">
                                        <svg className="stat-icon" viewBox="0 0 24 24">
                                            <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8z"></path>
                                        </svg>

                                        <div className="stat-details">
                                            <strong>{likedCount}</strong>
                                            <span>Liked</span>
                                        </div>
                                    </div>

                                    <div className="stat-pill">
                                        <svg className="stat-icon" viewBox="0 0 24 24">
                                            <path d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18l-6-4-6 4z"></path>
                                        </svg>

                                        <div className="stat-details">
                                            <strong>{savedCount}</strong>
                                            <span>Saved</span>
                                        </div>
                                    </div>

                                </div>

                            </div>

                        </div>
                    </section>

                    {/* MY RECIPES */}
                    <section className="recipes-section" id="my-recipes">

                        <div className="section-heading">
                            <h2>My Recipes</h2>

                            <button
                                type="button"
                                className="main-button"
                                onClick={() => {
                                    resetRecipeForm()
                                    setRecipeModal(true)
                                }}
                            >
                                + Add Recipe
                            </button>
                        </div>

                        <div className="recipe-grid">

                            {filteredRecipes.length === 0 ? (
                                searchTerm ? (
                                    <p className="no-recipes-message">
                                        No recipes found.
                                    </p>
                                ) : null
                            ) : (
                                filteredRecipes.map(recipe => (
                                    <article
                                        className="recipe-card"
                                        key={recipe.id}
                                        id={recipe.liked ? 'liked-recipes' : undefined}
                                    >

                                        <div className="recipe-card-image-container">
                                            {recipe.image ? (
                                                <img
                                                    src={recipe.image}
                                                    alt={recipe.name}
                                                    className="added-recipe-image"
                                                />
                                            ) : (
                                                <div className="recipe-image-placeholder">
                                                    No image uploaded
                                                </div>
                                            )}
                                        </div>

                                        <div className="added-recipe-details">

                                            <div className="recipe-title-row">

                                                <h3>{recipe.name}</h3>

                                                <div className="recipe-action-icons">

                                                    <button
                                                        type="button"
                                                        className={`recipe-icon-button ${recipe.liked ? 'liked' : ''}`}
                                                        onClick={() => toggleRecipeLike(recipe.id)}
                                                        title="Like recipe"
                                                    >
                                                        <svg viewBox="0 0 24 24"
                                                            fill={recipe.liked ? 'currentColor' : 'none'}>
                                                            <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8z"></path>
                                                        </svg>
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="recipe-icon-button"
                                                        onClick={() => shareRecipe(recipe)}
                                                        title="Share recipe"
                                                    >
                                                        <svg viewBox="0 0 24 24">
                                                            <path d="M12 16V3"></path>
                                                            <path d="m7 8 5-5 5 5"></path>
                                                            <path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"></path>
                                                        </svg>
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className={`recipe-icon-button ${recipe.saved ? 'saved' : ''}`}
                                                        onClick={() => toggleRecipeSave(recipe.id)}
                                                        title="Save recipe"
                                                    >
                                                        <svg viewBox="0 0 24 24"
                                                            fill={recipe.saved ? 'currentColor' : 'none'}>
                                                            <path d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18l-6-4-6 4z"></path>
                                                        </svg>
                                                    </button>

                                                </div>
                                            </div>

                                            <div className="recipe-card-rating">
                                                <span className="recipe-card-stars">
                                                    {'★'.repeat(recipe.rating)}
                                                    {'☆'.repeat(5 - recipe.rating)}
                                                </span>
                                                <span>{recipe.rating}/5</span>
                                            </div>

                                            <div className="recipe-card-info">

                                                {recipe.time && (
                                                    <div className="recipe-info-pill">
                                                        <svg viewBox="0 0 24 24">
                                                            <circle cx="12" cy="12" r="9"></circle>
                                                            <path d="M12 7v5l3 2"></path>
                                                        </svg>
                                                        <span>{recipe.time} minutes</span>
                                                    </div>
                                                )}

                                                {recipe.price !== '' && (
                                                    <div className="recipe-info-pill price-pill">
                                                        <span className="recipe-euro-icon">€</span>
                                                        <span>{Number(recipe.price).toFixed(2)}</span>
                                                    </div>
                                                )}

                                                {recipe.tags.map((tag, index) => (
                                                    <div className="recipe-info-pill tag-pill" key={index}>
                                                        <svg viewBox="0 0 24 24">
                                                            <path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"></path>
                                                            <circle cx="7.5" cy="7.5" r="1"></circle>
                                                        </svg>
                                                        <span>{tag}</span>
                                                    </div>
                                                ))}

                                            </div>

                                            <p className="recipe-description">
                                                {recipe.description}
                                            </p>

                                        </div>
                                    </article>
                                ))
                            )}

                        </div>
                    </section>

                </main>
            </div>

            {/* EDIT PROFILE POPUP */}
            {editModal && (
                <div className="modal" onClick={() => setEditModal(false)}>
                    <div
                        className="modal-content"
                        onClick={event => event.stopPropagation()}
                    >

                        <h2>Edit Profile</h2>

                        <form onSubmit={saveProfile}>

                            <label htmlFor="name-input">Name</label>
                            <input
                                id="name-input"
                                type="text"
                                value={nameInput}
                                onChange={event => setNameInput(event.target.value)}
                                required
                            />

                            <label htmlFor="bio-input">Bio</label>
                            <textarea
                                id="bio-input"
                                placeholder="Write something about yourself"
                                value={bioInput}
                                onChange={event => setBioInput(event.target.value)}
                            />

                            <label htmlFor="privacy-input">Account Visibility</label>
                            <select
                                id="privacy-input"
                                value={privacyInput}
                                onChange={event => setPrivacyInput(event.target.value)}
                            >
                                <option value="public">Public</option>
                                <option value="private">Private</option>
                            </select>

                            <div className="modal-buttons">
                                <button
                                    type="button"
                                    className="cancel-button"
                                    onClick={() => setEditModal(false)}
                                >
                                    Cancel
                                </button>

                                <button type="submit" className="main-button">
                                    Save Changes
                                </button>
                            </div>

                        </form>
                    </div>
                </div>
            )}

            {/* ADD RECIPE POPUP */}
            {recipeModal && (
                <div className="modal" onClick={() => setRecipeModal(false)}>
                    <div
                        className="modal-content add-recipe-modal"
                        onClick={event => event.stopPropagation()}
                    >

                        <h2>Add Recipe</h2>

                        <form onSubmit={addRecipe}>

                            <label htmlFor="recipe-picture">Recipe Picture</label>

                            <label htmlFor="recipe-picture" className="recipe-upload-area">
                                {recipeImage ? (
                                    <img
                                        src={recipeImage}
                                        alt="Recipe preview"
                                        className="recipe-upload-preview"
                                    />
                                ) : (
                                    <div className="recipe-upload-placeholder">
                                        <span className="recipe-upload-icon">+</span>
                                        <span>Upload a recipe picture</span>
                                    </div>
                                )}
                            </label>

                            <input
                                type="file"
                                id="recipe-picture"
                                className="recipe-picture-input"
                                accept="image/*"
                                onChange={uploadRecipePicture}
                            />

                            <label htmlFor="recipe-name">Recipe Name</label>
                            <input
                                id="recipe-name"
                                type="text"
                                placeholder="Enter recipe name"
                                value={recipeName}
                                onChange={event => setRecipeName(event.target.value)}
                                required
                            />

                            <label htmlFor="recipe-description">Recipe Description</label>
                            <textarea
                                id="recipe-description"
                                placeholder="Describe your recipe..."
                                value={recipeDescription}
                                onChange={event => setRecipeDescription(event.target.value)}
                                required
                            />

                            <label>Recipe Rating</label>

                            <div className="recipe-rating-input">
                                {[1, 2, 3, 4, 5].map(star => (
                                    <button
                                        type="button"
                                        key={star}
                                        className={star <= recipeRating ? 'star-selected' : ''}
                                        onClick={() => setRecipeRating(star)}
                                    >
                                        ★
                                    </button>
                                ))}
                            </div>

                            <label htmlFor="recipe-time">Cooking Time</label>
                            <input
                                id="recipe-time"
                                type="number"
                                placeholder="Minutes..."
                                min="1"
                                value={recipeTime}
                                onChange={event => setRecipeTime(event.target.value)}
                            />

                            <label htmlFor="recipe-price">Price (€)</label>

                            <div className="recipe-price-input">
                                <input
                                    id="recipe-price"
                                    type="number"
                                    placeholder="Enter price"
                                    min="0"
                                    step="0.01"
                                    value={recipePrice}
                                    onChange={event => setRecipePrice(event.target.value)}
                                />
                            </div>

                            <label htmlFor="recipe-tags">Tags</label>
                            <input
                                id="recipe-tags"
                                type="text"
                                placeholder="e.g. Healthy"
                                value={recipeTags}
                                onChange={event => setRecipeTags(event.target.value)}
                            />

                            <small className="recipe-tags-help">
                                Separate each tag with a comma.
                            </small>

                            <div className="modal-buttons">
                                <button
                                    type="button"
                                    className="cancel-button"
                                    onClick={() => setRecipeModal(false)}
                                >
                                    Cancel
                                </button>

                                <button type="submit" className="main-button">
                                    Add Recipe
                                </button>
                            </div>

                        </form>
                    </div>
                </div>
            )}

        </div>
    )
}

export default ProfilePage