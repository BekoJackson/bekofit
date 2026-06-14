import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { getDateRange, formatDateShort } from '../types';

export const StatsPage: React.FC = () => {
  const { getDailyTotals, state } = useApp();
  
  const last7Days = useMemo(() => getDateRange(7), []);
  
  // Calculate weekly averages
  const weeklyStats = useMemo(() => {
    const totals = last7Days.reduce(
      (acc, date) => {
        const dayTotals = getDailyTotals(date);
        return {
          calories: acc.calories + dayTotals.calories,
          protein: acc.protein + dayTotals.protein,
          carbs: acc.carbs + dayTotals.carbs,
          fat: acc.fat + dayTotals.fat,
          days: acc.days + (dayTotals.calories > 0 ? 1 : 0)
        };
      },
      { calories: 0, protein: 0, carbs: 0, fat: 0, days: 0 }
    );
    
    const daysTracked = totals.days || 1;
    return {
      avgCalories: Math.round(totals.calories / daysTracked),
      avgProtein: Math.round(totals.protein / daysTracked),
      avgCarbs: Math.round(totals.carbs / daysTracked),
      avgFat: Math.round(totals.fat / daysTracked),
      totalCalories: totals.calories,
      daysTracked: totals.days
    };
  }, [last7Days, getDailyTotals]);
  
  // Daily data for the last 7 days
  const dailyData = useMemo(() => {
    return last7Days.map(date => ({
      date,
      ...getDailyTotals(date)
    }));
  }, [last7Days, getDailyTotals]);
  
  // Find max calorie day
  const maxCalorieDay = useMemo(() => {
    return dailyData.reduce((max, day) => 
      day.calories > max.calories ? day : max
    , dailyData[0]);
  }, [dailyData]);
  
  // Find min calorie day
  const minCalorieDay = useMemo(() => {
    const daysWithFood = dailyData.filter(d => d.calories > 0);
    return daysWithFood.length > 0 
      ? daysWithFood.reduce((min, day) => 
          day.calories < min.calories ? day : min
        , daysWithFood[0])
      : dailyData[0];
  }, [dailyData]);
  
  const { profile } = state;
  
  // Calculate macro distribution
  const totalMacros = weeklyStats.avgProtein * 4 + weeklyStats.avgCarbs * 4 + weeklyStats.avgFat * 9;
  const proteinPercent = totalMacros > 0 ? Math.round((weeklyStats.avgProtein * 4 / totalMacros) * 100) : 0;
  const carbsPercent = totalMacros > 0 ? Math.round((weeklyStats.avgCarbs * 4 / totalMacros) * 100) : 0;
  const fatPercent = totalMacros > 0 ? Math.round((weeklyStats.avgFat * 9 / totalMacros) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-2xl font-bold text-gray-800">📊 الإحصائيات</h1>
        <p className="text-gray-500 text-sm mt-1">آخر 7 أيام</p>
      </div>

      {/* Weekly Summary Card */}
      <div className="bg-gradient-to-br from-violet-500 to-purple-600 rounded-3xl p-6 text-white shadow-lg">
        <h2 className="text-lg font-bold mb-4">ملخص أسبوعي</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white/20 rounded-xl p-4">
            <p className="text-3xl font-bold">{weeklyStats.avgCalories}</p>
            <p className="text-purple-200 text-sm">متوسط السعرات/يوم</p>
          </div>
          <div className="bg-white/20 rounded-xl p-4">
            <p className="text-3xl font-bold">{weeklyStats.daysTracked}</p>
            <p className="text-purple-200 text-sm">أيام مسجلة</p>
          </div>
          <div className="bg-white/20 rounded-xl p-4">
            <p className="text-3xl font-bold">{weeklyStats.totalCalories.toLocaleString()}</p>
            <p className="text-purple-200 text-sm">إجمالي السعرات</p>
          </div>
          <div className="bg-white/20 rounded-xl p-4">
            <p className="text-3xl font-bold">{Math.round((weeklyStats.avgCalories / profile.calorieGoal) * 100)}%</p>
            <p className="text-purple-200 text-sm">نسبة التزام</p>
          </div>
        </div>
      </div>

      {/* Daily Chart */}
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <h3 className="font-bold text-gray-800 mb-4">السعرات اليومية</h3>
        <div className="flex items-end justify-between h-40 gap-2">
          {dailyData.map((day) => {
            const height = day.calories > 0 
              ? Math.min((day.calories / profile.calorieGoal) * 100, 100)
              : 0;
            const isOver = day.calories > profile.calorieGoal;
            const isToday = day.date === new Date().toISOString().split('T')[0];
            
            return (
              <div key={day.date} className="flex-1 flex flex-col items-center gap-1">
                <span className="text-xs text-gray-500 font-medium">
                  {day.calories > 0 ? day.calories : '-'}
                </span>
                <div 
                  className={`w-full rounded-t-lg transition-all duration-500 ${
                    isToday 
                      ? 'bg-gradient-to-t from-emerald-500 to-teal-400'
                      : isOver 
                        ? 'bg-gradient-to-t from-orange-400 to-yellow-400'
                        : day.calories > 0 
                          ? 'bg-gradient-to-t from-emerald-400 to-emerald-300'
                          : 'bg-gray-100'
                  }`}
                  style={{ height: `${Math.max(height, 4)}%` }}
                />
                <span className={`text-xs ${isToday ? 'font-bold text-emerald-600' : 'text-gray-400'}`}>
                  {formatDateShort(day.date)}
                </span>
              </div>
            );
          })}
        </div>
        
        {/* Legend */}
        <div className="flex justify-center gap-4 mt-4 text-xs">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-emerald-500" />
            <span className="text-gray-500">اليوم</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-orange-400" />
            <span className="text-gray-500">فوق الهدف</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-emerald-300" />
            <span className="text-gray-500">تحت الهدف</span>
          </div>
        </div>
      </div>

      {/* Macro Distribution */}
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <h3 className="font-bold text-gray-800 mb-4">توزيع الماكروز (متوسط أسبوعي)</h3>
        
        {/* Pie chart visualization using bars */}
        <div className="relative h-6 flex rounded-full overflow-hidden mb-4">
          <div 
            className="bg-gradient-to-r from-rose-400 to-rose-500 transition-all duration-500"
            style={{ width: `${proteinPercent}%` }}
          />
          <div 
            className="bg-gradient-to-r from-amber-400 to-amber-500 transition-all duration-500"
            style={{ width: `${carbsPercent}%` }}
          />
          <div 
            className="bg-gradient-to-r from-blue-400 to-blue-500 transition-all duration-500"
            style={{ width: `${fatPercent}%` }}
          />
        </div>
        
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-1">
              <div className="w-3 h-3 rounded-full bg-rose-500" />
              <span className="text-sm text-gray-600">بروتين</span>
            </div>
            <p className="text-2xl font-bold text-gray-800">{weeklyStats.avgProtein}g</p>
            <p className="text-xs text-gray-400">{proteinPercent}%</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-1">
              <div className="w-3 h-3 rounded-full bg-amber-500" />
              <span className="text-sm text-gray-600">كربوهيدرات</span>
            </div>
            <p className="text-2xl font-bold text-gray-800">{weeklyStats.avgCarbs}g</p>
            <p className="text-xs text-gray-400">{carbsPercent}%</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-1">
              <div className="w-3 h-3 rounded-full bg-blue-500" />
              <span className="text-sm text-gray-600">دهون</span>
            </div>
            <p className="text-2xl font-bold text-gray-800">{weeklyStats.avgFat}g</p>
            <p className="text-xs text-gray-400">{fatPercent}%</p>
          </div>
        </div>
      </div>

      {/* Records */}
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <h3 className="font-bold text-gray-800 mb-4">🏆 الأرقام القياسية</h3>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between bg-orange-50 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🔥</span>
              <div>
                <p className="font-medium text-gray-800">أعلى سعرات</p>
                <p className="text-sm text-gray-500">{formatDateShort(maxCalorieDay.date)}</p>
              </div>
            </div>
            <span className="text-xl font-bold text-orange-600">{maxCalorieDay.calories} سعرة</span>
          </div>
          
          <div className="flex items-center justify-between bg-green-50 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <span className="text-2xl">✨</span>
              <div>
                <p className="font-medium text-gray-800">أقل سعرات</p>
                <p className="text-sm text-gray-500">{formatDateShort(minCalorieDay.date)}</p>
              </div>
            </div>
            <span className="text-xl font-bold text-green-600">{minCalorieDay.calories} سعرة</span>
          </div>
        </div>
      </div>

      {/* Tips */}
      <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl p-4 border border-emerald-100">
        <h3 className="font-bold text-gray-800 mb-3">💡 نصائح</h3>
        <ul className="space-y-2 text-sm text-gray-600">
          <li className="flex items-start gap-2">
            <span>•</span>
            <span>حاول تسجيل جميع وجباتك يومياً للحصول على نتائج دقيقة</span>
          </li>
          <li className="flex items-start gap-2">
            <span>•</span>
            <span>شرب الماء بانتظام يساعد في تحقيق أهدافك</span>
          </li>
          <li className="flex items-start gap-2">
            <span>•</span>
            <span>البروتين يساعد في الحفاظ على العضلات أثناء إنقاص الوزن</span>
          </li>
          <li className="flex items-start gap-2">
            <span>•</span>
            <span>الألياف مهمة للصحة الهضمية والشعور بالشبع</span>
          </li>
        </ul>
      </div>
    </div>
  );
};
