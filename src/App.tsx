import React, { useState, useEffect } from "react";
import { ChefHat, Sparkles, RefreshCw, AlertCircle, ArrowRight, HelpCircle } from "lucide-react";
import { Recipe } from "./types";
import IngredientInput from "./components/IngredientInput";
import RecipeCard from "./components/RecipeCard";
import RecipeSkeleton from "./components/RecipeSkeleton";
import Filters from "./components/Filters";

export default function App() {
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Filters & Sorting state
  const [sortBy, setSortBy] = useState("none");
  const [difficultyFilter, setDifficultyFilter] = useState("all");

  // Load ingredients from localStorage on init
  useEffect(() => {
    try {
      const saved = localStorage.getItem("pantrychef_ingredients");
      if (saved) {
        setIngredients(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Failed to load ingredients", e);
    }
  }, []);

  // Sync ingredients to localStorage
  const saveIngredients = (newIngredients: string[]) => {
    setIngredients(newIngredients);
    try {
      localStorage.setItem("pantrychef_ingredients", JSON.stringify(newIngredients));
    } catch (e) {
      console.error("Failed to save ingredients", e);
    }
  };

  const handleAddIngredient = (ing: string) => {
    const updated = [...ingredients, ing];
    saveIngredients(updated);
  };

  const handleRemoveIngredient = (index: number) => {
    const updated = ingredients.filter((_, idx) => idx !== index);
    saveIngredients(updated);
  };

  const handleClearAll = () => {
    saveIngredients([]);
    setRecipes([]);
    setError(null);
  };

  const generateRecipes = async () => {
    if (ingredients.length < 2) {
      setError("Please add at least 2 ingredients to get started!");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/generate-recipes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ingredients }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to fetch suggestions from our culinary AI.");
      }

      const data = await res.json();
      if (data && Array.isArray(data.recipes)) {
        setRecipes(data.recipes);
      } else {
        throw new Error("Invalid response received. Please try again!");
      }
    } catch (err: any) {
      console.error(err);
      setError(
        err.message || "Something went wrong while curating your recipes. Let's try that again!"
      );
    } finally {
      setLoading(false);
    }
  };

  // Filter & Sort computation
  const getFilteredAndSortedRecipes = () => {
    let list = [...recipes];

    // Filter by difficulty
    if (difficultyFilter !== "all") {
      list = list.filter((r) => r.difficulty.toLowerCase() === difficultyFilter.toLowerCase());
    }

    // Sort
    if (sortBy === "time-asc") {
      list.sort((a, b) => a.cookingTime - b.cookingTime);
    } else if (sortBy === "time-desc") {
      list.sort((a, b) => b.cookingTime - a.cookingTime);
    } else if (sortBy === "diff-easy") {
      const diffOrder: Record<string, number> = { easy: 1, medium: 2, hard: 3 };
      list.sort(
        (a, b) =>
          (diffOrder[a.difficulty.toLowerCase()] || 9) -
          (diffOrder[b.difficulty.toLowerCase()] || 9)
      );
    } else if (sortBy === "diff-hard") {
      const diffOrder: Record<string, number> = { easy: 1, medium: 2, hard: 3 };
      list.sort(
        (a, b) =>
          (diffOrder[b.difficulty.toLowerCase()] || 9) -
          (diffOrder[a.difficulty.toLowerCase()] || 9)
      );
    }

    return list;
  };

  const processedRecipes = getFilteredAndSortedRecipes();

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#2C2520] font-sans selection:bg-[#7D8C77]/20 selection:text-[#4A5545] pb-16">
      {/* Upper Accent Bar */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#D26945] via-[#E2A27F] to-[#7D8C77]"></div>

      {/* Header */}
      <header className="max-w-7xl mx-auto px-4 pt-8 pb-6 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-[#EBE3D7] pb-6">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#D26945] text-white flex items-center justify-center shadow-md shadow-[#D26945]/10 shrink-0">
              <ChefHat className="w-7 h-7" />
            </div>
            <div>
              <h1 id="app-logo-title" className="font-display font-extrabold text-3xl tracking-tight text-[#2C2520]">
                Pantry<span className="text-[#D26945]">Chef</span>
              </h1>
              <p className="text-sm text-[#8C7E74] font-medium">
                Turn your available ingredients into chef-quality masterpieces
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 bg-[#FAF7F2] border border-[#E9E1D5] px-3 py-1.5 rounded-full text-xs font-semibold text-[#8C7E74]">
              <Sparkles className="w-3.5 h-3.5 text-[#D26945] animate-pulse" />
              Powered by Gemini 3.5 Flash
            </span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Ingredients Input / Action Panel */}
          <section className="lg:col-span-4 space-y-6">
            <IngredientInput
              ingredients={ingredients}
              onAdd={handleAddIngredient}
              onRemove={handleRemoveIngredient}
              onClearAll={handleClearAll}
            />

            {/* Action Card */}
            <div id="recipe-action-panel" className="bg-[#FAF7F2] border border-[#E9E1D5] rounded-2xl p-6 shadow-xs relative overflow-hidden">
              <div className="absolute right-0 top-0 -mr-6 -mt-6 w-24 h-24 bg-[#EADFD0]/20 rounded-full blur-xl pointer-events-none"></div>
              
              <h3 className="font-display font-semibold text-lg text-[#2C2520] mb-2 flex items-center gap-2">
                Ready to Cook?
              </h3>
              <p className="text-xs text-[#6E645E] mb-5 leading-relaxed">
                Add at least 2 ingredients from your pantry, and our AI Chef will suggest exactly 3 custom recipes just for you!
              </p>

              {error && (
                <div id="error-message-box" className="bg-[#FDF2F0] border border-[#F8D7DA] text-[#B24E35] text-sm p-4 rounded-xl mb-4 flex items-start gap-2.5">
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Oops! Something went wrong</p>
                    <p className="text-xs mt-0.5 leading-relaxed">{error}</p>
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-3">
                <button
                  id="generate-recipes-btn"
                  onClick={generateRecipes}
                  disabled={loading || ingredients.length < 2}
                  className={`w-full font-display font-bold text-base py-3.5 px-6 rounded-xl shadow-md flex items-center justify-center gap-2 transition-all active:scale-98 ${
                    ingredients.length < 2
                      ? "bg-[#E6DEC9] text-[#A39A86] cursor-not-allowed shadow-none"
                      : "bg-[#D26945] hover:bg-[#B24E35] text-white hover:shadow-lg shadow-[#D26945]/20 hover:shadow-[#D26945]/30 cursor-pointer"
                  }`}
                >
                  {loading ? (
                    <>
                      <RefreshCw className="w-5 h-5 animate-spin" />
                      <span>Curating Masterpieces...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      <span>Generate 3 Recipes</span>
                    </>
                  )}
                </button>

                {recipes.length > 0 && !loading && (
                  <button
                    id="regenerate-recipes-btn"
                    onClick={generateRecipes}
                    className="w-full bg-[#FAF7F2] hover:bg-[#EFECE6] border border-[#E0D8CC] hover:border-[#CCC3B5] text-[#4A3F35] font-semibold text-sm py-3 px-6 rounded-xl flex items-center justify-center gap-2 transition-all"
                  >
                    <RefreshCw className="w-4 h-4 text-[#7D8C77]" />
                    <span>Regenerate Suggestions</span>
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* Right Column: Recipe Suggestions list */}
          <section className="lg:col-span-8">
            {/* Header for Results */}
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 id="suggestions-header" className="font-display font-extrabold text-2xl text-[#2C2520]">
                  {recipes.length > 0 ? "Chef's Curated Suggestions" : "Your Culinary Workspace"}
                </h2>
                <p className="text-sm text-[#8C7E74] mt-0.5">
                  {recipes.length > 0
                    ? `Showing ${processedRecipes.length} suggestion${
                        processedRecipes.length !== 1 ? "s" : ""
                      } customized for your pantry`
                    : "Add ingredients and click generate to uncover delicious recipes"}
                </p>
              </div>

              {recipes.length > 0 && !loading && (
                <div className="flex items-center gap-1 text-xs font-semibold text-[#7D8C77] bg-[#EAF2E8] border border-[#D1E5CE] px-3 py-1 rounded-full">
                  <span>✨ 3 Delicious Ideas Found</span>
                </div>
              )}
            </div>

            {/* Loading Skeleton State */}
            {loading ? (
              <RecipeSkeleton />
            ) : recipes.length > 0 ? (
              <div>
                {/* Filters Section */}
                <Filters
                  sortBy={sortBy}
                  setSortBy={setSortBy}
                  difficultyFilter={difficultyFilter}
                  setDifficultyFilter={setDifficultyFilter}
                />

                {processedRecipes.length > 0 ? (
                  <div id="recipes-grid" className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {processedRecipes.map((recipe, index) => (
                      <RecipeCard key={index} recipe={recipe} index={index} />
                    ))}
                  </div>
                ) : (
                  <div id="no-filtered-results-state" className="text-center py-16 bg-white border border-[#E9E1D5] rounded-2xl p-8">
                    <p className="text-[#8C7E74] text-base font-semibold">No recipes match your current filters.</p>
                    <p className="text-[#A89D95] text-sm mt-1 mb-4">Try checking another difficulty level or clearing the filter.</p>
                    <button
                      id="reset-filters-btn"
                      onClick={() => {
                        setSortBy("none");
                        setDifficultyFilter("all");
                      }}
                      className="bg-[#7D8C77] hover:bg-[#687663] text-white px-4 py-2 rounded-xl text-xs font-semibold transition-colors"
                    >
                      Reset Filters
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* Beautiful Empty / Getting Started State */
              <div id="empty-state-card" className="bg-white border border-[#E9E1D5] rounded-2xl p-8 sm:p-12 text-center shadow-xs">
                <div className="w-20 h-20 bg-[#FAF7F2] border border-[#EBE3D7] rounded-3xl flex items-center justify-center mx-auto mb-6 text-[#D26945] shadow-xs">
                  <ChefHat className="w-10 h-10" />
                </div>
                
                <h3 className="font-display font-extrabold text-2xl text-[#2C2520] mb-3">
                  Let's find some delicious recipes!
                </h3>
                <p className="text-sm sm:text-base text-[#6E645E] max-w-lg mx-auto mb-8 leading-relaxed">
                  Avoid that "what's for dinner?" headache. Fill up your virtual pantry with ingredients, staples, and fresh foods, and let AI Chef build delicious dishes based on what you already have.
                </p>

                <div className="max-w-md mx-auto grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
                  <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E9E1D5]/60">
                    <div className="w-6 h-6 rounded-full bg-[#7D8C77] text-white flex items-center justify-center text-xs font-bold mb-2">1</div>
                    <p className="text-xs font-bold text-[#2C2520] mb-1">Add Ingredients</p>
                    <p className="text-[11px] text-[#8C7E74] leading-normal">Input veggies, proteins, spices, or staples.</p>
                  </div>

                  <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E9E1D5]/60">
                    <div className="w-6 h-6 rounded-full bg-[#D26945] text-white flex items-center justify-center text-xs font-bold mb-2">2</div>
                    <p className="text-xs font-bold text-[#2C2520] mb-1">Cook Smartly</p>
                    <p className="text-[11px] text-[#8C7E74] leading-normal">We list exactly what you have vs. need to buy.</p>
                  </div>

                  <div className="p-4 rounded-xl bg-[#FAF7F2] border border-[#E9E1D5]/60">
                    <div className="w-6 h-6 rounded-full bg-[#B24E35] text-white flex items-center justify-center text-xs font-bold mb-2">3</div>
                    <p className="text-xs font-bold text-[#2C2520] mb-1">Bon Appétit!</p>
                    <p className="text-[11px] text-[#8C7E74] leading-normal">Follow clear step-by-step culinary instructions.</p>
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
