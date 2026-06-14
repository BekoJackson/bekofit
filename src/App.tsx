import React, { useState, useEffect } from 'react';
import { AppProvider } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { HomePage } from './components/HomePage';
import { FoodSearchPage } from './components/FoodSearchPage';
import { StatsPage } from './components/StatsPage';
import { ProfilePage } from './components/ProfilePage';
import { IOSInstallGuide } from './components/IOSInstallGuide';
import { MealType } from './types';

const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState('home');
  const [showFoodSearch, setShowFoodSearch] = useState(false);
  const [selectedMealType, setSelectedMealType] = useState<MealType>('lunch');
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Fix for iOS 14.6 viewport height (100vh issue)
    const fixViewportHeight = () => {
      const vh = window.innerHeight * 0.01;
      document.documentElement.style.setProperty('--vh', `${vh}px`);
    };
    
    fixViewportHeight();
    window.addEventListener('resize', fixViewportHeight);
    
    // Mark app as ready after a small delay for iOS 14.6
    const readyTimer = setTimeout(() => setIsReady(true), 100);
    
    // Show iOS install guide if needed
    const iosTimer = setTimeout(() => {
      const nav = navigator as any;
      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
      const isStandalone = nav.standalone || 
                           window.matchMedia('(display-mode: standalone)').matches;
      
      if (isIOS && !isStandalone) {
        const dismissed = localStorage.getItem('ios_guide_dismissed');
        if (!dismissed || (Date.now() - parseInt(dismissed)) > (3 * 24 * 60 * 60 * 1000)) {
          setShowIOSGuide(true);
        }
      }
    }, 4000);

    // Prevent pinch zoom
    const preventZoom = (e: TouchEvent) => {
      if (e.touches.length > 1) e.preventDefault();
    };
    document.addEventListener('touchmove', preventZoom, { passive: false });

    return () => {
      window.removeEventListener('resize', fixViewportHeight);
      clearTimeout(readyTimer);
      clearTimeout(iosTimer);
      document.removeEventListener('touchmove', preventZoom);
    };
  }, []);

  const handleAddFood = (mealType: MealType) => {
    setSelectedMealType(mealType);
    setShowFoodSearch(true);
  };

  const handleFoodAdded = () => {
    setShowFoodSearch(false);
    setActiveTab('home');
  };

  const handleBackFromFoodSearch = () => {
    setShowFoodSearch(false);
  };

  // Loading state for iOS 14.6
  if (!isReady) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
        <div className="text-center text-white">
          <div className="text-6xl mb-4 animate-bounce">🏋️</div>
          <h1 className="text-2xl font-bold">FitTrack</h1>
          <div className="mt-4 flex justify-center gap-1">
            <div className="w-3 h-3 bg-white rounded-full animate-pulse" style={{ animationDelay: '0s' }} />
            <div className="w-3 h-3 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
            <div className="w-3 h-3 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.4s' }} />
          </div>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    if (showFoodSearch) {
      return (
        <FoodSearchPage
          selectedMealType={selectedMealType}
          onFoodAdded={handleFoodAdded}
          onBack={handleBackFromFoodSearch}
        />
      );
    }

    switch (activeTab) {
      case 'home':
        return <HomePage onAddFood={handleAddFood} />;
      case 'search':
        return (
          <FoodSearchPage
            selectedMealType="snacks"
            onFoodAdded={handleFoodAdded}
            onBack={handleBackFromFoodSearch}
          />
        );
      case 'stats':
        return <StatsPage />;
      case 'profile':
        return <ProfilePage />;
      default:
        return <HomePage onAddFood={handleAddFood} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 pb-safe select-none ios-scroll-fix">
      <div className="max-w-lg mx-auto px-4 pt-2 pb-6 ios-content-fix">
        {renderContent()}
      </div>
      <Navbar activeTab={activeTab} onTabChange={setActiveTab} />
      
      {/* iOS Install Guide */}
      {showIOSGuide && (
        <IOSInstallGuide />
      )}
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
