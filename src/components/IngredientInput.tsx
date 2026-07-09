import React, { useState } from "react";
import { Plus, X, Trash2, ArrowRight } from "lucide-react";

interface IngredientInputProps {
  ingredients: string[];
  onAdd: (ingredient: string) => void;
  onRemove: (index: number) => void;
  onClearAll: () => void;
}

export default function IngredientInput({
  ingredients,
  onAdd,
  onRemove,
  onClearAll,
}: IngredientInputProps) {
  const [input, setInput] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (trimmed) {
      // Prevent duplicates
      if (!ingredients.some((item) => item.toLowerCase() === trimmed.toLowerCase())) {
        onAdd(trimmed);
      }
      setInput("");
    }
  };

  return (
    <div id="ingredient-input-container" className="bg-[#FAF7F2] border border-[#E9E1D5] rounded-2xl p-6 shadow-xs">
      <h2 id="ingredients-title" className="font-display font-semibold text-xl text-[#2C2520] mb-2 flex items-center gap-2">
        <span className="w-2.5 h-2.5 rounded-full bg-[#D26945]"></span>
        Your Pantry Ingredients
      </h2>
      <p className="text-sm text-[#6E645E] mb-4">
        Enter the ingredients you have available. We will highlight them and find recipes you can cook!
      </p>

      <form id="ingredient-form" onSubmit={handleSubmit} className="flex gap-2 mb-6">
        <input
          id="ingredient-text-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="e.g. Tomatoes, Garlic, Chicken, Pasta..."
          className="flex-1 bg-white border border-[#E2D8C9] rounded-xl px-4 py-3 text-base text-[#2C2520] placeholder-[#A89D95] focus:outline-none focus:ring-2 focus:ring-[#7D8C77] focus:border-transparent transition-all"
        />
        <button
          id="add-ingredient-btn"
          type="submit"
          className="bg-[#7D8C77] hover:bg-[#687663] text-white font-medium px-5 py-3 rounded-xl transition-all flex items-center gap-1.5 shadow-sm active:scale-95"
        >
          <Plus className="w-5 h-5" />
          <span className="hidden sm:inline">Add</span>
        </button>
      </form>

      {/* Tag Chips */}
      {ingredients.length > 0 ? (
        <div>
          <div className="flex justify-between items-center mb-3">
            <span id="ingredient-count-label" className="text-xs font-semibold uppercase tracking-wider text-[#8C7E74]">
              Added ({ingredients.length})
            </span>
            <button
              id="clear-all-ingredients-btn"
              type="button"
              onClick={onClearAll}
              className="text-xs text-[#B24E35] hover:text-[#913B25] flex items-center gap-1 font-medium transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear all
            </button>
          </div>
          <div id="ingredients-chips-grid" className="flex flex-wrap gap-2 max-h-48 overflow-y-auto pr-1">
            {ingredients.map((ing, idx) => (
              <span
                key={idx}
                id={`ingredient-chip-${idx}`}
                className="inline-flex items-center gap-1.5 bg-[#EFECE6] border border-[#E0D8CC] text-[#4A3F35] px-3.5 py-1.5 rounded-full text-sm font-medium transition-all hover:bg-[#E6E1D8]"
              >
                {ing}
                <button
                  type="button"
                  onClick={() => onRemove(idx)}
                  className="text-[#8C7E74] hover:text-[#B24E35] rounded-full p-0.5 hover:bg-white/50 transition-all"
                  aria-label={`Remove ${ing}`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        </div>
      ) : (
        <div id="empty-ingredients-state" className="text-center py-8 border border-dashed border-[#E2D8C9] rounded-xl bg-[#FAF8F5]/50">
          <p className="text-[#8C7E74] text-sm">No ingredients added yet.</p>
          <p className="text-[#A89D95] text-xs mt-1">Type an ingredient above to get started!</p>
        </div>
      )}
    </div>
  );
}
