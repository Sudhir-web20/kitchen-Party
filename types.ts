
export interface RecipeComment {
  text: string;
  userName: string;
  voteType: 'like' | 'dislike';
  timestamp: number;
}

export interface Recipe {
  id: string;
  name: string;
  description: string;
  ingredients: string[];
  instructions: string[];
  prepTime: string;
  votes: {
    likes: number;
    dislikes: number;
  };
  comments: RecipeComment[];
}

export interface RoomState {
  id: string;
  hostId: string;
  users: User[];
  ingredients: string[];
  recipes: Recipe[];
  status: 'planning' | 'deciding' | 'cooking';
}

export interface User {
  id: string;
  name: string;
  color: string;
}

export type RoomAction = 
  | { type: 'SET_STATE'; state: RoomState }
  | { type: 'ADD_INGREDIENT'; ingredient: string; userId: string }
  | { type: 'REMOVE_INGREDIENT'; index: number }
  | { type: 'SET_RECIPES'; recipes: Recipe[] }
  | { type: 'VOTE'; recipeId: string; voteType: 'like' | 'dislike'; userId: string; comment?: string }
  | { type: 'JOIN_ROOM'; user: User }
  | { type: 'RESET_PANTRY' };
