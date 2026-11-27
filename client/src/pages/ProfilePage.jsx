
import { useState } from 'react'
import './ProfilePage.css'

function Icon({ paths = [], children, ...props }) {
    return (
        <svg viewBox="0 0 24 24" {...props}>
            {paths.map(d => <path key={d} d={d}></path>)}
            {children}
        </svg>
    )
}

function StatPill({ icon, value, label }) {
    return (
        <div className="stat-pill">{icon}<div className="stat-details"><strong>{value}</strong><span>{label}</span></div></div>
    )
}

function pickImage(event, onValid) {
    const file = event.target.files[0]
    if (!file) return
    if (file.type.startsWith('image/')) onValid(file)
    else alert('Please select an image file.')
}

const scrollToId = id => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

function Modal({ onClose, className = '', title, onSubmit, children }) {
    return (
        <div className="modal" onClick={onClose}>
            <div className={`modal-content ${className}`.trim()} onClick={event => event.stopPropagation()}>
                <h2>{title}</h2>
                <form onSubmit={onSubmit}>{children}</form>
            </div>
        </div>
    )
}

function ModalButtons({ onCancel, submitText }) {
    return (
        <div className="modal-buttons">
            <button type="button" className="cancel-button" onClick={onCancel}>Cancel</button>
            <button type="submit" className="main-button">{submitText}</button>
        </div>
    )
}

