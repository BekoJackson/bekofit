import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  UserProfile, 
  ActivityLevel, 
  WeightGoal,
  getActivityLevelNameAr,
  getWeightGoalNameAr,
  calculateTDEE,
  calculateMacroGoals
} from '../types';

export const ProfilePage: React.FC = () => {
  const { state, dispatch } = useApp();
  const [isEditing, setIsEditing] = useState(false);
  const [editProfile, setEditProfile] = useState<UserProfile>(state.profile);
  
  const { profile } = state;
  const tdee = calculateTDEE(profile);

  const handleSave = () => {
    const tdee = calculateTDEE(editProfile);
    const macros = calculateMacroGoals(tdee, editProfile.goal);
    
    dispatch({
      type: 'UPDATE_PROFILE',
      payload: {
        ...editProfile,
        calorieGoal: Math.round(tdee),
        proteinGoal: macros.protein,
        carbsGoal: macros.carbs,
        fatGoal: macros.fat
      }
    });
    setIsEditing(false);
  };

  const activityLevels: ActivityLevel[] = ['sedentary', 'light', 'moderate', 'active', 'very_active'];
  const weightGoals: WeightGoal[] = ['lose', 'maintain', 'gain'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-800">👤 الملف الشخصي</h1>
        <p className="text-gray-500 text-sm mt-1">بياناتك والتغذوية المستهدفة</p>
      </div>

      {/* Profile Card */}
      <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl p-6 text-white shadow-lg">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">{profile.name}</h2>
          <button
            onClick={() => setIsEditing(true)}
            className="bg-white/20 hover:bg-white/30 rounded-full p-2 transition-all"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
        </div>
        
        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="bg-white/20 rounded-xl p-3">
            <p className="text-2xl font-bold">{profile.weight}</p>
            <p className="text-indigo-200 text-xs">كجم</p>
          </div>
          <div className="bg-white/20 rounded-xl p-3">
            <p className="text-2xl font-bold">{profile.height}</p>
            <p className="text-indigo-200 text-xs">سم</p>
          </div>
          <div className="bg-white/20 rounded-xl p-3">
            <p className="text-2xl font-bold">{profile.age}</p>
            <p className="text-indigo-200 text-xs">سنة</p>
          </div>
        </div>
      </div>

      {/* Calorie Goal */}
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <h3 className="font-bold text-gray-800 mb-4">🎯 هدف التغذية اليومي</h3>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl p-4 text-white text-center">
            <p className="text-3xl font-bold">{profile.calorieGoal}</p>
            <p className="text-emerald-100 text-sm">سعرة حرارية</p>
          </div>
          <div className="bg-gray-50 rounded-xl p-4 space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-500 text-sm">TDEE</span>
              <span className="font-medium text-gray-800">{Math.round(tdee)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500 text-sm">الهدف</span>
              <span className="font-medium text-gray-800">{profile.targetWeight} كجم</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 mt-4">
          <div className="bg-rose-50 rounded-xl p-3 text-center">
            <p className="text-xl font-bold text-rose-600">{profile.proteinGoal}g</p>
            <p className="text-xs text-gray-500">بروتين</p>
          </div>
          <div className="bg-amber-50 rounded-xl p-3 text-center">
            <p className="text-xl font-bold text-amber-600">{profile.carbsGoal}g</p>
            <p className="text-xs text-gray-500">كربوهيدرات</p>
          </div>
          <div className="bg-blue-50 rounded-xl p-3 text-center">
            <p className="text-xl font-bold text-blue-600">{profile.fatGoal}g</p>
            <p className="text-xs text-gray-500">دهون</p>
          </div>
        </div>
      </div>

      {/* Activity & Goal */}
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <h3 className="font-bold text-gray-800 mb-4">📊 النشاط والهدف</h3>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between bg-gray-50 rounded-xl p-3">
            <span className="text-gray-600">مستوى النشاط</span>
            <span className="font-medium text-gray-800">{getActivityLevelNameAr(profile.activityLevel)}</span>
          </div>
          <div className="flex items-center justify-between bg-gray-50 rounded-xl p-3">
            <span className="text-gray-600">الهدف</span>
            <span className="font-medium text-gray-800">{getWeightGoalNameAr(profile.goal)}</span>
          </div>
        </div>
      </div>

      {/* Data Management */}
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <h3 className="font-bold text-gray-800 mb-4">⚙️ إدارة البيانات</h3>
        
        <div className="space-y-3">
          <button
            onClick={() => {
              if (confirm('هل تريد مسح جميع البيانات؟')) {
                localStorage.removeItem('fittrack_data');
                window.location.reload();
              }
            }}
            className="w-full bg-red-50 text-red-600 hover:bg-red-100 rounded-xl p-3 text-center font-medium transition-all"
          >
            مسح جميع البيانات
          </button>
        </div>
      </div>

      {/* Edit Modal */}
      {isEditing && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-800">تعديل الملف الشخصي</h2>
                <button
                  onClick={() => setIsEditing(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">الاسم</label>
                  <input
                    type="text"
                    value={editProfile.name}
                    onChange={(e) => setEditProfile({ ...editProfile, name: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-right"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">العمر</label>
                  <input
                    type="number"
                    value={editProfile.age}
                    onChange={(e) => setEditProfile({ ...editProfile, age: parseInt(e.target.value) || 0 })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">الجنس</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setEditProfile({ ...editProfile, gender: 'male' })}
                      className={`p-3 rounded-xl border-2 transition-all ${
                        editProfile.gender === 'male'
                          ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      👨 ذكر
                    </button>
                    <button
                      onClick={() => setEditProfile({ ...editProfile, gender: 'female' })}
                      className={`p-3 rounded-xl border-2 transition-all ${
                        editProfile.gender === 'female'
                          ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      👩 أنثى
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">الوزن (كجم)</label>
                    <input
                      type="number"
                      value={editProfile.weight}
                      onChange={(e) => setEditProfile({ ...editProfile, weight: parseFloat(e.target.value) || 0 })}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">الطول (سم)</label>
                    <input
                      type="number"
                      value={editProfile.height}
                      onChange={(e) => setEditProfile({ ...editProfile, height: parseFloat(e.target.value) || 0 })}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">وزن الهدف (كجم)</label>
                  <input
                    type="number"
                    value={editProfile.targetWeight}
                    onChange={(e) => setEditProfile({ ...editProfile, targetWeight: parseFloat(e.target.value) || 0 })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">مستوى النشاط</label>
                  <div className="space-y-2">
                    {activityLevels.map(level => (
                      <button
                        key={level}
                        onClick={() => setEditProfile({ ...editProfile, activityLevel: level })}
                        className={`w-full p-3 rounded-xl border-2 text-right transition-all ${
                          editProfile.activityLevel === level
                            ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        {getActivityLevelNameAr(level)}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">الهدف</label>
                  <div className="grid grid-cols-3 gap-3">
                    {weightGoals.map(goal => (
                      <button
                        key={goal}
                        onClick={() => setEditProfile({ ...editProfile, goal })}
                        className={`p-3 rounded-xl border-2 transition-all ${
                          editProfile.goal === goal
                            ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        {getWeightGoalNameAr(goal)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <div className="bg-indigo-50 rounded-xl p-4 mb-4">
                    <p className="text-sm text-indigo-700 text-center">
                      الهدف اليومي المحسوب: <span className="font-bold">{Math.round(calculateTDEE(editProfile))} سعرة</span>
                    </p>
                  </div>
                  
                  <button
                    onClick={handleSave}
                    className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-bold py-4 rounded-2xl hover:from-indigo-600 hover:to-purple-600 transition-all"
                  >
                    حفظ التغييرات
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
