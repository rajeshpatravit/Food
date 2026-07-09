export interface RecipeIngredient {
  name: string;
  hasIt: boolean;
  amount?: string;
}

export interface Recipe {
  title: string;
  description: string;
  cookingTime: number; // in minutes
  difficulty: 'Easy' | 'Medium' | 'Hard';
  ingredients: RecipeIngredient[];
  instructions: string[];
}

export interface GenerateRecipesResponse {
  recipes: Recipe[];
}
