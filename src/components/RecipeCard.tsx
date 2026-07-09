import React, { useState } from "react";
import { Clock, ChefHat, ChevronDown, ChevronUp, Check, ShoppingBag } from "lucide-react";
import { Recipe } from "../types";

interface RecipeCardProps {
  recipe: Recipe;
  index: number;
  key?: React.Key;
}

export default function RecipeCard({ recipe, index }: RecipeCardProps): React.JSX.Element {
  const [isExpanded, setIsExpanded] = useState(false);

  // Difficulty badge colors
  const getDifficultyStyles = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case "easy":
        return {
          bg: "bg-[#EAF2E8]",
          text: "text-[#4A7C44]",
          border: "border-[#D1E5CE]",
        };
      case "medium":
        return {
          bg: "bg-[#FEF3C7]",
          text: "text-[#92400E]",
          border: "border-[#FDE68A]",
        };
      case "hard":
        return {
          bg: "bg-[#FDF2F0]",
          text: "text-[#B24E35]",
          border: "border-[#F8D7DA]",
        };
      default:
        return {
          bg: "bg-[#F3F4F6]",
          text: "text-[#374151]",
          border: "border-[#E5E7EB]",
        };
    }
  };

  const diffStyle = getDifficultyStyles(recipe.difficulty);

  // Count how many ingredients the user already has vs needs
  const ownedIngredients = recipe.ingredients.filter((i) => i.hasIt);
  const neededIngredients = recipe.ingredients.filter((i) => !i.hasIt);

  return (
    <div
      id={`recipe-card-${index}`}
      className="bg-white border border-[#E9E1D5] rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col h-full"
    >
      {/* Recipe Info Header */}
      <div className="p-6 flex-1 flex flex-col">
        <div className="flex justify-between items-start gap-4 mb-3">
          <span
            id={`difficulty-badge-${index}`}
            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider border ${diffStyle.bg} ${diffStyle.text} ${diffStyle.border}`}
          >
            {recipe.difficulty}
          </span>
          <div className="flex items-center gap-1 text-[#6E645E] text-sm font-medium">
            <Clock className="w-4 h-4 text-[#7D8C77]" />
            <span>{recipe.cookingTime} mins</span>
          </div>
        </div>

        <h3 id={`recipe-title-${index}`} className="font-display font-bold text-lg text-[#2C2520] mb-2 leading-snug">
          {recipe.title}
        </h3>

        <p id={`recipe-desc-${index}`} className="text-[#6E645E] text-sm mb-5 flex-1 line-clamp-3">
          {recipe.description}
        </p>

        {/* Ingredients Summary Stats */}
        <div className="grid grid-cols-2 gap-2 p-3 bg-[#FAF7F2] rounded-xl mb-4 text-xs font-semibold">
          <div className="flex items-center gap-1.5 text-[#5A6954]">
            <span className="w-2 h-2 rounded-full bg-[#7D8C77]"></span>
            <span>{ownedIngredients.length} In Pantry</span>
          </div>
          <div className="flex items-center gap-1.5 text-[#B24E35]">
            <span className="w-2 h-2 rounded-full bg-[#D26945]"></span>
            <span>{neededIngredients.length} To Buy</span>
          </div>
        </div>

        {/* Ingredients Checklist */}
        <div className="mb-4">
          <h4 className="text-xs font-bold text-[#8C7E74] uppercase tracking-wider mb-2.5">Ingredients needed</h4>
          <ul id={`recipe-ingredients-list-${index}`} className="space-y-2 max-h-48 overflow-y-auto pr-1">
            {recipe.ingredients.map((ing, iIdx) => (
              <li
                key={iIdx}
                className={`flex items-start gap-2.5 p-2 rounded-lg text-sm transition-colors border ${
                  ing.hasIt
                    ? "bg-[#EAF2E8]/40 border-[#E1EDE0]/50 text-[#3D523C]"
                    : "bg-[#FDF2F0]/40 border-[#FCE8E5]/50 text-[#5C4540]"
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {ing.hasIt ? (
                    <div className="w-4 h-4 rounded-full bg-[#7D8C77] flex items-center justify-center text-white">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </div>
                  ) : (
                    <div className="w-4 h-4 rounded-full bg-[#E8D9D6] flex items-center justify-center text-[#B24E35]">
                      <ShoppingBag className="w-2.5 h-2.5" />
                    </div>
                  )}
                </div>
                <div className="flex-1 leading-tight flex justify-between gap-2">
                  <span className={`${ing.hasIt ? "" : "font-medium"}`}>{ing.name}</span>
                  {ing.amount && (
                    <span className="text-xs font-mono text-[#8C7E74] shrink-0">{ing.amount}</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Accordion / Expandable Steps Section */}
      <div className="border-t border-[#E9E1D5] bg-[#FAF8F5]">
        <button
          id={`toggle-steps-btn-${index}`}
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full px-6 py-4 flex items-center justify-between font-medium text-sm text-[#4A3F35] hover:bg-[#EFECE6] transition-colors focus:outline-none"
        >
          <span className="flex items-center gap-1.5 font-semibold">
            <ChefHat className="w-4 h-4 text-[#7D8C77]" />
            {isExpanded ? "Hide cooking steps" : "Show step-by-step steps"}
          </span>
          {isExpanded ? (
            <ChevronUp className="w-4 h-4 text-[#8C7E74]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#8C7E74]" />
          )}
        </button>

        {isExpanded && (
          <div id={`recipe-steps-container-${index}`} className="px-6 pb-6 pt-2 border-t border-[#E9E1D5]/60">
            <ol className="space-y-4">
              {recipe.instructions.map((step, sIdx) => (
                <li key={sIdx} className="flex gap-3 text-sm text-[#4A3F35] leading-relaxed">
                  <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[#D26945] text-white text-[10px] font-bold shrink-0 mt-0.5">
                    {sIdx + 1}
                  </span>
                  <p>{step}</p>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
