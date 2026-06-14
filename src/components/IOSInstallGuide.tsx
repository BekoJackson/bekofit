import React, { useState, useEffect } from 'react';

export const IOSInstallGuide: React.FC = () => {
  const [showGuide, setShowGuide] = useState(false);
  const [step, setStep] = useState(1);

  useEffect(() => {
    // Check if running on iOS and not in standalone mode
    const nav = navigator as any;
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
    const isStandalone = nav.standalone || 
                         window.matchMedia('(display-mode: standalone)').matches;

    if (isIOS && !isStandalone) {
      // Check if user has dismissed before (wait 3 days before showing again)
      const dismissed = localStorage.getItem('ios_guide_dismissed');
      if (dismissed) {
        const daysPassed = (Date.now() - parseInt(dismissed)) / (1000 * 60 * 60 * 24);
        if (daysPassed < 3) {
          return; // Don't show yet
        }
      }

      // Listen for custom event from HTML
      const handler = () => setShowGuide(true);
      window.addEventListener('iosInstallAvailable', handler);
      
      // Also show after 3 seconds as fallback
      const timeout = setTimeout(() => {
        if (!dismissed) {
          setShowGuide(true);
        }
      }, 5000);

      return () => {
        window.removeEventListener('iosInstallAvailable', handler);
        clearTimeout(timeout);
      };
    }
  }, []);

  const handleDismiss = () => {
    setShowGuide(false);
    localStorage.setItem('ios_guide_dismissed', Date.now().toString());
  };

  const handleLater = () => {
    setShowGuide(false);
    // Will show again after app reload
  };

  const nextStep = () => setStep(s => Math.min(s + 1, 3));
  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  if (!showGuide) return null;

  return (
    <div className="fixed inset-0 bg-black/70 z-[100] flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl" dir="rtl">
        {/* Header */}
        <div className="bg-gradient-to-l from-emerald-600 to-teal-500 p-4 text-center">
          <div className="text-4xl mb-2">📲</div>
          <h2 className="text-white font-bold text-lg">ثبّت FitTrack على جهازك</h2>
          <p className="text-emerald-100 text-sm mt-1">
            لتجربة أفضل واستخدام بدون إنترنت
          </p>
        </div>

        {/* Steps */}
        <div className="p-6">
          {/* Step Indicators */}
          <div className="flex justify-center gap-2 mb-6">
            {[1, 2, 3].map(s => (
              <div 
                key={s}
                className={`w-2.5 h-2.5 rounded-full transition-all ${
                  s === step ? 'bg-emerald-500 w-6' : 
                  s < step ? 'bg-emerald-300' : 'bg-gray-300'
                }`}
              />
            ))}
          </div>

          {/* Step Content */}
          {step === 1 && (
            <div className="text-center space-y-4">
              <div className="text-5xl">🌐</div>
              <h3 className="font-bold text-gray-800 text-lg">الخطوة الأولى</h3>
              <div className="bg-gray-50 rounded-2xl p-4 space-y-3 text-right">
                <div className="flex items-center gap-3">
                  <span className="bg-emerald-100 text-emerald-600 rounded-full w-7 h-7 flex items-center justify-center font-bold text-sm shrink-0">1</span>
                  <span className="text-gray-700 text-sm">افتح التطبيق في متصفح <strong>Safari</strong></span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="bg-emerald-100 text-emerald-600 rounded-full w-7 h-7 flex items-center justify-center font-bold text-sm shrink-0">2</span>
                  <span className="text-gray-700 text-sm">تأكد أنك تستخدم Safari (ليس Chrome أو أي متصفح آخر)</span>
                </div>
              </div>
              <p className="text-xs text-gray-400">Safari هو المتصفح الافتراضي في آيفون</p>
            </div>
          )}

          {step === 2 && (
            <div className="text-center space-y-4">
              <div className="text-5xl">📤</div>
              <h3 className="font-bold text-gray-800 text-lg">الخطوة الثانية</h3>
              <div className="bg-gray-50 rounded-2xl p-4 space-y-3 text-right">
                <div className="flex items-center gap-3">
                  <span className="bg-emerald-100 text-emerald-600 rounded-full w-7 h-7 flex items-center justify-center font-bold text-sm shrink-0">1</span>
                  <span className="text-gray-700 text-sm">اضغط على أيقونة <strong>المشاركة</strong> 📤 في أسفل الشاشة</span>
                </div>
              </div>
              <div className="relative">
                <div className="inline-block bg-gray-100 rounded-2xl p-4">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-2xl">🔲</span>
                    <span className="text-gray-600">← مربع مع سهم لأعلى</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="text-center space-y-4">
              <div className="text-5xl">🏠</div>
              <h3 className="font-bold text-gray-800 text-lg">الخطوة الثالثة</h3>
              <div className="bg-gray-50 rounded-2xl p-4 space-y-3 text-right">
                <div className="flex items-center gap-3">
                  <span className="bg-emerald-100 text-emerald-600 rounded-full w-7 h-7 flex items-center justify-center font-bold text-sm shrink-0">1</span>
                  <span className="text-gray-700 text-sm">ابحث عن خيار <strong>"Add to Home Screen"</strong> (إلى الشاشة الرئيسية)</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="bg-emerald-100 text-emerald-600 rounded-full w-7 h-7 flex items-center justify-center font-bold text-sm shrink-0">2</span>
                  <span className="text-gray-700 text-sm">اضغط على <strong>"Add"</strong> (إضافة) في الزاوية العليا</span>
                </div>
              </div>
              <div className="bg-emerald-50 text-emerald-700 rounded-xl p-3 text-sm">
                ✅ الآن ستجد أيقونة FitTrack على شاشتك الرئيسية!
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-6 gap-3">
            {step > 1 ? (
              <button
                onClick={prevStep}
                className="flex-1 bg-gray-100 text-gray-700 font-medium py-3 rounded-xl hover:bg-gray-200 transition-all"
              >
                السابق
              </button>
            ) : (
              <button
                onClick={handleLater}
                className="flex-1 text-gray-500 py-3 text-sm hover:text-gray-700 transition-all"
              >
                لاحقاً
              </button>
            )}

            {step < 3 ? (
              <button
                onClick={nextStep}
                className="flex-1 bg-gradient-to-l from-emerald-500 to-teal-500 text-white font-bold py-3 rounded-xl hover:from-emerald-600 hover:to-teal-600 transition-all shadow-lg"
              >
                التالي
              </button>
            ) : (
              <button
                onClick={handleDismiss}
                className="flex-1 bg-gradient-to-l from-emerald-500 to-teal-500 text-white font-bold py-3 rounded-xl hover:from-emerald-600 hover:to-teal-600 transition-all shadow-lg"
              >
                تم ✓
              </button>
            )}
          </div>

          {/* Skip */}
          <button
            onClick={handleDismiss}
            className="w-full text-center text-gray-400 text-xs mt-3 hover:text-gray-500 transition-all"
          >
            لا أريد التثبيت الآن
          </button>
        </div>
      </div>
    </div>
  );
};
