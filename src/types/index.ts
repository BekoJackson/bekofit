import { FoodItem } from '../data/foodDatabase';

export interface UserProfile {
  id: string;
  name: string;
  age: number;
  gender: 'male' | 'female';
  weight: number; // in kg
  height: number; // in cm
  activityLevel: ActivityLevel;
  goal: WeightGoal;
  targetWeight: number;
  calorieGoal: number;
  proteinGoal: number;
  carbsGoal: number;
  fatGoal: number;
}

export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';

export type WeightGoal = 'lose' | 'maintain' | 'gain';

export interface MealEntry {
  id: string;
  foodId: string;
  foodName: string;
  foodNameEn: string;
  mealType: MealType;
  date: string; // YYYY-MM-DD format
  servingSize: number; // in grams
  quantity: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  timestamp: number;
}

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snacks';

export interface CustomFood extends FoodItem {
  isCustom: true;
  userId: string;
  createdAt: number;
}

export interface DailyLog {
  date: string;
  entries: MealEntry[];
  water: number; // in ml
}

export interface AppData {
  profile: UserProfile;
  dailyLogs: Record<string, DailyLog>;
  customFoods: CustomFood[];
  lastSync: number;
}

// Helper functions
export const getMealNameAr = (mealType: MealType): string => {
  const names: Record<MealType, string> = {
    breakfast: 'فطور',
    lunch: 'غداء',
    dinner: 'عشاء',
    snacks: 'وجبات خفيفة'
  };
  return names[mealType];
};

export const getMealIcon = (mealType: MealType): string => {
  const icons: Record<MealType, string> = {
    breakfast: '🌅',
    lunch: '☀️',
    dinner: '🌙',
    snacks: '🍿'
  };
  return icons[mealType];
};

export const getActivityLevelNameAr = (level: ActivityLevel): string => {
  const names: Record<ActivityLevel, string> = {
    sedentary: 'خامل (قليل الحركة)',
    light: 'خفيف (تمارين خفيفة 1-3 أيام/أسبوع)',
    moderate: 'متوسط (تمارين متوسطة 3-5 أيام/أسبوع)',
    active: 'نشط (تمارين قوية 6-7 أيام/أسبوع)',
    very_active: 'نشط جداً ( SPORTS PRO)'
  };
  return names[level];
};

export const getWeightGoalNameAr = (goal: WeightGoal): string => {
  const names: Record<WeightGoal, string> = {
    lose: 'إنقاص الوزن',
    maintain: 'الحفاظ على الوزن',
    gain: 'زيادة الوزن'
  };
  return names[goal];
};

// Calculate BMR using Mifflin-St Jeor Equation (most accurate)
export const calculateBMR = (profile: UserProfile): number => {
  const { weight, height, age, gender } = profile;
  if (gender === 'male') {
    return 10 * weight + 6.25 * height - 5 * age + 5;
  } else {
    return 10 * weight + 6.25 * height - 5 * age - 161;
  }
};

// Calculate TDEE (Total Daily Energy Expenditure)
export const calculateTDEE = (profile: UserProfile): number => {
  const bmr = calculateBMR(profile);
  const activityMultipliers: Record<ActivityLevel, number> = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    very_active: 1.9
  };
  return bmr * activityMultipliers[profile.activityLevel];
};

// Calculate macro goals based on calories
export const calculateMacroGoals = (calories: number, goal: WeightGoal) => {
  // Default macro ratios
  let proteinRatio: number, carbsRatio: number, fatRatio: number;

  switch (goal) {
    case 'lose':
      proteinRatio = 0.35; // Higher protein to preserve muscle
      carbsRatio = 0.40;
      fatRatio = 0.25;
      break;
    case 'gain':
      proteinRatio = 0.25;
      carbsRatio = 0.50;
      fatRatio = 0.25;
      break;
    default: // maintain
      proteinRatio = 0.25;
      carbsRatio = 0.50;
      fatRatio = 0.25;
  }

  return {
    protein: Math.round((calories * proteinRatio) / 4), // 4 cal per gram
    carbs: Math.round((calories * carbsRatio) / 4), // 4 cal per gram
    fat: Math.round((calories * fatRatio) / 9) // 9 cal per gram
  };
};

// Get today's date in YYYY-MM-DD format
export const getTodayDate = (): string => {
  return new Date().toISOString().split('T')[0];
};

// Format date in Arabic
export const formatDateAr = (dateStr: string): string => {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('ar-SA', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

// Format date short
export const formatDateShort = (dateStr: string): string => {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('ar-SA', {
    month: 'short',
    day: 'numeric'
  });
};

// Get date range (last 7 days)
export const getDateRange = (days: number = 7): string[] => {
  const dates: string[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    dates.push(date.toISOString().split('T')[0]);
  }
  return dates;
};

// Calculate total nutrition for a meal entry
export const calculateEntryNutrition = (
  food: FoodItem,
  servingSize: number,
  quantity: number
) => {
  const multiplier = (servingSize * quantity) / 100;
  return {
    calories: Math.round(food.calories * multiplier),
    protein: Math.round(food.protein * multiplier * 10) / 10,
    carbs: Math.round(food.carbs * multiplier * 10) / 10,
    fat: Math.round(food.fat * multiplier * 10) / 10,
    fiber: Math.round(food.fiber * multiplier * 10) / 10
  };
};

// Generate unique ID
export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};