function ProfilePage() {
    const [name, setName] = useState('Username')
    const [bio, setBio] = useState('')
    const [privacy, setPrivacy] = useState('public')
    const [profileImage, setProfileImage] = useState(null)
    const [editModal, setEditModal] = useState(false)
    const [edit, setEdit] = useState({ name: 'Username', bio: '', privacy: 'public' })
    const [recipeModal, setRecipeModal] = useState(false)
    const [form, setForm] = useState({ name: '', description: '', image: '', rating: 0, time: '', price: '', tags: '' })
    const [recipes, setRecipes] = useState([])
    const [searchTerm, setSearchTerm] = useState('')

    const setEditField = key => event => setEdit({ ...edit, [key]: event.target.value })
    const setField = key => event => setForm({ ...form, [key]: event.target.value })

    const openEditProfile = () => { setEdit({ name, bio, privacy }); setEditModal(true) }

    function saveProfile(event) {
        event.preventDefault()
        if (!edit.name.trim()) return
        setName(edit.name.trim())
        setBio(edit.bio.trim())
        setPrivacy(edit.privacy)
        setEditModal(false)
    }

    const resetRecipeForm = () => setForm({ name: '', description: '', image: '', rating: 0, time: '', price: '', tags: '' })
    const openRecipeModal = () => { resetRecipeForm(); setRecipeModal(true) }

    function uploadRecipePicture(event) {
        pickImage(event, file => {
            const reader = new FileReader()
            reader.onloadend = () => setForm(previous => ({ ...previous, image: reader.result }))
            reader.readAsDataURL(file)
        })
    }

    function addRecipe(event) {
        event.preventDefault()
        if (!form.name.trim() || !form.description.trim()) return
        if (form.rating === 0) return alert('Please select a recipe rating.')
        const tags = form.tags.split(',').map(tag => tag.trim()).filter(tag => tag !== '')
        const newRecipe = { ...form, id: Date.now(), name: form.name.trim(), description: form.description.trim(), tags, liked: false, saved: false }
        setRecipes(previous => [...previous, newRecipe])
        setRecipeModal(false)
        resetRecipeForm()
    }

    const toggleRecipe = (id, key) =>
        setRecipes(previous => previous.map(r => (r.id === id ? { ...r, [key]: !r[key] } : r)))

    async function shareRecipe(recipe) {
        const shareText = `${recipe.name}\n\n${recipe.description}`
        if (navigator.share) {
            try { await navigator.share({ title: recipe.name, text: shareText }) }
            catch (error) { if (error.name !== 'AbortError') console.error(error) }
        } else if (navigator.clipboard) {
            try { await navigator.clipboard.writeText(shareText); alert('Recipe details copied to clipboard!') }
            catch { alert(shareText) }
        } else {
            alert(shareText)
        }
    }

    const likedCount = recipes.filter(recipe => recipe.liked).length
    const savedCount = recipes.filter(recipe => recipe.saved).length
    const term = searchTerm.toLowerCase()
    const filteredRecipes = recipes.filter(recipe =>
        recipe.name.toLowerCase().includes(term) || recipe.tags.some(tag => tag.toLowerCase().includes(term))
    )

    const personIcon = <Icon className="stat-icon" paths={['M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7']}><circle cx="12" cy="8" r="4"></circle></Icon>

    return (
        <div className="app-layout">
            <aside className="sidebar">
                <div className="sidebar-logo"><span>MM</span></div>
                <a href="index.html" className="sidebar-link" title="Home">
                    <Icon paths={['M3 10.5L12 3l9 7.5', 'M5.5 9.5V21h13V9.5', 'M9 21v-7h6v7']} />
                </a>
                <button type="button" className="sidebar-link" title="Liked recipes" onClick={() => scrollToId('liked-recipes')}>
                    <Icon paths={['M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8z']} />
                </button>
                <button type="button" className="sidebar-link" title="My recipes" onClick={() => scrollToId('my-recipes')}>
                    <Icon paths={['M9 6h12', 'M9 12h12', 'M9 18h12']}>
                        <circle cx="4" cy="6" r="1"></circle>
                        <circle cx="4" cy="12" r="1"></circle>
                        <circle cx="4" cy="18" r="1"></circle>
                    </Icon>
                </button>
                <button type="button" className="sidebar-link" title="Add recipe" onClick={openRecipeModal}>
                    <Icon paths={['M12 5v14', 'M5 12h14']} />
                </button>
            </aside>
            <div className="main-content">
                <header className="top-search-header">
                    <div className="top-search-container">
                        <Icon paths={['m16 16 4 4']}><circle cx="11" cy="11" r="7"></circle></Icon>
                        <input type="search" placeholder="Search recipes..." value={searchTerm}
                            onChange={event => setSearchTerm(event.target.value)} />
                    </div>
                </header>
                <main className="page-content">
                    <section className="profile-section">
                        <div className="profile-banner"></div>
                        <label htmlFor="profile-picture" className="profile-picture">
                            {profileImage ? <img src={profileImage} alt="Profile" /> : <span>+</span>}
                        </label>
                        <input type="file" id="profile-picture" className="profile-picture-input" accept="image/*"
                            onChange={event => pickImage(event, file => setProfileImage(URL.createObjectURL(file)))} />
                        <div className="profile-info">
                            <div className="profile-top-row">
                                <div className="profile-identity">
                                    <div className="profile-name-row">
                                        <h2>{name}</h2>
                                        <span className="profile-visibility">{privacy === 'public' ? 'Public' : 'Private'}</span>
                                    </div>
                                    <p className="profile-username">@{name.replace(/\s+/g, '').toLowerCase()}</p>
                                    <button type="button" className="main-button profile-edit-button" onClick={openEditProfile}>
                                        Edit Profile
                                    </button>
                                </div>
                                <div className="profile-stats">
                                    <StatPill icon={personIcon} value={0} label="Following" />
                                    <StatPill icon={personIcon} value={0} label="Followers" />
                                </div>
                            </div>
                            <div className="profile-divider"></div>
                            <div className="profile-bio-row">
                                <p className="profile-bio">{bio}</p>
                                <div className="profile-extra-stats">
                                    <StatPill
                                        icon={
                                            <Icon className="stat-icon" paths={['M7 4v16', 'M17 4v16']}>
                                                <rect x="3" y="4" width="18" height="16" rx="2"></rect>
                                            </Icon>
                                        }
                                        value={recipes.length}
                                        label="Posts"
                                    />
                                    <StatPill icon={<Icon className="stat-icon" paths={['M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8z']} />} value={likedCount} label="Liked" />
                                    <StatPill icon={<Icon className="stat-icon" paths={['M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18l-6-4-6 4z']} />} value={savedCount} label="Saved" />
                                </div>
                            </div>
                        </div>
                    </section>
                    <section className="recipes-section" id="my-recipes">
                        <div className="section-heading">
                            <h2>My Recipes</h2>
                            <button type="button" className="main-button" onClick={openRecipeModal}>+ Add Recipe</button>
                        </div>
                        <div className="recipe-grid">
                            {privacy === 'private' ? (
                                <p className="no-recipes-message">This profile is private.</p>
                            ) : filteredRecipes.length === 0 ? (
                                searchTerm ? <p className="no-recipes-message">No recipes found.</p> : null
                            ) : (
                                filteredRecipes.map(recipe => (
                                    <article className="recipe-card" key={recipe.id} id={recipe.liked ? 'liked-recipes' : undefined}>
                                        <div className="recipe-card-image-container">
                                            {recipe.image ? (
                                                <img src={recipe.image} alt={recipe.name} className="added-recipe-image" />
                                            ) : (
                                                <div className="recipe-image-placeholder">No image uploaded</div>
                                            )}
                                        </div>
                                        <div className="added-recipe-details">
                                            <div className="recipe-title-row">
                                                <h3>{recipe.name}</h3>
                                                <div className="recipe-action-icons">
                                                    <button type="button" title="Like recipe"
                                                        className={`recipe-icon-button ${recipe.liked ? 'liked' : ''}`}
                                                        onClick={() => toggleRecipe(recipe.id, 'liked')}>
                                                        <Icon paths={['M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8z']} fill={recipe.liked ? 'currentColor' : 'none'} />
                                                    </button>
                                                    <button type="button" title="Share recipe" className="recipe-icon-button"
                                                        onClick={() => shareRecipe(recipe)}>
                                                        <Icon paths={['M12 16V3', 'm7 8 5-5 5 5', 'M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6']} />
                                                    </button>
                                                    <button type="button" title="Save recipe"
                                                        className={`recipe-icon-button ${recipe.saved ? 'saved' : ''}`}
                                                        onClick={() => toggleRecipe(recipe.id, 'saved')}>
                                                        <Icon paths={['M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18l-6-4-6 4z']} fill={recipe.saved ? 'currentColor' : 'none'} />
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
                                                        <Icon paths={['M12 7v5l3 2']}><circle cx="12" cy="12" r="9"></circle></Icon>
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
                                                        <Icon paths={['M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z']}>
                                                            <circle cx="7.5" cy="7.5" r="1"></circle>
                                                        </Icon>
                                                        <span>{tag}</span>
                                                    </div>
                                                ))}
                                            </div>
                                            <p className="recipe-description">{recipe.description}</p>
                                        </div>
                                    </article>
                                ))
                            )}
                        </div>
                    </section>
                </main>
            </div>
            {editModal && (
                <Modal title="Edit Profile" onClose={() => setEditModal(false)} onSubmit={saveProfile}>
                    <label htmlFor="name-input">Name</label>
                    <input id="name-input" type="text" value={edit.name} onChange={setEditField('name')} required />
                    <label htmlFor="bio-input">Bio</label>
                    <textarea id="bio-input" placeholder="Write something about yourself"
                        value={edit.bio} onChange={setEditField('bio')} />
                    <label htmlFor="privacy-input">Account Visibility</label>
                    <select id="privacy-input" value={edit.privacy} onChange={setEditField('privacy')}>
                        <option value="public">Public</option>
                        <option value="private">Private</option>
                    </select>
                    <ModalButtons onCancel={() => setEditModal(false)} submitText="Save Changes" />
                </Modal>
            )}
            {recipeModal && (
                <Modal title="Add Recipe" className="add-recipe-modal" onClose={() => setRecipeModal(false)} onSubmit={addRecipe}>
                    <label htmlFor="recipe-picture">Recipe Picture</label>
                    <label htmlFor="recipe-picture" className="recipe-upload-area">
                        {form.image ? (
                            <img src={form.image} alt="Recipe preview" className="recipe-upload-preview" />
                        ) : (
                            <div className="recipe-upload-placeholder">
                                <span className="recipe-upload-icon">+</span>
                                <span>Upload a recipe picture</span>
                            </div>
                        )}
                    </label>
                    <input type="file" id="recipe-picture" className="recipe-picture-input" accept="image/*"
                        onChange={uploadRecipePicture} />
                    <label htmlFor="recipe-name">Recipe Name</label>
                    <input id="recipe-name" type="text" placeholder="Enter recipe name"
                        value={form.name} onChange={setField('name')} required />
                    <label htmlFor="recipe-description">Recipe Description</label>
                    <textarea id="recipe-description" placeholder="Describe your recipe..."
                        value={form.description} onChange={setField('description')} required />
                    <label>Recipe Rating</label>
                    <div className="recipe-rating-input">
                        {[1, 2, 3, 4, 5].map(star => (
                            <button type="button" key={star} className={star <= form.rating ? 'star-selected' : ''}
                                onClick={() => setForm({ ...form, rating: star })}>
                                ★
                            </button>
                        ))}
                    </div>
                    <label htmlFor="recipe-time">Cooking Time</label>
                    <input id="recipe-time" type="number" placeholder="Minutes..." min="1"
                        value={form.time} onChange={setField('time')} />
                    <label htmlFor="recipe-price">Price (€)</label>
                    <div className="recipe-price-input">
                        <input id="recipe-price" type="number" placeholder="Enter price" min="0" step="0.01"
                            value={form.price} onChange={setField('price')} />
                    </div>
                    <label htmlFor="recipe-tags">Tags</label>
                    <input id="recipe-tags" type="text" placeholder="e.g. Healthy"
                        value={form.tags} onChange={setField('tags')} />
                    <small className="recipe-tags-help">Separate each tag with a comma.</small>
                    <ModalButtons onCancel={() => setRecipeModal(false)} submitText="Add Recipe" />
                </Modal>
            )}
        </div>
    )
}
export default ProfilePage
