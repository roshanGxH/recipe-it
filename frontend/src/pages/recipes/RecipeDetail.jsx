import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { useToast } from '../../context/useToast';
import SafeImage from '../../components/ui/SafeImage';
import ConfirmModal from '../../components/ui/ConfirmModal';
import { parseApiResponse } from '../../utils/api';
import {
  IoArrowBackOutline,
  IoTimeOutline,
  IoPeopleOutline,
  IoTrashOutline,
  IoCreateOutline,
  IoPrintOutline,
  IoShareSocialOutline,
  IoCheckmarkOutline,
  IoRefreshOutline,
  IoListOutline,
} from 'react-icons/io5';

const RecipeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { API_URL, user, token } = useContext(AuthContext);
  const toast = useToast();

  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Interactive checklist state
  const [checkedIngredients, setCheckedIngredients] = useState({});
  const [checkedInstructions, setCheckedInstructions] = useState({});

  // Delete modal
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetchRecipeDetails = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(`${API_URL}/recipes/${id}`);
        const data = await parseApiResponse(response);

        if (data.success) {
          setRecipe(data.data);
        } else {
          setError(data.message || 'Recipe not found.');
        }
      } catch (err) {
        console.error(err);
        setError('Unable to load this recipe. Please check your connection.');
      } finally {
        setLoading(false);
      }
    };

    fetchRecipeDetails();
  }, [id, API_URL]);

  const toggleIngredient = (idx) => {
    setCheckedIngredients((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  const toggleInstruction = (idx) => {
    setCheckedInstructions((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Recipe link copied to clipboard.');
    } catch {
      toast.info('Copy the URL from your address bar to share.');
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const response = await fetch(`${API_URL}/recipes/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await parseApiResponse(response);
      if (data.success) {
        toast.success('Recipe deleted.');
        navigate('/');
      } else {
        toast.error(data.message || 'Failed to delete recipe.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Error deleting recipe.');
    } finally {
      setDeleting(false);
      setConfirmOpen(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-6 py-10 animate-pulse space-y-6">
        <div className="h-6 bg-surfaceMuted rounded w-36" />
        <div className="bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-card">
          <div className="h-[360px] bg-surfaceMuted" />
          <div className="p-8 sm:p-12 space-y-5">
            <div className="h-9 bg-surfaceMuted rounded w-2/3" />
            <div className="h-4 bg-surfaceMuted rounded w-1/3" />
            <div className="h-20 bg-surfaceMuted rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !recipe) {
    return (
      <div className="max-w-xl mx-auto px-6 py-20 text-center">
        <div className="bg-white border border-red-100 rounded-3xl p-8 shadow-card">
          <p className="text-red-600 font-semibold text-base">{error || 'Recipe not found.'}</p>
          <div className="mt-6 flex justify-center">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-secondary text-white text-sm font-semibold hover:bg-opacity-90 transition-opacity"
            >
              <IoArrowBackOutline className="w-4 h-4" />
              <span>Back to Recipes</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isOwner = user && user.username === recipe.author;
  const ingredientsList = recipe.ingredients || [];
  const instructionsList = recipe.instructions || [];
  const checkedIngCount = Object.values(checkedIngredients).filter(Boolean).length;
  const checkedStepCount = Object.values(checkedInstructions).filter(Boolean).length;
  const ingProgress = ingredientsList.length
    ? Math.round((checkedIngCount / ingredientsList.length) * 100)
    : 0;
  const stepProgress = instructionsList.length
    ? Math.round((checkedStepCount / instructionsList.length) * 100)
    : 0;

  return (
    <div className="py-8 sm:py-12 px-4 sm:px-6 pb-20">
      <div className="max-w-5xl mx-auto">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 no-print">
          <Link
            to="/recipes"
            className="inline-flex items-center gap-2 text-secondary/80 hover:text-btnColor font-semibold text-sm transition-colors"
          >
            <IoArrowBackOutline className="w-4 h-4" />
            <span>Back to recipes</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary bg-white border border-secondary/15 hover:border-btnColor/50 px-3.5 py-2 rounded-full transition-colors shadow-sm"
            >
              <IoShareSocialOutline className="w-4 h-4 text-btnColor" />
              <span>Share</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary bg-white border border-secondary/15 hover:border-btnColor/50 px-3.5 py-2 rounded-full transition-colors shadow-sm"
            >
              <IoPrintOutline className="w-4 h-4 text-btnColor" />
              <span>Print</span>
            </button>

            {isOwner && (
              <>
                <Link
                  to={`/recipes/${recipe._id}/edit`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary bg-white border border-secondary/15 hover:border-btnColor/50 px-3.5 py-2 rounded-full transition-colors shadow-sm"
                >
                  <IoCreateOutline className="w-4 h-4 text-btnColor" />
                  <span>Edit</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setConfirmOpen(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 bg-white border border-red-200 hover:bg-red-50 px-3.5 py-2 rounded-full transition-colors shadow-sm"
                >
                  <IoTrashOutline className="w-4 h-4" />
                  <span>Delete</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Main Card */}
        <article className="bg-white rounded-3xl overflow-hidden shadow-card border border-secondary/10">
          {/* Hero Image */}
          <div className="relative h-72 sm:h-[420px] w-full bg-surfaceMuted">
            <SafeImage
              src={recipe.imageUrl}
              alt={recipe.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-secondary/75 via-secondary/20 to-transparent" />

            <div className="absolute bottom-6 left-6 right-6 sm:bottom-8 sm:left-10 sm:right-10 text-white">
              <span className="inline-block bg-btnColor text-white text-[11px] font-bold tracking-wider uppercase px-3.5 py-1 rounded-full shadow-sm mb-3">
                {recipe.category}
              </span>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold font-serif leading-tight text-white drop-shadow-sm">
                {recipe.title}
              </h1>
              <div className="flex flex-wrap items-center gap-3 text-xs text-gray-200 mt-3">
                <span className="inline-flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-white/20 backdrop-blur-sm text-white font-bold flex items-center justify-center text-[11px]">
                    {recipe.author ? recipe.author.charAt(0).toUpperCase() : 'A'}
                  </span>
                  By <strong className="text-white">{recipe.author || 'Anonymous'}</strong>
                </span>
                <span>•</span>
                <span>
                  Published{' '}
                  {new Date(recipe.createdAt).toLocaleDateString(undefined, {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-10 lg:p-12 space-y-10">
            {/* Description */}
            <p className="text-gray-600 text-base sm:text-lg leading-relaxed font-serif italic border-l-4 border-btnColor pl-5">
              {recipe.description}
            </p>

            {/* Quick Stat Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 bg-primary p-5 rounded-2xl border border-secondary/10">
              <div className="bg-white rounded-xl p-3.5 text-center border border-gray-100">
                <span className="block text-[10px] uppercase tracking-wider text-gray-400 font-bold">
                  Prep Time
                </span>
                <span className="text-secondary font-bold text-sm sm:text-base mt-1 inline-flex items-center justify-center gap-1.5">
                  <IoTimeOutline className="text-btnColor w-4 h-4" />
                  {recipe.prepTime || '0 mins'}
                </span>
              </div>
              <div className="bg-white rounded-xl p-3.5 text-center border border-gray-100">
                <span className="block text-[10px] uppercase tracking-wider text-gray-400 font-bold">
                  Cook Time
                </span>
                <span className="text-secondary font-bold text-sm sm:text-base mt-1 inline-flex items-center justify-center gap-1.5">
                  <IoTimeOutline className="text-btnColor w-4 h-4" />
                  {recipe.cookTime || '0 mins'}
                </span>
              </div>
              <div className="bg-white rounded-xl p-3.5 text-center border border-gray-100">
                <span className="block text-[10px] uppercase tracking-wider text-gray-400 font-bold">
                  Servings
                </span>
                <span className="text-secondary font-bold text-sm sm:text-base mt-1 inline-flex items-center justify-center gap-1.5">
                  <IoPeopleOutline className="text-btnColor w-4 h-4" />
                  {recipe.servings} serving{recipe.servings > 1 ? 's' : ''}
                </span>
              </div>
              <div className="bg-white rounded-xl p-3.5 text-center border border-gray-100">
                <span className="block text-[10px] uppercase tracking-wider text-gray-400 font-bold">
                  Ingredients
                </span>
                <span className="text-secondary font-bold text-sm sm:text-base mt-1 inline-flex items-center justify-center gap-1.5">
                  <IoListOutline className="text-btnColor w-4 h-4" />
                  {ingredientsList.length} items
                </span>
              </div>
            </div>

            {/* Ingredients & Instructions */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              {/* Ingredients */}
              <div className="lg:col-span-5 space-y-4">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <div>
                    <h2 className="text-2xl font-bold text-secondary font-serif">Ingredients</h2>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {checkedIngCount} of {ingredientsList.length} gathered
                    </p>
                  </div>
                  {checkedIngCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setCheckedIngredients({})}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-btnColor hover:underline no-print"
                    >
                      <IoRefreshOutline className="w-3.5 h-3.5" />
                      Reset
                    </button>
                  )}
                </div>

                {/* Progress bar */}
                <div className="h-1.5 w-full bg-surfaceMuted rounded-full overflow-hidden no-print">
                  <div
                    className="h-full bg-btnColor transition-all duration-300 rounded-full"
                    style={{ width: `${ingProgress}%` }}
                  />
                </div>

                <ul className="space-y-2.5 pt-1">
                  {ingredientsList.map((ingredient, idx) => {
                    const checked = !!checkedIngredients[idx];
                    return (
                      <li key={idx}>
                        <button
                          type="button"
                          onClick={() => toggleIngredient(idx)}
                          className={`w-full text-left flex items-start gap-3 p-3 rounded-xl border transition-all ${
                            checked
                              ? 'bg-primary/60 border-gray-100 text-gray-400'
                              : 'bg-white border-gray-100 hover:border-btnColor/40 text-secondary'
                          }`}
                        >
                          <span
                            className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 border transition-colors ${
                              checked
                                ? 'bg-btnColor border-btnColor text-white'
                                : 'border-gray-300 bg-white'
                            }`}
                          >
                            {checked && <IoCheckmarkOutline className="w-3.5 h-3.5" />}
                          </span>
                          <span className={`text-sm leading-snug ${checked ? 'line-through' : 'font-medium'}`}>
                            {ingredient}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Instructions */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <div>
                    <h2 className="text-2xl font-bold text-secondary font-serif">Instructions</h2>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {checkedStepCount} of {instructionsList.length} steps completed
                    </p>
                  </div>
                  {checkedStepCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setCheckedInstructions({})}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-btnColor hover:underline no-print"
                    >
                      <IoRefreshOutline className="w-3.5 h-3.5" />
                      Reset
                    </button>
                  )}
                </div>

                <div className="h-1.5 w-full bg-surfaceMuted rounded-full overflow-hidden no-print">
                  <div
                    className="h-full bg-emerald-600 transition-all duration-300 rounded-full"
                    style={{ width: `${stepProgress}%` }}
                  />
                </div>

                <ol className="space-y-4 pt-1">
                  {instructionsList.map((step, idx) => {
                    const checked = !!checkedInstructions[idx];
                    return (
                      <li key={idx}>
                        <button
                          type="button"
                          onClick={() => toggleInstruction(idx)}
                          className={`w-full text-left flex gap-4 p-4 rounded-2xl border transition-all ${
                            checked
                              ? 'bg-primary/60 border-gray-100'
                              : 'bg-white border-gray-100 hover:border-btnColor/40 hover:shadow-sm'
                          }`}
                        >
                          <span
                            className={`flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                              checked
                                ? 'bg-emerald-600 text-white'
                                : 'bg-btnColor/15 text-btnColor font-serif'
                            }`}
                          >
                            {checked ? <IoCheckmarkOutline className="w-4 h-4" /> : idx + 1}
                          </span>
                          <div className="flex-1 pt-0.5">
                            <p
                              className={`text-sm sm:text-[15px] leading-relaxed transition-colors ${
                                checked ? 'line-through text-gray-400' : 'text-secondary'
                              }`}
                            >
                              {step}
                            </p>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>
          </div>
        </article>
      </div>

      <ConfirmModal
        isOpen={confirmOpen}
        title="Delete Recipe"
        message={`Are you sure you want to permanently delete "${recipe.title}"? This action cannot be undone.`}
        confirmLabel="Delete Recipe"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => !deleting && setConfirmOpen(false)}
      />
    </div>
  );
};

export default RecipeDetail;
