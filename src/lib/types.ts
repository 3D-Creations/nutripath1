export type UserProfile = {
  id: string; // UID from Firebase Auth
  name: string;
  email: string;
  age: number;
  weight: number;
  height: number;
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very-active';
  dietaryGoals: string;
  healthRestrictions: string;
  dietaryPreferences: string;
  avatarUrl?: string;
};

export type FoodItem = {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

export type LoggedFood = {
  id: string; // Document ID from Firestore
  userId: string;
  name:string;
  quantity: string;
  date: string; // YYYY-MM-DD
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  preparation: string;
};
