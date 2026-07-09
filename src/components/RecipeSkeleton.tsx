export default function RecipeSkeleton() {
  return (
    <div id="recipe-skeletons" className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {[1, 2, 3].map((num) => (
        <div
          key={num}
          id={`recipe-skeleton-card-${num}`}
          className="bg-white border border-[#E9E1D5] rounded-2xl overflow-hidden shadow-xs p-6 animate-pulse flex flex-col h-[400px]"
        >
          {/* Badges/Header */}
          <div className="flex justify-between items-start mb-4">
            <div className="h-6 w-16 bg-[#EFECE6] rounded-full"></div>
            <div className="h-5 w-20 bg-[#EFECE6] rounded-full"></div>
          </div>

          {/* Title */}
          <div className="h-6 bg-[#EFECE6] rounded-md w-3/4 mb-3"></div>
          
          {/* Description */}
          <div className="space-y-2 mb-6">
            <div className="h-4 bg-[#EFECE6] rounded-md w-full"></div>
            <div className="h-4 bg-[#EFECE6] rounded-md w-5/6"></div>
          </div>

          {/* Stats Bar */}
          <div className="h-10 bg-[#EFECE6] rounded-xl mb-4 w-full"></div>

          {/* Ingredients list */}
          <div className="space-y-2 mt-auto">
            <div className="h-3 bg-[#EFECE6] rounded-md w-1/4 mb-2"></div>
            <div className="h-8 bg-[#EFECE6] rounded-lg w-full"></div>
            <div className="h-8 bg-[#EFECE6] rounded-lg w-full"></div>
          </div>
        </div>
      ))}
    </div>
  );
}
