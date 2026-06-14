import React from 'react';

interface MacroBarProps {
  label: string;
  icon: string;
  value: number;
  goal: number;
  color: string;
  bgColor: string;
  unit?: string;
}

export const MacroBar: React.FC<MacroBarProps> = ({
  label,
  icon,
  value,
  goal,
  color,
  bgColor,
  unit = 'g'
}) => {
  const percentage = goal > 0 ? Math.min((value / goal) * 100, 100) : 0;
  const remaining = Math.max(goal - value, 0);

  return (
    <div className="bg-white rounded-xl p-4 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-lg">{icon}</span>
          <span className="font-medium text-gray-700">{label}</span>
        </div>
        <div className="text-sm">
          <span className="font-bold text-gray-800">{Math.round(value)}</span>
          <span className="text-gray-400"> / {goal}{unit}</span>
        </div>
      </div>
      
      {/* Progress bar */}
      <div className={`h-3 rounded-full ${bgColor} overflow-hidden`}>
        <div
          className={`h-full rounded-full ${color} transition-all duration-500 ease-out`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      
      <div className="flex justify-between mt-2 text-xs text-gray-500">
        <span>{Math.round(percentage)}% مكتمل</span>
        <span>متبقي: {remaining}{unit}</span>
      </div>
    </div>
  );
};
