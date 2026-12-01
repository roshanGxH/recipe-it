import React, { useState, useEffect, useContext, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { useToast } from '../../context/useToast';
import SafeImage from '../../components/ui/SafeImage';
import ConfirmModal from '../../components/ui/ConfirmModal';
import {
  IoSearchOutline,
  IoCloseOutline,
  IoTimeOutline,
  IoPeopleOutline,
  IoTrashOutline,
  IoCreateOutline,
  IoRestaurantOutline,
  IoRefreshOutline,
  IoAddOutline,
} from 'react-icons/io5';
import { LuChefHat } from 'react-icons/lu';

const CATEGORIES = [
  { id: 'all', label: 'All Recipes' },
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
  { id: 'appetizers', label: 'Appetizers' },
  { id: 'desserts', label: 'Desserts' },
  { id: 'drinks', label: 'Drinks' },
];

const RecipeSkeleton = () => (
  <div className="bg-white rounded-2xl overflow-hidden shadow-card border border-gray-100 animate-pulse flex flex-col">
    <div className="aspect-[16/10] bg-surfaceMuted" />
    <div className="p-6 space-y-3 flex-1 flex flex-col">
      <div className="h-5 bg-surfaceMuted rounded-md w-3/4" />
      <div className="h-3.5 bg-surfaceMuted rounded-md w-full" />
      <div className="h-3.5 bg-surfaceMuted rounded-md w-5/6" />
      <div className="pt-4 mt-auto border-t border-gray-100 flex items-center justify-between">
        <div className="h-3.5 bg-surfaceMuted rounded w-24" />
        <div className="h-3.5 bg-surfaceMuted rounded w-20" />
      </div>
    </div>
  </div>
);

const Home = () => {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [error, setError] = useState('');

  // Delete modal state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const { API_URL, user, token } = useContext(AuthContext);
  const toast = useToast();

  const fetchRecipes = useCallback(
    async (categoryOverride = selectedCategory, searchOverride = activeSearch) => {
      setLoading(true);
      setError('');
      try {
        const url = new URL(`${API_URL}/recipes`, window.location.origin);
        if (categoryOverride && categoryOverride !== 'all') {
          url.searchParams.append('category', categoryOverride);
        }
        if (searchOverride.trim()) {
          url.searchParams.append('search', searchOverride.trim());
        }

        const response = await fetch(url.toString());
        const data = await response.json();

        if (data.success) {
          setRecipes(data.data || []);
        } else {
          setError(data.message || 'Failed to fetch recipes.');
        }
      } catch (err) {
        console.error(err);
        setError('Unable to reach the recipe server. Please check your connection and try again.');
      } finally {
        setLoading(false);
      }
    },
    [API_URL, selectedCategory, activeSearch]
  );

  useEffect(() => {
    fetchRecipes(selectedCategory, activeSearch);
  }, [selectedCategory, activeSearch, fetchRecipes]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setActiveSearch(search);
  };

  const handleClearSearch = () => {
    setSearch('');
    setActiveSearch('');
  };

  const handleResetFilters = () => {
    setSearch('');
    setActiveSearch('');
    setSelectedCategory('all');
    setSortBy('newest');
  };

  const sortedRecipes = useMemo(() => {
    const list = [...recipes];
    if (sortBy === 'title') {
      return list.sort((a, b) => a.title.localeCompare(b.title));
    }
    if (sortBy === 'servings') {
      return list.sort((a, b) => (b.servings || 0) - (a.servings || 0));
    }
    return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [recipes, sortBy]);

  const confirmDeleteRecipe = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const response = await fetch(`${API_URL}/recipes/${deleteTarget._id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await response.json();
      if (data.success) {
        setRecipes((prev) => prev.filter((r) => r._id !== deleteTarget._id));
        toast.success(`"${deleteTarget.title}" was deleted.`);
        setDeleteTarget(null);
      } else {
        toast.error(data.message || 'Failed to delete recipe.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Error deleting recipe. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="pb-20">
      {/* Hero Banner */}
      <section className="relative bg-secondary text-white overflow-hidden">
        <div className="absolute inset-0 bg-radial-warm pointer-events-none" />
        <div
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)',
            backgroundSize: '22px 22px',
          }}
        />

        <div className="relative max-w-4xl mx-auto px-6 py-16 sm:py-20 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold tracking-wider uppercase text-btnLight mb-6">
            <IoRestaurantOutline className="w-3.5 h-3.5" />
            <span>Curated Kitchen Collection</span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold font-serif leading-[1.12] tracking-tight text-white">
            Unleash Your <span className="text-btnLight italic font-normal">Inner Chef</span>
          </h1>

          <p className="text-gray-300 text-base sm:text-lg max-w-2xl mx-auto mt-5 leading-relaxed">
            Discover, cook, and share tested recipes crafted by passionate home cooks—or let our AI
            Chef transform what&apos;s already in your pantry.
          </p>

          {/* Search Form */}
          <form
            onSubmit={handleSearchSubmit}
            className="max-w-xl mx-auto mt-9 flex items-center bg-white rounded-full p-1.5 shadow-elevated border border-white/20"
          >
            <div className="flex items-center flex-1 pl-4 pr-2">
              <IoSearchOutline className="w-5 h-5 text-gray-400 flex-shrink-0" />
              <input
                type="text"
                placeholder="Search pasta, bruschetta, desserts..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search recipes"
                className="w-full bg-transparent border-0 outline-none text-secondary pl-2.5 py-2 text-sm placeholder-gray-400"
              />
              {search && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Clear search"
                  className="p-1 rounded-full text-gray-400 hover:text-secondary hover:bg-gray-100 transition-colors"
                >
                  <IoCloseOutline className="w-4 h-4" />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="bg-btnColor hover:bg-btnHover text-white font-semibold px-6 py-2.5 rounded-full transition-colors text-sm shadow-sm flex-shrink-0"
            >
              Search
            </button>
          </form>

          {/* Quick AI Banner CTA */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-gray-300">
            <span>Cooking with what you have?</span>
            <Link
              to="/ai-agent"
              className="inline-flex items-center gap-1.5 text-btnLight hover:text-amber-200 font-semibold transition-colors"
            >
              <LuChefHat className="w-3.5 h-3.5" />
              <span>Launch AI Culinary Agent →</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Main Collection Section */}
      <section className="max-w-7xl mx-auto px-6 lg:px-10 mt-10">
        {/* Controls Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 pb-6 border-b border-secondary/10">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-secondary font-serif">
              Explore Recipes
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {loading
                ? 'Loading delicious dishes...'
                : `${sortedRecipes.length} recipe${sortedRecipes.length === 1 ? '' : 's'} ${
                    selectedCategory !== 'all' ? `in ${selectedCategory}` : 'available'
                  }${activeSearch ? ` matching "${activeSearch}"` : ''}`}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            {/* Sort Select */}
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <label htmlFor="sort-recipes" className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Sort
              </label>
              <select
                id="sort-recipes"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-white border border-secondary/15 rounded-full px-3.5 py-1.5 text-xs font-semibold text-secondary focus:outline-none focus:ring-2 focus:ring-btnColor/40"
              >
                <option value="newest">Newest First</option>
                <option value="title">Title (A–Z)</option>
                <option value="servings">Most Servings</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-5">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  active
                    ? 'bg-secondary text-white shadow-sm'
                    : 'bg-white text-secondary/80 hover:text-secondary hover:bg-surfaceMuted border border-secondary/10'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Content Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 mt-2">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <RecipeSkeleton key={n} />
            ))}
          </div>
        ) : error ? (
          <div className="mt-6 bg-white rounded-3xl border border-red-100 p-10 text-center max-w-lg mx-auto shadow-card">
            <p className="text-red-600 font-semibold text-base">{error}</p>
            <button
              type="button"
              onClick={() => fetchRecipes(selectedCategory, activeSearch)}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-secondary text-white text-sm font-semibold hover:bg-opacity-90 transition-opacity"
            >
              <IoRefreshOutline className="w-4 h-4" />
              <span>Retry</span>
            </button>
          </div>
        ) : sortedRecipes.length === 0 ? (
          <div className="mt-6 text-center py-20 px-6 bg-white rounded-3xl shadow-card border border-gray-100">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-surfaceMuted text-btnColor flex items-center justify-center mb-4">
              <IoRestaurantOutline className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold text-secondary font-serif">No recipes found</h3>
            <p className="text-gray-500 text-sm mt-2 max-w-md mx-auto">
              We couldn&apos;t find any dishes matching your current filter or search term.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {(selectedCategory !== 'all' || activeSearch) && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-5 py-2.5 rounded-full bg-secondary text-white text-sm font-semibold hover:bg-opacity-90 transition-opacity"
                >
                  Reset Filters
                </button>
              )}
              {user && (
                <Link
                  to="/recipes/new"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-btnColor text-white text-sm font-semibold hover:bg-btnHover transition-colors"
                >
                  <IoAddOutline className="w-4 h-4" />
                  <span>Share a Recipe</span>
                </Link>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 mt-2">
            {sortedRecipes.map((recipe) => {
              const isOwner = user && user.username === recipe.author;
              const authorInitial = recipe.author ? recipe.author.charAt(0).toUpperCase() : 'A';

              return (
                <article
                  key={recipe._id}
                  className="relative group bg-white rounded-2xl overflow-hidden shadow-card hover:shadow-card-hover border border-secondary/10 transition-all duration-300 flex flex-col h-full hover:-translate-y-0.5"
                >
                  {isOwner && (
                    <div className="absolute top-3.5 right-3.5 flex items-center gap-1.5 z-20">
                      <Link
                        to={`/recipes/${recipe._id}/edit`}
                        className="p-2 rounded-full bg-white/95 hover:bg-white text-secondary hover:text-btnColor shadow-sm transition-colors"
                        title="Edit recipe"
                        aria-label={`Edit ${recipe.title}`}
                      >
                        <IoCreateOutline className="w-4 h-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(recipe)}
                        className="p-2 rounded-full bg-white/95 hover:bg-red-50 text-secondary hover:text-red-600 shadow-sm transition-colors"
                        title="Delete recipe"
                        aria-label={`Delete ${recipe.title}`}
                      >
                        <IoTrashOutline className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  <Link to={`/recipes/${recipe._id}`} className="flex flex-col h-full">
                    {/* Image */}
                    <div className="relative aspect-[16/10] overflow-hidden bg-surfaceMuted">
                      <SafeImage
                        src={recipe.imageUrl}
                        alt={recipe.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-70 pointer-events-none" />

                      <span className="absolute top-3.5 left-3.5 bg-white/95 backdrop-blur-sm text-secondary text-[11px] font-bold tracking-wider uppercase px-3 py-1 rounded-full shadow-sm">
                        {recipe.category}
                      </span>
                    </div>

                    {/* Body */}
                    <div className="p-6 flex flex-col flex-1">
                      <h3 className="text-xl font-bold text-secondary font-serif line-clamp-1 group-hover:text-btnColor transition-colors">
                        {recipe.title}
                      </h3>
                      <p className="text-gray-500 text-sm mt-2 line-clamp-2 leading-relaxed flex-1">
                        {recipe.description}
                      </p>

                      {/* Quick Stats */}
                      <div className="flex items-center gap-4 text-xs text-secondary/75 font-medium mt-5 pt-4 border-t border-gray-100">
                        <div className="flex items-center gap-1.5">
                          <IoTimeOutline className="w-4 h-4 text-btnColor" />
                          <span>{recipe.prepTime || '0 mins'}</span>
                        </div>
                        <span className="text-gray-300">•</span>
                        <div className="flex items-center gap-1.5">
                          <IoPeopleOutline className="w-4 h-4 text-btnColor" />
                          <span>
                            {recipe.servings} serving{recipe.servings > 1 ? 's' : ''}
                          </span>
                        </div>
                      </div>

                      {/* Author Row */}
                      <div className="flex items-center justify-between text-xs text-gray-400 mt-4">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="w-6 h-6 rounded-full bg-surfaceMuted text-secondary font-bold text-[11px] flex items-center justify-center flex-shrink-0">
                            {authorInitial}
                          </span>
                          <span className="truncate font-medium text-secondary/70">
                            {recipe.author || 'Anonymous'}
                          </span>
                        </div>
                        <span className="flex-shrink-0">
                          {new Date(recipe.createdAt).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                    </div>
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Delete Recipe"
        message={`Are you sure you want to permanently delete "${deleteTarget?.title}"? This action cannot be undone.`}
        confirmLabel="Delete Recipe"
        loading={deleting}
        onConfirm={confirmDeleteRecipe}
        onCancel={() => !deleting && setDeleteTarget(null)}
      />
    </div>
  );
};

export default Home;
