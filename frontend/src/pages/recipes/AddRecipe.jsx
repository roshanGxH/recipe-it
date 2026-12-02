import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, useParams, useLocation, Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { useToast } from '../../context/useToast';
import SafeImage from '../../components/ui/SafeImage';
import { parseApiResponse } from '../../utils/api';
import {
  IoAddOutline,
  IoTrashOutline,
  IoArrowBackOutline,
  IoArrowUpOutline,
  IoArrowDownOutline,
  IoImageOutline,
} from 'react-icons/io5';

const AddRecipe = () => {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const location = useLocation();
  const prefill = location.state?.prefill || null;

  const { user, token, loading: authLoading, API_URL } = useContext(AuthContext);
  const navigate = useNavigate();
  const toast = useToast();

  // Wait for auth to settle before redirecting
  useEffect(() => {
    if (!authLoading && !token) {
      navigate('/login', { state: { from: location.pathname } });
    }
  }, [authLoading, token, navigate, location.pathname]);

  const [title, setTitle] = useState(prefill?.title || '');
  const [description, setDescription] = useState(prefill?.description || '');
  const [prepTime, setPrepTime] = useState(prefill?.prepTime || '');
  const [cookTime, setCookTime] = useState(prefill?.cookTime || '');
  const [servings, setServings] = useState(prefill?.servings || 2);
  const [imageUrl, setImageUrl] = useState(prefill?.imageUrl || '');
  const [category, setCategory] = useState(prefill?.category || 'lunch');

  const [ingredients, setIngredients] = useState(
    Array.isArray(prefill?.ingredients) ? prefill.ingredients : []
  );
  const [currIngredient, setCurrIngredient] = useState('');

  const [instructions, setInstructions] = useState(
    Array.isArray(prefill?.instructions)
      ? prefill.instructions.map((s) => (typeof s === 'string' ? s : `${s.text}${s.time ? ` (${s.time})` : ''}`))
      : []
  );
  const [currInstruction, setCurrInstruction] = useState('');

  const [loadingRecipe, setLoadingRecipe] = useState(isEditMode);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Fetch recipe in edit mode
  useEffect(() => {
    if (!isEditMode) return;
    const loadRecipe = async () => {
      try {
        const res = await fetch(`${API_URL}/recipes/${id}`);
        const data = await parseApiResponse(res);
        if (!data.success) {
          setError(data.message || 'Recipe not found.');
          return;
        }
        const r = data.data;
        if (user && r.author && r.author !== user.username) {
          toast.error('You are not authorized to edit this recipe.');
          navigate(`/recipes/${id}`);
          return;
        }
        setTitle(r.title || '');
        setDescription(r.description || '');
        setPrepTime(r.prepTime || '');
        setCookTime(r.cookTime || '');
        setServings(r.servings || 2);
        setImageUrl(r.imageUrl || '');
        setCategory(r.category || 'lunch');
        setIngredients(r.ingredients || []);
        setInstructions(r.instructions || []);
      } catch (err) {
        console.error(err);
        setError('Failed to load recipe details.');
      } finally {
        setLoadingRecipe(false);
      }
    };
    if (!authLoading) {
      loadRecipe();
    }
  }, [isEditMode, id, API_URL, authLoading, user, navigate, toast]);

  const handleAddIngredient = () => {
    const val = currIngredient.trim();
    if (!val) return;
    setIngredients((prev) => [...prev, val]);
    setCurrIngredient('');
  };

  const handleIngredientKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddIngredient();
    }
  };

  const handleRemoveIngredient = (index) => {
    setIngredients((prev) => prev.filter((_, idx) => idx !== index));
  };

  const moveItem = (list, setList, index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= list.length) return;
    const copy = [...list];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    setList(copy);
  };

  const handleAddInstruction = () => {
    const val = currInstruction.trim();
    if (!val) return;
    setInstructions((prev) => [...prev, val]);
    setCurrInstruction('');
  };

  const handleInstructionKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleAddInstruction();
    }
  };

  const handleRemoveInstruction = (index) => {
    setInstructions((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const finalIngredients = currIngredient.trim()
      ? [...ingredients, currIngredient.trim()]
      : ingredients;
    const finalInstructions = currInstruction.trim()
      ? [...instructions, currInstruction.trim()]
      : instructions;

    if (
      !title.trim() ||
      !description.trim() ||
      finalIngredients.length === 0 ||
      finalInstructions.length === 0 ||
      !category
    ) {
      setError('Please fill in all required fields and include at least one ingredient and step.');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = isEditMode ? `${API_URL}/recipes/${id}` : `${API_URL}/recipes`;
      const method = isEditMode ? 'PUT' : 'POST';

      const response = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          prepTime: prepTime.trim() || '0 mins',
          cookTime: cookTime.trim() || '0 mins',
          servings: Math.max(1, Number(servings) || 1),
          imageUrl: imageUrl.trim(),
          category,
          ingredients: finalIngredients,
          instructions: finalInstructions,
        }),
      });

      const data = await parseApiResponse(response);
      if (data.success) {
        toast.success(isEditMode ? 'Recipe updated!' : 'Recipe published!');
        navigate(`/recipes/${data.data._id}`);
      } else {
        setError(data.message || 'Failed to save recipe.');
      }
    } catch (err) {
      console.error(err);
      setError('Connection error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingRecipe) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-12 animate-pulse space-y-6">
        <div className="h-6 bg-surfaceMuted rounded w-32" />
        <div className="bg-white rounded-3xl p-10 space-y-4 border border-gray-100">
          <div className="h-8 bg-surfaceMuted rounded w-1/2" />
          <div className="h-11 bg-surfaceMuted rounded-xl" />
          <div className="h-28 bg-surfaceMuted rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="py-10 px-4 sm:px-6 pb-20">
      <div className="max-w-3xl mx-auto">
        <Link
          to={isEditMode ? `/recipes/${id}` : '/recipes'}
          className="inline-flex items-center gap-2 text-secondary/80 hover:text-btnColor font-semibold text-sm mb-6 transition-colors"
        >
          <IoArrowBackOutline className="w-4 h-4" />
          <span>{isEditMode ? 'Back to recipe' : 'Back to recipes'}</span>
        </Link>

        <div className="bg-white rounded-3xl p-6 sm:p-10 lg:p-12 shadow-card border border-secondary/10">
          <div className="border-b border-gray-100 pb-6 mb-8">
            <span className="text-btnColor text-xs font-bold uppercase tracking-widest">
              {isEditMode ? 'Edit Kitchen Entry' : 'Community Cookbook'}
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold text-secondary font-serif mt-1">
              {isEditMode ? 'Update Your Recipe' : 'Share Your Recipe'}
            </h1>
            <p className="text-sm text-gray-500 mt-1.5">
              {isEditMode
                ? 'Refine your ingredients, timings, or preparation steps.'
                : 'Document your dish clearly so fellow cooks can recreate it effortlessly.'}
            </p>
          </div>

          {error && (
            <div
              className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm mb-6"
              role="alert"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-7">
            {/* Title & Description */}
            <div className="space-y-5">
              <div>
                <label htmlFor="title" className="block text-sm font-semibold text-secondary mb-1.5">
                  Recipe Title *
                </label>
                <input
                  id="title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Roasted Garlic & Herb Focaccia"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-btnColor/30 focus:border-btnColor text-sm text-secondary"
                />
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-semibold text-secondary mb-1.5">
                  Description *
                </label>
                <textarea
                  id="description"
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the flavors, texture, or story behind this dish..."
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-btnColor/30 focus:border-btnColor text-sm text-secondary"
                />
              </div>
            </div>

            {/* Times & Servings */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="prepTime" className="block text-sm font-semibold text-secondary mb-1.5">
                  Prep Time
                </label>
                <input
                  id="prepTime"
                  type="text"
                  value={prepTime}
                  onChange={(e) => setPrepTime(e.target.value)}
                  placeholder="e.g. 15 mins"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-btnColor/30 focus:border-btnColor text-sm text-secondary"
                />
              </div>
              <div>
                <label htmlFor="cookTime" className="block text-sm font-semibold text-secondary mb-1.5">
                  Cook Time
                </label>
                <input
                  id="cookTime"
                  type="text"
                  value={cookTime}
                  onChange={(e) => setCookTime(e.target.value)}
                  placeholder="e.g. 30 mins"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-btnColor/30 focus:border-btnColor text-sm text-secondary"
                />
              </div>
              <div>
                <label htmlFor="servings" className="block text-sm font-semibold text-secondary mb-1.5">
                  Servings
                </label>
                <input
                  id="servings"
                  type="number"
                  min={1}
                  value={servings}
                  onChange={(e) => setServings(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-btnColor/30 focus:border-btnColor text-sm text-secondary"
                />
              </div>
            </div>

            {/* Category & Image URL + Preview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
              <div>
                <label htmlFor="category" className="block text-sm font-semibold text-secondary mb-1.5">
                  Category *
                </label>
                <select
                  id="category"
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-btnColor/30 focus:border-btnColor text-sm text-secondary bg-white"
                >
                  <option value="breakfast">Breakfast</option>
                  <option value="lunch">Lunch</option>
                  <option value="dinner">Dinner</option>
                  <option value="appetizers">Appetizers</option>
                  <option value="desserts">Desserts</option>
                  <option value="drinks">Drinks</option>
                  <option value="others">Others</option>
                </select>
              </div>
              <div>
                <label htmlFor="imageUrl" className="block text-sm font-semibold text-secondary mb-1.5">
                  Cover Image URL
                </label>
                <input
                  id="imageUrl"
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-btnColor/30 focus:border-btnColor text-sm text-secondary"
                />
              </div>
            </div>

            {imageUrl.trim() && (
              <div className="rounded-2xl overflow-hidden border border-gray-200 bg-primary/40">
                <div className="px-4 py-2 text-xs font-semibold text-gray-500 flex items-center gap-1.5 border-b border-gray-200/70">
                  <IoImageOutline className="w-4 h-4 text-btnColor" />
                  <span>Cover Preview</span>
                </div>
                <div className="h-48 w-full">
                  <SafeImage
                    src={imageUrl.trim()}
                    alt={title || 'Recipe cover preview'}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            )}

            {/* Ingredients */}
            <div className="border-t border-gray-100 pt-7">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="text-lg font-bold text-secondary font-serif">Ingredients *</h3>
                  <p className="text-xs text-gray-400">Press Enter or click + to add each ingredient</p>
                </div>
                <span className="text-xs font-semibold text-btnColor bg-btnColor/10 px-2.5 py-1 rounded-full">
                  {ingredients.length} added
                </span>
              </div>

              <div className="flex gap-2 mb-4">
                <input
                  type="text"
                  value={currIngredient}
                  onChange={(e) => setCurrIngredient(e.target.value)}
                  onKeyDown={handleIngredientKeyDown}
                  placeholder="e.g. 2 tbsp extra-virgin olive oil"
                  className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-btnColor/30 focus:border-btnColor text-sm text-secondary"
                />
                <button
                  type="button"
                  onClick={handleAddIngredient}
                  className="bg-secondary text-white px-4 py-2.5 rounded-xl hover:bg-opacity-90 transition-opacity inline-flex items-center gap-1 text-sm font-semibold"
                >
                  <IoAddOutline className="w-5 h-5" />
                  <span className="hidden sm:inline">Add</span>
                </button>
              </div>

              {ingredients.length > 0 && (
                <ul className="bg-primary/60 rounded-2xl p-4 border border-secondary/10 space-y-2">
                  {ingredients.map((ing, index) => (
                    <li
                      key={index}
                      className="flex justify-between items-center gap-3 bg-white px-3.5 py-2.5 rounded-xl border border-gray-100 text-sm text-secondary"
                    >
                      <span className="flex-1">
                        <span className="text-btnColor font-bold mr-2">•</span>
                        {ing}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveItem(ingredients, setIngredients, index, -1)}
                          disabled={index === 0}
                          className="p-1 text-gray-400 hover:text-secondary disabled:opacity-30"
                          title="Move up"
                        >
                          <IoArrowUpOutline className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveItem(ingredients, setIngredients, index, 1)}
                          disabled={index === ingredients.length - 1}
                          className="p-1 text-gray-400 hover:text-secondary disabled:opacity-30"
                          title="Move down"
                        >
                          <IoArrowDownOutline className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveIngredient(index)}
                          className="text-gray-400 hover:text-red-500 p-1 transition-colors"
                          title="Remove ingredient"
                        >
                          <IoTrashOutline className="w-4 h-4" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Instructions */}
            <div className="border-t border-gray-100 pt-7">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="text-lg font-bold text-secondary font-serif">Instructions *</h3>
                  <p className="text-xs text-gray-400">
                    Press Enter to add a step (Shift+Enter for new line)
                  </p>
                </div>
                <span className="text-xs font-semibold text-btnColor bg-btnColor/10 px-2.5 py-1 rounded-full">
                  {instructions.length} steps
                </span>
              </div>

              <div className="flex gap-2 mb-4">
                <textarea
                  value={currInstruction}
                  onChange={(e) => setCurrInstruction(e.target.value)}
                  onKeyDown={handleInstructionKeyDown}
                  placeholder="e.g. Preheat oven to 400°F (200°C) and line a baking sheet..."
                  rows={2}
                  className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-btnColor/30 focus:border-btnColor text-sm text-secondary"
                />
                <button
                  type="button"
                  onClick={handleAddInstruction}
                  className="bg-secondary text-white px-4 py-2.5 rounded-xl hover:bg-opacity-90 transition-opacity self-end inline-flex items-center gap-1 text-sm font-semibold"
                >
                  <IoAddOutline className="w-5 h-5" />
                  <span className="hidden sm:inline">Add</span>
                </button>
              </div>

              {instructions.length > 0 && (
                <ol className="bg-primary/60 rounded-2xl p-4 border border-secondary/10 space-y-2.5">
                  {instructions.map((step, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-3 bg-white p-3.5 rounded-xl border border-gray-100 text-sm text-secondary"
                    >
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-btnColor/15 text-btnColor font-bold text-xs flex items-center justify-center mt-0.5">
                        {index + 1}
                      </span>
                      <span className="flex-1 leading-relaxed">{step}</span>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <button
                          type="button"
                          onClick={() => moveItem(instructions, setInstructions, index, -1)}
                          disabled={index === 0}
                          className="p-1 text-gray-400 hover:text-secondary disabled:opacity-30"
                          title="Move up"
                        >
                          <IoArrowUpOutline className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveItem(instructions, setInstructions, index, 1)}
                          disabled={index === instructions.length - 1}
                          className="p-1 text-gray-400 hover:text-secondary disabled:opacity-30"
                          title="Move down"
                        >
                          <IoArrowDownOutline className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveInstruction(index)}
                          className="text-gray-400 hover:text-red-500 p-1 transition-colors"
                          title="Remove step"
                        >
                          <IoTrashOutline className="w-4 h-4" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </div>

            {/* Submit Actions */}
            <div className="border-t border-gray-100 pt-7 flex flex-col-reverse sm:flex-row items-center justify-end gap-3">
              <Link
                to={isEditMode ? `/recipes/${id}` : '/recipes'}
                className="w-full sm:w-auto text-center px-6 py-3 rounded-xl text-sm font-semibold text-secondary bg-gray-100 hover:bg-gray-200 transition-colors"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-8 py-3 bg-btnColor hover:bg-btnHover text-white font-semibold rounded-xl transition-colors disabled:opacity-50 shadow-sm text-sm"
              >
                {submitting
                  ? isEditMode
                    ? 'Saving Changes...'
                    : 'Publishing Recipe...'
                  : isEditMode
                  ? 'Save Changes'
                  : 'Publish Recipe'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddRecipe;
