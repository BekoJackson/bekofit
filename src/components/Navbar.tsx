import React from 'react';

interface NavbarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const tabs = [
  { id: 'home', label: 'الرئيسية', icon: '🏠' },
  { id: 'search', label: 'إضافة طعام', icon: '🔍' },
  { id: 'stats', label: 'الإحصائيات', icon: '📊' },
  { id: 'profile', label: 'الملف', icon: '👤' }
];

export const Navbar: React.FC<NavbarProps> = ({ activeTab, onTabChange }) => {
  return (
    <nav 
      className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-lg z-50 touch-feedback"
      style={{ 
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        boxShadow: '0 -1px 20px rgba(0,0,0,0.08)'
      }}
    >
      <div className="max-w-lg mx-auto flex justify-around items-center h-14">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`flex flex-col items-center justify-center w-16 h-full transition-all duration-200 relative ${
              activeTab === tab.id
                ? 'text-emerald-600'
                : 'text-gray-400'
            }`}
            style={{ touchAction: 'manipulation' }}
          >
            {/* Active indicator */}
            {activeTab === tab.id && (
              <span className="absolute -top-0.5 w-8 h-1 bg-emerald-500 rounded-full" />
            )}
            
            <span className="text-xl mb-0.5 leading-none">{tab.icon}</span>
            <span className={`text-[10px] font-medium leading-tight ${
              activeTab === tab.id ? 'font-bold' : ''
            }`}>
              {tab.label}
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
};
