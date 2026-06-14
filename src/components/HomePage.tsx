import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { getTodayDate, formatDateAr, getMealNameAr, getMealIcon, MealType } from '../types';
import { CircularProgress } from './CircularProgress';
import { MacroBar } from './MacroBar';

interface HomePageProps {
  onAddFood: (mealType: MealType) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onAddFood }) => {
  const { getDailyTotals, getDailyLog, getMealEntries, removeMealEntry, dispatch } = useApp();
  const [selectedDate] = useState(getTodayDate());
  
  const totals = getDailyTotals(selectedDate);
  const dailyLog = getDailyLog(selectedDate);
  const { profile } = useApp().state;
  
  const waterGoal = 2500; // 2.5 liters
  const waterPercentage = Math.round((dailyLog.water / waterGoal) * 100);

  const handleWaterAdd = (amount: number) => {
    const newAmount = Math.max(0, dailyLog.water + amount);
    dispatch({ 
      type: 'UPDATE_WATER', 
      payload: { date: selectedDate, amount: newAmount }
    });
  };

  const mealTypes: MealType[] = ['breakfast', 'lunch', 'dinner', 'snacks'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-800">مرحباً {profile.name} 👋</h1>
        <p className="text-gray-500 text-sm mt-1">{formatDateAr(selectedDate)}</p>
      </div>

      {/* Calorie Summary Card */}
      <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl p-6 text-white shadow-lg">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-emerald-100 text-sm">السعرات الحرارية</p>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-4xl font-bold">{totals.calories}</span>
              <span className="text-emerald-200">/ {profile.calorieGoal} سعرة</span>
            </div>
          </div>
          <div className="relative">
            <CircularProgress
              value={totals.calories}
              max={profile.calorieGoal}
              size={100}
              strokeWidth={10}
              color="#ffffff"
              label=""
              unit="سعرة"
            />
          </div>
        </div>
        
        {/* Quick stats */}
        <div className="grid grid-cols-3 gap-4 mt-6 pt-4 border-t border-emerald-400/30">
          <div className="text-center">
            <p className="text-2xl font-bold">{totals.protein}g</p>
            <p className="text-emerald-200 text-xs">بروتين</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold">{totals.carbs}g</p>
            <p className="text-emerald-200 text-xs">كربوهيدرات</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold">{totals.fat}g</p>
            <p className="text-emerald-200 text-xs">دهون</p>
          </div>
        </div>
      </div>

      {/* Macro Progress */}
      <div className="space-y-3">
        <h2 className="font-bold text-gray-800 px-1">تقدم اليوم</h2>
        
        <MacroBar
          label="البروتين"
          icon="🥩"
          value={totals.protein}
          goal={profile.proteinGoal}
          color="bg-rose-500"
          bgColor="bg-rose-100"
        />
        
        <MacroBar
          label="الكربوهيدرات"
          icon="🌾"
          value={totals.carbs}
          goal={profile.carbsGoal}
          color="bg-amber-500"
          bgColor="bg-amber-100"
        />
        
        <MacroBar
          label="الدهون"
          icon="🫒"
          value={totals.fat}
          goal={profile.fatGoal}
          color="bg-blue-500"
          bgColor="bg-blue-100"
        />
        
        <MacroBar
          label="الألياف"
          icon="🥬"
          value={totals.fiber}
          goal={30}
          color="bg-emerald-500"
          bgColor="bg-emerald-100"
        />
      </div>

      {/* Water Tracker */}
      <div className="bg-gradient-to-br from-blue-400 to-cyan-500 rounded-3xl p-5 text-white shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl">💧</span>
            <span className="font-medium">الماء</span>
          </div>
          <div>
            <span className="font-bold">{dailyLog.water}ml</span>
            <span className="text-blue-200 text-sm"> / {waterGoal}ml</span>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={() => handleWaterAdd(-250)}
            className="bg-white/20 hover:bg-white/30 rounded-full w-10 h-10 flex items-center justify-center text-xl font-bold transition-all"
          >
            -
          </button>
          
          <div className="flex-1">
            <div className="h-4 bg-white/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-white rounded-full transition-all duration-300"
                style={{ width: `${Math.min(waterPercentage, 100)}%` }}
              />
            </div>
          </div>
          
          <button
            onClick={() => handleWaterAdd(250)}
            className="bg-white/20 hover:bg-white/30 rounded-full w-10 h-10 flex items-center justify-center text-xl font-bold transition-all"
          >
            +
          </button>
        </div>
        
        <div className="flex justify-center gap-2 mt-3">
          {[250, 500, 750].map(amount => (
            <button
              key={amount}
              onClick={() => handleWaterAdd(amount)}
              className="bg-white/20 hover:bg-white/30 rounded-full px-3 py-1 text-xs font-medium transition-all"
            >
              +{amount}ml
            </button>
          ))}
        </div>
      </div>

      {/* Meals Section */}
      <div className="space-y-4">
        <h2 className="font-bold text-gray-800 px-1">الوجبات</h2>
        
        {mealTypes.map(mealType => {
          const entries = getMealEntries(selectedDate, mealType);
          const mealCalories = entries.reduce((sum, e) => sum + e.calories, 0);
          
          return (
            <div key={mealType} className="bg-white rounded-2xl p-4 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{getMealIcon(mealType)}</span>
                  <span className="font-bold text-gray-800">{getMealNameAr(mealType)}</span>
                  <span className="text-sm text-gray-400">{mealCalories} سعرة</span>
                </div>
                <button
                  onClick={() => onAddFood(mealType)}
                  className="bg-emerald-100 text-emerald-600 hover:bg-emerald-200 rounded-full w-8 h-8 flex items-center justify-center transition-all"
                >
                  <span className="text-xl leading-none">+</span>
                </button>
              </div>
              
              {entries.length === 0 ? (
                <p className="text-gray-400 text-sm text-center py-2">لم تتم إضافة أي طعام</p>
              ) : (
                <div className="space-y-2">
                  {entries.map(entry => (
                    <div key={entry.id} className="flex items-center justify-between bg-gray-50 rounded-xl px-3 py-2">
                      <div>
                        <p className="font-medium text-gray-800 text-sm">{entry.foodName}</p>
                        <p className="text-xs text-gray-400">
                          {entry.servingSize * entry.quantity}g • {entry.calories} سعرة
                        </p>
                      </div>
                      <button
                        onClick={() => removeMealEntry(entry.id, selectedDate)}
                        className="text-gray-400 hover:text-red-500 transition-colors p-1"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
