import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { 
  AppData, 
  UserProfile, 
  MealEntry, 
  DailyLog, 
  CustomFood,
  generateId,
  calculateTDEE,
  calculateMacroGoals
} from '../types';
import { FoodItem, foodDatabase } from '../data/foodDatabase';

// Initial state
const getInitialProfile = (): UserProfile => ({
  id: generateId(),
  name: 'المستخدم',
  age: 25,
  gender: 'male',
  weight: 70,
  height: 170,
  activityLevel: 'moderate',
  goal: 'maintain',
  targetWeight: 70,
  calorieGoal: 2000,
  proteinGoal: 125,
  carbsGoal: 250,
  fatGoal: 55
});

const getInitialState = (): AppData => {
  const saved = localStorage.getItem('fittrack_data');
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      // If parsing fails, use initial state
    }
  }
  
  const profile = getInitialProfile();
  const tdee = calculateTDEE(profile);
  const macros = calculateMacroGoals(tdee, profile.goal);
  
  return {
    profile: {
      ...profile,
      calorieGoal: Math.round(tdee),
      ...macros
    },
    dailyLogs: {},
    customFoods: [],
    lastSync: Date.now()
  };
};

// Action types
type AppAction =
  | { type: 'UPDATE_PROFILE'; payload: Partial<UserProfile> }
  | { type: 'ADD_MEAL_ENTRY'; payload: MealEntry }
  | { type: 'REMOVE_MEAL_ENTRY'; payload: { entryId: string; date: string } }
  | { type: 'UPDATE_WATER'; payload: { date: string; amount: number } }
  | { type: 'ADD_CUSTOM_FOOD'; payload: CustomFood }
  | { type: 'REMOVE_CUSTOM_FOOD'; payload: string }
  | { type: 'LOAD_DATA'; payload: AppData };

// Reducer
const appReducer = (state: AppData, action: AppAction): AppData => {
  switch (action.type) {
    case 'UPDATE_PROFILE': {
      const newProfile = { ...state.profile, ...action.payload };
      const tdee = calculateTDEE(newProfile);
      const macros = calculateMacroGoals(tdee, newProfile.goal);
      
      // Only auto-update goals if not manually set
      const shouldUpdateGoals = !action.payload.calorieGoal;
      
      return {
        ...state,
        profile: {
          ...newProfile,
          ...(shouldUpdateGoals ? {
            calorieGoal: Math.round(tdee),
            proteinGoal: macros.protein,
            carbsGoal: macros.carbs,
            fatGoal: macros.fat
          } : {})
        }
      };
    }
    
    case 'ADD_MEAL_ENTRY': {
      const { date } = action.payload;
      const existingLog = state.dailyLogs[date] || { date, entries: [], water: 0 };
      const existingEntries = existingLog.entries;
      
      return {
        ...state,
        dailyLogs: {
          ...state.dailyLogs,
          [date]: {
            ...existingLog,
            entries: [...existingEntries, action.payload]
          }
        }
      };
    }
    
    case 'REMOVE_MEAL_ENTRY': {
      const { entryId, date } = action.payload;
      const existingLog = state.dailyLogs[date];
      
      if (!existingLog) return state;
      
      return {
        ...state,
        dailyLogs: {
          ...state.dailyLogs,
          [date]: {
            ...existingLog,
            entries: existingLog.entries.filter(e => e.id !== entryId)
          }
        }
      };
    }
    
    case 'UPDATE_WATER': {
      const { date, amount } = action.payload;
      const existingLog = state.dailyLogs[date] || { date, entries: [], water: 0 };
      
      return {
        ...state,
        dailyLogs: {
          ...state.dailyLogs,
          [date]: {
            ...existingLog,
            water: amount
          }
        }
      };
    }
    
    case 'ADD_CUSTOM_FOOD': {
      return {
        ...state,
        customFoods: [...state.customFoods, action.payload]
      };
    }
    
    case 'REMOVE_CUSTOM_FOOD': {
      return {
        ...state,
        customFoods: state.customFoods.filter(f => f.id !== action.payload)
      };
    }
    
    case 'LOAD_DATA':
      return action.payload;
    
    default:
      return state;
  }
};

// Context
interface AppContextType {
  state: AppData;
  dispatch: React.Dispatch<AppAction>;
  getDailyLog: (date: string) => DailyLog;
  getAllFoods: () => FoodItem[];
  searchFoods: (query: string) => FoodItem[];
  getDailyTotals: (date: string) => {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
  };
  getMealEntries: (date: string, mealType: MealEntry['mealType']) => MealEntry[];
  removeMealEntry: (entryId: string, date: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Provider
export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, getInitialState());
  
  // Save to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem('fittrack_data', JSON.stringify(state));
  }, [state]);
  
  // Get daily log for a specific date
  const getDailyLog = (date: string): DailyLog => {
    return state.dailyLogs[date] || { date, entries: [], water: 0 };
  };
  
  // Get all foods (built-in + custom)
  const getAllFoods = (): FoodItem[] => {
    return [...foodDatabase, ...state.customFoods];
  };
  
  // Search foods
  const searchFoods = (query: string): FoodItem[] => {
    const lowerQuery = query.toLowerCase();
    return getAllFoods().filter(food => 
      food.nameAr.toLowerCase().includes(lowerQuery) ||
      food.nameEn.toLowerCase().includes(lowerQuery) ||
      food.category.includes(lowerQuery)
    );
  };
  
  // Get daily totals
  const getDailyTotals = (date: string) => {
    const log = getDailyLog(date);
    return log.entries.reduce(
      (acc, entry) => ({
        calories: acc.calories + entry.calories,
        protein: acc.protein + entry.protein,
        carbs: acc.carbs + entry.carbs,
        fat: acc.fat + entry.fat,
        fiber: acc.fiber + entry.fiber
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
    );
  };
  
  // Get meal entries
  const getMealEntries = (date: string, mealType: MealEntry['mealType']) => {
    const log = getDailyLog(date);
    return log.entries.filter(e => e.mealType === mealType);
  };
  
  // Remove meal entry
  const removeMealEntry = (entryId: string, date: string) => {
    dispatch({ type: 'REMOVE_MEAL_ENTRY', payload: { entryId, date } });
  };
  
  return (
    <AppContext.Provider value={{
      state,
      dispatch,
      getDailyLog,
      getAllFoods,
      searchFoods,
      getDailyTotals,
      getMealEntries,
      removeMealEntry
    }}>
      {children}
    </AppContext.Provider>
  );
};

// Hook
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
