import type { UserProfile, LoggedFood } from '@/lib/types';
import { subDays, format } from 'date-fns';

export const userProfileData: UserProfile = {
  name: 'Alex Doe',
  email: 'alex.doe@example.com',
  age: 30,
  weight: 70, // in kg
  height: 175, // in cm
  activityLevel: 'moderate',
  dietaryGoals: 'Lose weight and build muscle.',
  healthRestrictions: 'Lactose intolerant.',
  dietaryPreferences: 'Prefers a balanced diet with high protein.',
};

const today = new Date();

export const foodLogData: LoggedFood[] = [
  {
    id: '1',
    name: 'Oatmeal with berries',
    quantity: '1 bowl',
    date: format(today, 'yyyy-MM-dd'),
    calories: 350,
    protein: 10,
    carbs: 60,
    fat: 8,
    preparation: 'Cooked with water, topped with mixed berries',
  },
  {
    id: '2',
    name: 'Grilled Chicken Salad',
    quantity: '1 large bowl',
    date: format(today, 'yyyy-MM-dd'),
    calories: 450,
    protein: 40,
    carbs: 20,
    fat: 25,
    preparation: 'Grilled chicken breast on a bed of mixed greens, tomatoes, and cucumbers with a light vinaigrette.',
  },
  {
    id: '3',
    name: 'Apple',
    quantity: '1 medium',
    date: format(today, 'yyyy-MM-dd'),
    calories: 95,
    protein: 0.5,
    carbs: 25,
    fat: 0.3,
    preparation: 'Raw',
  },
  {
    id: '4',
    name: 'Salmon with Quinoa',
    quantity: '1 fillet, 1 cup cooked quinoa',
    date: format(subDays(today, 1), 'yyyy-MM-dd'),
    calories: 600,
    protein: 45,
    carbs: 50,
    fat: 25,
    preparation: 'Baked salmon with steamed quinoa',
  },
  {
    id: '5',
    name: 'Greek Yogurt',
    quantity: '1 cup',
    date: format(subDays(today, 1), 'yyyy-MM-dd'),
    calories: 150,
    protein: 20,
    carbs: 8,
    fat: 4,
    preparation: 'Plain, non-fat',
  },
  {
    id: '6',
    name: 'Avocado Toast',
    quantity: '2 slices',
    date: format(subDays(today, 2), 'yyyy-MM-dd'),
    calories: 300,
    protein: 8,
    carbs: 30,
    fat: 18,
    preparation: 'Whole wheat toast with mashed avocado',
  },
  {
    id: '7',
    name: 'Beef Stir-fry',
    quantity: '1.5 cups',
    date: format(subDays(today, 2), 'yyyy-MM-dd'),
    calories: 550,
    protein: 35,
    carbs: 40,
    fat: 28,
    preparation: 'Stir-fried with broccoli and soy sauce',
  },
   {
    id: '8',
    name: 'Scrambled Eggs',
    quantity: '3 eggs',
    date: format(subDays(today, 3), 'yyyy-MM-dd'),
    calories: 280,
    protein: 20,
    carbs: 2,
    fat: 22,
    preparation: 'Scrambled with a splash of almond milk.',
  },
  {
    id: '9',
    name: 'Protein Shake',
    quantity: '1 scoop in water',
    date: format(subDays(today, 4), 'yyyy-MM-dd'),
    calories: 120,
    protein: 25,
    carbs: 3,
    fat: 1,
    preparation: 'Whey protein powder mixed with water.',
  },
  {
    id: '10',
    name: 'Pasta with Tomato Sauce',
    quantity: '2 cups',
    date: format(subDays(today, 5), 'yyyy-MM-dd'),
    calories: 400,
    protein: 12,
    carbs: 80,
    fat: 5,
    preparation: 'Whole wheat pasta with homemade marinara.',
  },
  {
    id: '11',
    name: 'Lentil Soup',
    quantity: '1.5 cups',
    date: format(subDays(today, 6), 'yyyy-MM-dd'),
    calories: 350,
    protein: 18,
    carbs: 60,
    fat: 5,
    preparation: 'Homemade with vegetables and lentils.',
  },
];

export const recommendedDailyValues = {
  calories: 2200,
  protein: 140, // g
  carbs: 250, // g
  fat: 70, // g
};
