import { ListFilter, SlidersHorizontal } from "lucide-react";

interface FiltersProps {
  sortBy: string;
  setSortBy: (val: string) => void;
  difficultyFilter: string;
  setDifficultyFilter: (val: string) => void;
}

export default function Filters({
  sortBy,
  setSortBy,
  difficultyFilter,
  setDifficultyFilter,
}: FiltersProps) {
  return (
    <div
      id="filters-container"
      className="bg-white border border-[#E9E1D5] rounded-xl p-4 mb-6 flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between"
    >
      <div className="flex items-center gap-2 text-[#4A3F35]">
        <SlidersHorizontal className="w-4 h-4 text-[#7D8C77]" />
        <span className="text-sm font-semibold uppercase tracking-wider text-[#8C7E74]">
          Refine Results
        </span>
      </div>

      <div className="flex flex-wrap gap-4 items-center">
        {/* Difficulty Filter */}
        <div className="flex items-center gap-2">
          <label htmlFor="difficulty-filter" className="text-xs font-semibold text-[#8C7E74]">
            Difficulty:
          </label>
          <select
            id="difficulty-filter"
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            className="bg-[#FAF7F2] border border-[#E2D8C9] rounded-lg px-3 py-1.5 text-xs font-medium text-[#4A3F35] focus:outline-none focus:ring-1 focus:ring-[#7D8C77]"
          >
            <option value="all">All Levels</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>

        {/* Sort By Selector */}
        <div className="flex items-center gap-2">
          <label htmlFor="sort-selector" className="text-xs font-semibold text-[#8C7E74]">
            Sort By:
          </label>
          <select
            id="sort-selector"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-[#FAF7F2] border border-[#E2D8C9] rounded-lg px-3 py-1.5 text-xs font-medium text-[#4A3F35] focus:outline-none focus:ring-1 focus:ring-[#7D8C77]"
          >
            <option value="none">Original Match</option>
            <option value="time-asc">Cooking Time: Low to High</option>
            <option value="time-desc">Cooking Time: High to Low</option>
            <option value="diff-easy">Difficulty: Easy First</option>
            <option value="diff-hard">Difficulty: Hard First</option>
          </select>
        </div>
      </div>
    </div>
  );
}
