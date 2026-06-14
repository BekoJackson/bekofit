import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { MealType, getTodayDate, generateId } from '../types';
import { 
  FoodItem, 
  FoodCategory, 
  foodDatabase, 
  categoryNamesAr, 
  categoryIcons 
} from '../data/foodDatabase';

interface FoodSearchPageProps {
  selectedMealType: MealType;
  onFoodAdded: () => void;
  onBack: () => void;
}

export const FoodSearchPage: React.FC<FoodSearchPageProps> = ({ 
  selectedMealType, 
  onFoodAdded,
  onBack 
}) => {
  const { searchFoods, dispatch } = useApp();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<FoodCategory | 'all'>('all');
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [servingSize, setServingSize] = useState<number>(0);
  const [quantity, setQuantity] = useState<number>(1);
  const [showAddCustom, setShowAddCustom] = useState(false);
  
  // Custom food form state
  const [customFood, setCustomFood] = useState({
    nameAr: '',
    nameEn: '',
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    fiber: 0,
    servingSize: 100,
    servingNameAr: '100 جرام'
  });

  // Get unique categories
  const categories: Array<{ id: FoodCategory | 'all'; name: string; icon: string }> = useMemo(() => {
    const cats: Array<{ id: FoodCategory | 'all'; name: string; icon: string }> = [
      { id: 'all', name: 'الكل', icon: '📋' }
    ];
    
    const allFoods = [...foodDatabase];
    const existingCategories = new Set(allFoods.map(f => f.category));
    
    Object.entries(categoryNamesAr).forEach(([key, value]) => {
      if (existingCategories.has(key as FoodCategory)) {
        cats.push({
          id: key as FoodCategory,
          name: value,
          icon: categoryIcons[key as FoodCategory]
        });
      }
    });
    
    return cats;
  }, []);

  // Filter foods
  const filteredFoods = useMemo(() => {
    let foods = query ? searchFoods(query) : foodDatabase;
    if (selectedCategory !== 'all') {
      foods = foods.filter(f => f.category === selectedCategory);
    }
    return foods;
  }, [query, selectedCategory, searchFoods]);

  const handleFoodSelect = (food: FoodItem) => {
    setSelectedFood(food);
    setServingSize(food.servingSize);
    setQuantity(1);
  };

  const handleAddFood = () => {
    if (!selectedFood) return;

    const nutrition = calculateNutrition(selectedFood, servingSize, quantity);
    
    const entry = {
      id: generateId(),
      foodId: selectedFood.id,
      foodName: selectedFood.nameAr,
      foodNameEn: selectedFood.nameEn,
      mealType: selectedMealType,
      date: getTodayDate(),
      servingSize,
      quantity,
      ...nutrition,
      timestamp: Date.now()
    };

    dispatch({ type: 'ADD_MEAL_ENTRY', payload: entry });
    onFoodAdded();
  };

  const calculateNutrition = (food: FoodItem, size: number, qty: number) => {
    const multiplier = (size * qty) / 100;
    return {
      calories: Math.round(food.calories * multiplier),
      protein: Math.round(food.protein * multiplier * 10) / 10,
      carbs: Math.round(food.carbs * multiplier * 10) / 10,
      fat: Math.round(food.fat * multiplier * 10) / 10,
      fiber: Math.round(food.fiber * multiplier * 10) / 10
    };
  };

  const handleAddCustomFood = () => {
    const newCustomFood: FoodItem = {
      id: `custom_${generateId()}`,
      nameAr: customFood.nameAr,
      nameEn: customFood.nameEn,
      category: 'prepared',
      calories: customFood.calories,
      protein: customFood.protein,
      carbs: customFood.carbs,
      fat: customFood.fat,
      fiber: customFood.fiber,
      servingSize: customFood.servingSize,
      servingNameAr: customFood.servingNameAr
    };

    dispatch({ type: 'ADD_CUSTOM_FOOD', payload: { ...newCustomFood, isCustom: true, userId: '', createdAt: Date.now() } });
    
    // Select the new food
    handleFoodSelect(newCustomFood);
    setShowAddCustom(false);
    
    // Reset form
    setCustomFood({
      nameAr: '',
      nameEn: '',
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      fiber: 0,
      servingSize: 100,
      servingNameAr: '100 جرام'
    });
  };

  // Food details modal
  if (selectedFood) {
    const nutrition = calculateNutrition(selectedFood, servingSize, quantity);
    
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setSelectedFood(null)}
            className="text-gray-500 hover:text-gray-700"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h2 className="text-lg font-bold text-gray-800">{selectedFood.nameAr}</h2>
          <div className="w-6" />
        </div>

        {/* Nutrition Info */}
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <h3 className="font-bold text-gray-800 mb-3">معلومات تغذوية لكل 100 جرام</h3>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="bg-emerald-50 rounded-xl p-3">
              <p className="text-2xl font-bold text-emerald-600">{selectedFood.calories}</p>
              <p className="text-xs text-gray-500">سعرة حرارية</p>
            </div>
            <div className="bg-rose-50 rounded-xl p-3">
              <p className="text-2xl font-bold text-rose-600">{selectedFood.protein}g</p>
              <p className="text-xs text-gray-500">بروتين</p>
            </div>
            <div className="bg-amber-50 rounded-xl p-3">
              <p className="text-2xl font-bold text-amber-600">{selectedFood.carbs}g</p>
              <p className="text-xs text-gray-500">كربوهيدرات</p>
            </div>
            <div className="bg-blue-50 rounded-xl p-3">
              <p className="text-2xl font-bold text-blue-600">{selectedFood.fat}g</p>
              <p className="text-xs text-gray-500">دهون</p>
            </div>
            <div className="bg-emerald-50 rounded-xl p-3">
              <p className="text-2xl font-bold text-emerald-600">{selectedFood.fiber}g</p>
              <p className="text-xs text-gray-500">ألياف</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3">
              <p className="text-2xl font-bold text-gray-600">{selectedFood.servingSize}g</p>
              <p className="text-xs text-gray-500">{selectedFood.servingNameAr}</p>
            </div>
          </div>
        </div>

        {/* Amount Selection */}
        <div className="bg-white rounded-2xl p-4 shadow-sm space-y-4">
          <h3 className="font-bold text-gray-800">اختر الكمية</h3>
          
          <div>
            <label className="text-sm text-gray-600 mb-2 block">الحجم (جرام)</label>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setServingSize(Math.max(10, servingSize - 10))}
                className="bg-gray-100 hover:bg-gray-200 rounded-full w-10 h-10 flex items-center justify-center text-xl font-bold transition-all"
              >
                -
              </button>
              <input
                type="number"
                value={servingSize}
                onChange={(e) => setServingSize(Math.max(1, parseInt(e.target.value) || 0))}
                className="flex-1 text-center text-2xl font-bold text-gray-800 bg-gray-50 rounded-xl py-3"
              />
              <button
                onClick={() => setServingSize(servingSize + 10)}
                className="bg-gray-100 hover:bg-gray-200 rounded-full w-10 h-10 flex items-center justify-center text-xl font-bold transition-all"
              >
                +
              </button>
            </div>
          </div>

          <div>
            <label className="text-sm text-gray-600 mb-2 block">عدد الحبات</label>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setQuantity(Math.max(0.5, quantity - 0.5))}
                className="bg-gray-100 hover:bg-gray-200 rounded-full w-10 h-10 flex items-center justify-center text-xl font-bold transition-all"
              >
                -
              </button>
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(0.1, parseFloat(e.target.value) || 0))}
                step="0.5"
                className="flex-1 text-center text-2xl font-bold text-gray-800 bg-gray-50 rounded-xl py-3"
              />
              <button
                onClick={() => setQuantity(quantity + 0.5)}
                className="bg-gray-100 hover:bg-gray-200 rounded-full w-10 h-10 flex items-center justify-center text-xl font-bold transition-all"
              >
                +
              </button>
            </div>
          </div>

          {/* Nutrition Preview */}
          <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl p-4">
            <h4 className="text-sm font-medium text-gray-600 mb-2">القيمة الغذائية للكمية المحددة</h4>
            <div className="grid grid-cols-2 gap-2">
              <div className="flex justify-between">
                <span className="text-gray-600">السعرات:</span>
                <span className="font-bold text-emerald-600">{nutrition.calories} سعرة</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">البروتين:</span>
                <span className="font-bold text-rose-600">{nutrition.protein}g</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">الكربوهيدرات:</span>
                <span className="font-bold text-amber-600">{nutrition.carbs}g</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">الدهون:</span>
                <span className="font-bold text-blue-600">{nutrition.fat}g</span>
              </div>
            </div>
          </div>
        </div>

        <button
          onClick={handleAddFood}
          className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold py-4 rounded-2xl hover:from-emerald-600 hover:to-teal-600 transition-all shadow-lg"
        >
          إضافة إلى الوجبة
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="text-gray-500 hover:text-gray-700"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-lg font-bold text-gray-800">إضافة طعام</h1>
        <button
          onClick={() => setShowAddCustom(true)}
          className="bg-emerald-100 text-emerald-600 hover:bg-emerald-200 rounded-full px-3 py-1 text-sm font-medium transition-all"
        >
          + مخصص
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <input
          type="text"
          placeholder="ابحث عن طعام..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full bg-white rounded-2xl px-4 py-3 pr-12 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 text-right"
        />
        <svg
          className="w-5 h-5 text-gray-400 absolute right-4 top-1/2 transform -translate-y-1/2"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </div>

      {/* Categories */}
      <div className="flex overflow-x-auto gap-2 pb-2 scrollbar-hide">
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`flex items-center gap-1 px-3 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
              selectedCategory === cat.id
                ? 'bg-emerald-500 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-100'
            }`}
          >
            <span>{cat.icon}</span>
            <span>{cat.name}</span>
          </button>
        ))}
      </div>

      {/* Food List */}
      <div className="space-y-2">
        {filteredFoods.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <p className="text-4xl mb-2">🔍</p>
            <p>لا توجد نتائج</p>
          </div>
        ) : (
          filteredFoods.map(food => (
            <button
              key={food.id}
              onClick={() => handleFoodSelect(food)}
              className="w-full bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-all text-right"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-800">{food.nameAr}</p>
                  <p className="text-sm text-gray-400">{food.nameEn}</p>
                </div>
                <div className="text-left">
                  <p className="font-bold text-emerald-600">{food.calories} سعرة</p>
                  <p className="text-xs text-gray-400">{food.servingSize}g • {food.servingNameAr}</p>
                </div>
              </div>
            </button>
          ))
        )}
      </div>

      {/* Add Custom Food Modal */}
      {showAddCustom && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-800">إضافة طعام مخصص</h2>
                <button
                  onClick={() => setShowAddCustom(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">الاسم بالعربي</label>
                  <input
                    type="text"
                    value={customFood.nameAr}
                    onChange={(e) => setCustomFood({ ...customFood, nameAr: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-right"
                    placeholder="مثال: شاورما دجاج"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">الاسم بالإنجليزي (اختياري)</label>
                  <input
                    type="text"
                    value={customFood.nameEn}
                    onChange={(e) => setCustomFood({ ...customFood, nameEn: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-right"
                    placeholder="e.g., Chicken Shawarma"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">السعرات (لكل 100g)</label>
                    <input
                      type="number"
                      value={customFood.calories}
                      onChange={(e) => setCustomFood({ ...customFood, calories: parseInt(e.target.value) || 0 })}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">البروتين (جرام)</label>
                    <input
                      type="number"
                      value={customFood.protein}
                      onChange={(e) => setCustomFood({ ...customFood, protein: parseFloat(e.target.value) || 0 })}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">الكربوهيدرات (جرام)</label>
                    <input
                      type="number"
                      value={customFood.carbs}
                      onChange={(e) => setCustomFood({ ...customFood, carbs: parseFloat(e.target.value) || 0 })}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">الدهون (جرام)</label>
                    <input
                      type="number"
                      value={customFood.fat}
                      onChange={(e) => setCustomFood({ ...customFood, fat: parseFloat(e.target.value) || 0 })}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">حجم الحصة (جرام)</label>
                  <input
                    type="number"
                    value={customFood.servingSize}
                    onChange={(e) => setCustomFood({ ...customFood, servingSize: parseInt(e.target.value) || 100 })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <button
                  onClick={handleAddCustomFood}
                  disabled={!customFood.nameAr}
                  className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold py-4 rounded-2xl hover:from-emerald-600 hover:to-teal-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  إضافة الطعام
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
