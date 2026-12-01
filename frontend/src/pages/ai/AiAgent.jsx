import React, { useState, useContext, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { useToast } from '../../context/useToast';
import SafeImage from '../../components/ui/SafeImage';
import {
  IoAddOutline,
  IoCloseOutline,
  IoTimeOutline,
  IoPeopleOutline,
  IoChevronBackOutline,
  IoCheckmarkCircleOutline,
  IoBookOutline,
  IoListOutline,
  IoBookmarkOutline,
  IoTrashOutline,
} from 'react-icons/io5';
import { LuChefHat } from 'react-icons/lu';

const SUGGESTED_FOODS = [
  { name: 'Tomato', synonyms: ['tamatar', 'tomato'] },
  { name: 'Potato', synonyms: ['aloo', 'potato'] },
  { name: 'Onion', synonyms: ['pyaz', 'pyaaz', 'onion'] },
  { name: 'Garlic', synonyms: ['lehsun', 'lahsun', 'garlic'] },
  { name: 'Cheese', synonyms: ['paneer', 'cheese'] },
  { name: 'Chicken', synonyms: ['chicken', 'murga'] },
  { name: 'Bread', synonyms: ['double roti', 'bread'] },
  { name: 'Egg', synonyms: ['anda', 'egg'] },
  { name: 'Butter', synonyms: ['makkhan', 'butter'] },
  { name: 'Milk', synonyms: ['doodh', 'milk'] },
  { name: 'Rice', synonyms: ['chawal', 'rice'] },
  { name: 'Pasta', synonyms: ['pasta', 'macaroni'] },
  { name: 'Carrot', synonyms: ['gajar', 'carrot'] },
  { name: 'Spinach', synonyms: ['palak', 'spinach'] },
  { name: 'Bell Pepper', synonyms: ['shimla mirch', 'capsicum', 'bell pepper'] },
  { name: 'Mushroom', synonyms: ['mushroom', 'khumbi'] },
  { name: 'Lemon', synonyms: ['nimbu', 'lemon'] },
  { name: 'Avocado', synonyms: ['avocado'] },
  { name: 'Salmon', synonyms: ['fish', 'machli', 'salmon'] },
  { name: 'Eggplant', synonyms: ['baigan', 'baingan', 'brinjal', 'eggplant'] },
  { name: 'Flour', synonyms: ['aata', 'maida', 'flour'] },
  { name: 'Chocolate', synonyms: ['chocolate'] },
  { name: 'Strawberry', synonyms: ['strawberry'] },
  { name: 'Mint', synonyms: ['pudina', 'mint'] },
  { name: 'Beef', synonyms: ['beef'] },
  { name: 'Ginger', synonyms: ['adrak', 'ginger'] },
  { name: 'Yogurt', synonyms: ['dahi', 'yogurt'] },
  { name: 'Apple', synonyms: ['seb', 'apple'] },
  { name: 'Banana', synonyms: ['kela', 'banana'] },
  { name: 'Honey', synonyms: ['shahad', 'honey'] },
  { name: 'Olive Oil', synonyms: ['olive oil', 'jaithun ka tel'] },
  { name: 'Salt', synonyms: ['namak', 'salt'] },
  { name: 'Black Pepper', synonyms: ['kali mirch', 'black pepper'] },
  { name: 'Basil', synonyms: ['tulsi', 'basil'] },
  { name: 'Cilantro', synonyms: ['dhania', 'coriander', 'cilantro'] },
  { name: 'Parsley', synonyms: ['parsley'] },
];

const QUICK_STAPLES = [
  'Tomato',
  'Onion',
  'Garlic',
  'Egg',
  'Cheese',
  'Chicken',
  'Rice',
  'Pasta',
  'Spinach',
  'Bread',
  'Butter',
  'Avocado',
];

const LOADING_MESSAGES = [
  'Scanning your pantry ingredients...',
  'Pairing complementary flavors & techniques...',
  'Structuring step-by-step kitchen timings...',
];

const AiRecipeCard = ({ recipe, choiceIndex, selectedIngredients, onSaveRecipe }) => {
  const [activeTab, setActiveTab] = useState('info');
  const [checkedSteps, setCheckedSteps] = useState({});

  const toggleStep = (idx) => {
    setCheckedSteps((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  const normalizedSelected = selectedIngredients.map((i) => i.toLowerCase().trim());
  const matched = [];
  const missing = [];

  (recipe.ingredients || []).forEach((ing) => {
    const ingLower = ing.toLowerCase();
    const isMatched = normalizedSelected.some(
      (selected) => ingLower.includes(selected) || selected.includes(ingLower)
    );
    if (isMatched) {
      matched.push(ing);
    } else {
      missing.push(ing);
    }
  });

  const totalIngredients = (recipe.ingredients || []).length;

  return (
    <article className="bg-white rounded-3xl shadow-card border border-secondary/10 overflow-hidden flex flex-col h-full hover:shadow-card-hover transition-all duration-300">
      {/* Image */}
      <div className="h-48 w-full relative overflow-hidden flex-shrink-0 bg-surfaceMuted">
        <SafeImage
          src={recipe.imageUrl}
          alt={recipe.title}
          className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

        <span className="absolute top-3.5 left-3.5 bg-btnColor text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
          Option {choiceIndex}
        </span>

        {totalIngredients > 0 && (
          <span className="absolute bottom-3 left-3.5 bg-white/95 backdrop-blur-sm text-secondary text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm">
            {matched.length}/{totalIngredients} ingredients matched
          </span>
        )}
      </div>

      {/* Body */}
      <div className="p-6 flex flex-col flex-1">
        <div className="mb-4">
          <h3 className="text-xl font-bold text-secondary font-serif leading-snug line-clamp-1">
            {recipe.title}
          </h3>
          <p className="text-gray-500 text-xs mt-1.5 line-clamp-2 leading-relaxed">
            {recipe.description}
          </p>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-100 mb-4 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('info')}
            className={`flex-1 pb-2.5 flex items-center justify-center gap-1.5 transition-colors ${
              activeTab === 'info'
                ? 'border-b-2 border-btnColor text-btnColor'
                : 'text-gray-400 hover:text-secondary'
            }`}
          >
            <IoListOutline className="w-4 h-4" />
            <span>Overview</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('steps')}
            className={`flex-1 pb-2.5 flex items-center justify-center gap-1.5 transition-colors ${
              activeTab === 'steps'
                ? 'border-b-2 border-btnColor text-btnColor'
                : 'text-gray-400 hover:text-secondary'
            }`}
          >
            <IoBookOutline className="w-4 h-4" />
            <span>Cooking Steps ({(recipe.instructions || []).length})</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto max-h-72 pr-1">
          {activeTab === 'info' ? (
            <div className="space-y-4 animate-fadeIn">
              <div className="grid grid-cols-3 gap-2 bg-primary p-3 rounded-2xl border border-secondary/10 text-center text-xs">
                <div>
                  <span className="block text-[9px] uppercase text-gray-400 font-bold">Prep</span>
                  <span className="text-secondary font-bold inline-flex items-center justify-center gap-1 mt-0.5">
                    <IoTimeOutline className="text-btnColor" /> {recipe.prepTime || '5 mins'}
                  </span>
                </div>
                <div>
                  <span className="block text-[9px] uppercase text-gray-400 font-bold">Cook</span>
                  <span className="text-secondary font-bold inline-flex items-center justify-center gap-1 mt-0.5">
                    <IoTimeOutline className="text-btnColor" /> {recipe.cookTime || '10 mins'}
                  </span>
                </div>
                <div>
                  <span className="block text-[9px] uppercase text-gray-400 font-bold">Servings</span>
                  <span className="text-secondary font-bold inline-flex items-center justify-center gap-1 mt-0.5">
                    <IoPeopleOutline className="text-btnColor" /> {recipe.servings || 2}
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                {matched.length > 0 && (
                  <div>
                    <span className="text-[10px] text-emerald-700 font-bold uppercase tracking-wider block mb-1.5">
                      In Your Pantry
                    </span>
                    <ul className="text-xs space-y-1.5">
                      {matched.map((ing, idx) => (
                        <li key={idx} className="flex items-center gap-2 text-emerald-800">
                          <span className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-[10px] font-bold flex-shrink-0">
                            ✓
                          </span>
                          <span className="font-medium">{ing}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {missing.length > 0 && (
                  <div>
                    <span className="text-[10px] text-btnColor font-bold uppercase tracking-wider block mb-1.5">
                      Additional Needed
                    </span>
                    <ul className="text-xs space-y-1.5">
                      {missing.map((ing, idx) => (
                        <li key={idx} className="flex items-center gap-2 text-gray-600">
                          <span className="w-4 h-4 rounded-full bg-surfaceMuted text-btnColor flex items-center justify-center text-[11px] font-bold flex-shrink-0">
                            +
                          </span>
                          <span>{ing}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-3 animate-fadeIn">
              <p className="text-[11px] text-gray-400 italic">Tap a step to mark it complete:</p>
              <div className="space-y-2.5">
                {(recipe.instructions || []).map((step, idx) => {
                  const stepText = typeof step === 'string' ? step : step.text;
                  const stepTime = typeof step === 'object' ? step.time : null;
                  const checked = !!checkedSteps[idx];
                  return (
                    <button
                      type="button"
                      key={idx}
                      onClick={() => toggleStep(idx)}
                      className={`w-full text-left flex gap-2.5 items-start p-2.5 rounded-xl border transition-colors text-xs ${
                        checked
                          ? 'bg-primary/60 border-gray-100 text-gray-400'
                          : 'bg-white border-gray-100 hover:border-btnColor/40 text-secondary'
                      }`}
                    >
                      <IoCheckmarkCircleOutline
                        className={`w-4 h-4 flex-shrink-0 mt-0.5 transition-colors ${
                          checked ? 'text-emerald-600' : 'text-gray-300'
                        }`}
                      />
                      <div className="flex-1 leading-relaxed">
                        <p className={checked ? 'line-through' : 'font-medium'}>{stepText}</p>
                        {stepTime && (
                          <span className="text-[10px] text-btnColor font-semibold block mt-0.5">
                            Duration: {stepTime}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Save CTA */}
        <div className="mt-5 pt-4 border-t border-gray-100">
          <button
            type="button"
            onClick={() => onSaveRecipe(recipe)}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-primary hover:bg-surfaceMuted text-secondary font-semibold text-xs border border-secondary/15 transition-colors"
          >
            <IoBookmarkOutline className="w-4 h-4 text-btnColor" />
            <span>Save & Customize in Cookbook</span>
          </button>
        </div>
      </div>
    </article>
  );
};

const AiAgent = () => {
  const { API_URL, user } = useContext(AuthContext);
  const navigate = useNavigate();
  const toast = useToast();

  const [inputVal, setInputVal] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [activeSuggestionIdx, setActiveSuggestionIdx] = useState(-1);
  const [selectedIngredients, setSelectedIngredients] = useState([]);
  const [recipes, setRecipes] = useState([]);

  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState('');
  const [showOutput, setShowOutput] = useState(false);

  const dropdownRef = useRef(null);

  useEffect(() => {
    if (!inputVal.trim()) {
      setSuggestions([]);
      setActiveSuggestionIdx(-1);
      return;
    }

    const query = inputVal.toLowerCase();
    const filtered = SUGGESTED_FOODS.filter((food) => {
      const alreadySelected = selectedIngredients.some(
        (selected) => selected.toLowerCase() === food.name.toLowerCase()
      );
      if (alreadySelected) return false;

      return (
        food.name.toLowerCase().includes(query) ||
        food.synonyms.some((syn) => syn.toLowerCase().includes(query))
      );
    }).slice(0, 6);

    setSuggestions(filtered);
    setActiveSuggestionIdx(-1);
  }, [inputVal, selectedIngredients]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setSuggestions([]);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!loading) return;
    setLoadingStep(0);
    const interval = setInterval(() => {
      setLoadingStep((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 1400);
    return () => clearInterval(interval);
  }, [loading]);

  const handleAddIngredient = (ingredient) => {
    const cleaned = ingredient.trim();
    if (!cleaned) return;

    if (!selectedIngredients.some((i) => i.toLowerCase() === cleaned.toLowerCase())) {
      setSelectedIngredients((prev) => [...prev, cleaned]);
    }
    setInputVal('');
    setSuggestions([]);
    setActiveSuggestionIdx(-1);
  };

  const handleRemoveIngredient = (index) => {
    setSelectedIngredients((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleInputKeyDown = (e) => {
    if (e.key === 'ArrowDown' && suggestions.length > 0) {
      e.preventDefault();
      setActiveSuggestionIdx((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp' && suggestions.length > 0) {
      e.preventDefault();
      setActiveSuggestionIdx((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    } else if (e.key === 'Escape') {
      setSuggestions([]);
      setActiveSuggestionIdx(-1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeSuggestionIdx >= 0 && suggestions[activeSuggestionIdx]) {
        handleAddIngredient(suggestions[activeSuggestionIdx].name);
      } else if (suggestions.length > 0) {
        handleAddIngredient(suggestions[0].name);
      } else if (inputVal.trim()) {
        handleAddIngredient(inputVal);
      }
    }
  };

  const handleMakeFood = async () => {
    if (selectedIngredients.length === 0) {
      setError('Please add at least one ingredient from your kitchen.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/ai/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ingredients: selectedIngredients }),
      });

      const data = await response.json();
      if (data.success && Array.isArray(data.data)) {
        setRecipes(data.data);
        setShowOutput(true);
      } else {
        setError(data.message || 'Failed to generate recipes.');
      }
    } catch (err) {
      console.error(err);
      setError('Unable to reach the AI Culinary server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveRecipe = (recipe) => {
    if (!user) {
      toast.info('Sign in to save this recipe to your cookbook.');
      navigate('/login', { state: { from: '/ai-agent' } });
      return;
    }
    navigate('/recipes/new', {
      state: {
        prefill: {
          title: recipe.title,
          description: recipe.description,
          prepTime: recipe.prepTime,
          cookTime: recipe.cookTime,
          servings: recipe.servings || 2,
          imageUrl: recipe.imageUrl || '',
          category: 'dinner',
          ingredients: recipe.ingredients || [],
          instructions: recipe.instructions || [],
        },
      },
    });
  };

  return (
    <div className="pb-20">
      {/* Studio Header */}
      <section className="relative bg-secondary text-white py-14 px-6 text-center overflow-hidden">
        <div className="absolute inset-0 bg-radial-warm pointer-events-none" />
        <div className="relative max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-btnLight text-xs font-bold uppercase tracking-widest">
            <LuChefHat className="w-4 h-4" />
            <span>AI Culinary Studio</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold font-serif">Turn Your Pantry Into Dinner</h1>
          <p className="text-gray-300 text-sm sm:text-base max-w-lg mx-auto leading-relaxed">
            Tell our AI Chef what ingredients you have on hand (supports English & common Hindi
            names) and receive up to 3 tailored recipes with step-by-step timings.
          </p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-8 relative z-10">
        {!showOutput ? (
          /* STAGE 1: PANTRY BUILDER */
          <div className="max-w-2xl mx-auto bg-white rounded-3xl shadow-elevated p-6 sm:p-10 border border-secondary/10">
            {error && (
              <div
                className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm mb-6"
                role="alert"
              >
                {error}
              </div>
            )}

            <div className="space-y-6">
              {/* Autocomplete Input */}
              <div className="relative" ref={dropdownRef}>
                <label
                  htmlFor="ingredient-input"
                  className="block text-sm font-bold text-secondary mb-1.5"
                >
                  Add Available Ingredients
                </label>
                <div className="flex gap-2">
                  <input
                    id="ingredient-input"
                    type="text"
                    value={inputVal}
                    onChange={(e) => setInputVal(e.target.value)}
                    onKeyDown={handleInputKeyDown}
                    placeholder="Type an ingredient (e.g. Tomato, Paneer, Aloo, Garlic...)"
                    className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-btnColor/30 focus:border-btnColor text-sm text-secondary"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddIngredient(inputVal)}
                    disabled={!inputVal.trim()}
                    className="bg-secondary text-white px-4 py-3 rounded-xl hover:bg-opacity-90 transition-opacity disabled:opacity-40 inline-flex items-center gap-1 text-sm font-semibold"
                    aria-label="Add ingredient"
                  >
                    <IoAddOutline className="w-5 h-5" />
                    <span className="hidden sm:inline">Add</span>
                  </button>
                </div>

                {suggestions.length > 0 && (
                  <ul
                    role="listbox"
                    className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-gray-200 rounded-2xl shadow-elevated z-20 overflow-hidden divide-y divide-gray-100"
                  >
                    {suggestions.map((food, idx) => {
                      const matchedSynonym = food.synonyms.find(
                        (syn) =>
                          syn.toLowerCase().includes(inputVal.toLowerCase()) &&
                          syn.toLowerCase() !== food.name.toLowerCase()
                      );
                      const displayText = matchedSynonym
                        ? `${food.name} (${
                            matchedSynonym.charAt(0).toUpperCase() + matchedSynonym.slice(1)
                          })`
                        : food.name;

                      return (
                        <li
                          key={food.name}
                          role="option"
                          aria-selected={idx === activeSuggestionIdx}
                          onClick={() => handleAddIngredient(food.name)}
                          className={`px-4 py-2.5 text-sm text-secondary cursor-pointer transition-colors flex justify-between items-center ${
                            idx === activeSuggestionIdx ? 'bg-surfaceMuted' : 'hover:bg-primary'
                          }`}
                        >
                          <span className="font-medium">{displayText}</span>
                          <span className="text-[10px] text-btnColor font-bold uppercase tracking-wider">
                            Add +
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {/* Quick Staples Picker */}
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2.5">
                  Quick-Pick Common Staples
                </p>
                <div className="flex flex-wrap gap-2">
                  {QUICK_STAPLES.map((item) => {
                    const isSelected = selectedIngredients.some(
                      (s) => s.toLowerCase() === item.toLowerCase()
                    );
                    return (
                      <button
                        key={item}
                        type="button"
                        disabled={isSelected}
                        onClick={() => handleAddIngredient(item)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all border ${
                          isSelected
                            ? 'bg-btnColor/15 text-btnColor border-btnColor/30 cursor-default'
                            : 'bg-primary text-secondary/80 border-secondary/10 hover:border-btnColor/50 hover:text-secondary'
                        }`}
                      >
                        {isSelected ? `✓ ${item}` : `+ ${item}`}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selected Pantry Basket */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <h2 className="text-sm font-bold text-secondary font-sans">
                    Your Pantry Basket ({selectedIngredients.length})
                  </h2>
                  {selectedIngredients.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedIngredients([])}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-gray-400 hover:text-red-600 transition-colors"
                    >
                      <IoTrashOutline className="w-3.5 h-3.5" />
                      <span>Clear all</span>
                    </button>
                  )}
                </div>

                {selectedIngredients.length === 0 ? (
                  <div className="border border-dashed border-gray-200 rounded-2xl py-8 px-4 text-center text-gray-400 text-xs bg-primary/40">
                    Add ingredients above or tap any quick-pick staple to begin.
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2 p-4 bg-primary rounded-2xl border border-secondary/10 max-h-44 overflow-y-auto">
                    {selectedIngredients.map((item, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => handleRemoveIngredient(index)}
                        title="Click to remove"
                        className="inline-flex items-center gap-1.5 bg-white text-secondary text-xs font-semibold px-3.5 py-1.5 rounded-full border border-secondary/15 shadow-sm hover:border-red-200 hover:text-red-600 transition-all group"
                      >
                        <span>{item}</span>
                        <IoCloseOutline className="w-3.5 h-3.5 text-gray-400 group-hover:text-red-500" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Generate CTA */}
              <button
                type="button"
                disabled={loading || selectedIngredients.length === 0}
                onClick={handleMakeFood}
                className="w-full py-3.5 bg-btnColor hover:bg-btnHover text-white font-bold rounded-xl focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-btnColor transition-all disabled:opacity-50 shadow-md text-sm flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    <span>{LOADING_MESSAGES[loadingStep]}</span>
                  </>
                ) : (
                  <>
                    <LuChefHat className="w-4 h-4" />
                    <span>Generate Recipes</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          /* STAGE 2: GENERATED RECIPES SHOWCASE */
          <div className="bg-primary rounded-3xl shadow-elevated p-6 sm:p-10 border border-secondary/10 animate-slideUp">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 mb-8 border-b border-secondary/10">
              <div>
                <button
                  type="button"
                  onClick={() => setShowOutput(false)}
                  className="inline-flex items-center gap-1.5 text-secondary/80 hover:text-btnColor transition-colors text-xs font-bold uppercase tracking-wider mb-2"
                >
                  <IoChevronBackOutline className="w-4 h-4" />
                  <span>Modify Pantry Items</span>
                </button>
                <h2 className="text-2xl sm:text-3xl font-bold font-serif text-secondary flex items-center gap-2">
                  <LuChefHat className="text-btnColor w-6 h-6" />
                  <span>Chef Suggestions ({recipes.length})</span>
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  Tailored for: <span className="font-semibold text-secondary">{selectedIngredients.join(', ')}</span>
                </p>
              </div>

              <button
                type="button"
                onClick={handleMakeFood}
                disabled={loading}
                className="self-start sm:self-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-secondary text-white text-xs font-semibold hover:bg-opacity-90 transition-opacity disabled:opacity-50"
              >
                <LuChefHat className="w-4 h-4 text-btnLight" />
                <span>{loading ? 'Refreshing...' : 'Regenerate'}</span>
              </button>
            </div>

            <div
              className={`grid gap-7 ${
                recipes.length === 1
                  ? 'grid-cols-1 max-w-md mx-auto'
                  : recipes.length === 2
                  ? 'grid-cols-1 md:grid-cols-2 max-w-4xl mx-auto'
                  : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
              }`}
            >
              {recipes.map((recipe, index) => (
                <AiRecipeCard
                  key={index}
                  recipe={recipe}
                  choiceIndex={index + 1}
                  selectedIngredients={selectedIngredients}
                  onSaveRecipe={handleSaveRecipe}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AiAgent;
