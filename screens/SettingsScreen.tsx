
import React from 'react';
import { useQuizStore } from '../store';
import Button from '../components/Button';

const SettingsScreen: React.FC = () => {
  const { settings, updateSettings, setScreen, user } = useQuizStore();

  const toggleSwitch = (key: 'isDarkMode' | 'randomizeAnswers') => {
    updateSettings({ [key]: !settings[key] });
  };

  return (
    <div className="flex flex-col h-full max-w-2xl mx-auto p-6 space-y-8">
      <header className="flex items-center justify-between">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">הגדרות</h1>
        <button
          onClick={() => setScreen('MENU')}
          className="p-2 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300"
        >
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </header>

      <div className="bg-white dark:bg-slate-800 rounded-3xl overflow-hidden shadow-sm border border-slate-100 dark:border-slate-700">
        <div className="p-6 space-y-6">
          {/* Dark Mode Toggle */}
          <div className="flex items-center justify-between">
            <div className="text-right">
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">מצב לילה</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">החלף לממשק כהה לשיפור הראייה בלילה</p>
            </div>
            <button
              onClick={() => toggleSwitch('isDarkMode')}
              className={`w-14 h-8 flex items-center rounded-full p-1 transition-colors ${settings.isDarkMode ? 'bg-primary' : 'bg-slate-200 dark:bg-slate-700'}`}
            >
              <div className={`bg-white w-6 h-6 rounded-full shadow-md transform transition-transform ${settings.isDarkMode ? '-translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>

          <hr className="border-slate-50 dark:border-slate-750" />


          {/* Randomize Answers Toggle */}
          <div className="flex items-center justify-between">
            <div className="text-right">
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">ערבוב תשובות</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">שנה את סדר התשובות בכל שאלה מחדש</p>
            </div>
            <button
              onClick={() => toggleSwitch('randomizeAnswers')}
              className={`w-14 h-8 flex items-center rounded-full p-1 transition-colors ${settings.randomizeAnswers ? 'bg-primary' : 'bg-slate-200 dark:bg-slate-700'}`}
            >
              <div className={`bg-white w-6 h-6 rounded-full shadow-md transform transition-transform ${settings.randomizeAnswers ? '-translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>

          <hr className="border-slate-50 dark:border-slate-750" />

          {/* Randomize Questions Toggle */}
          <div className="flex items-center justify-between">
            <div className="text-right">
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">ערבוב שאלות</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">שנה את סדר השאלות במבחן</p>
            </div>
            <button
              onClick={() => toggleSwitch('randomizeQuestions' as any)}
              className={`w-14 h-8 flex items-center rounded-full p-1 transition-colors ${settings.randomizeQuestions ? 'bg-primary' : 'bg-slate-200 dark:bg-slate-700'}`}
            >
              <div className={`bg-white w-6 h-6 rounded-full shadow-md transform transition-transform ${settings.randomizeQuestions ? '-translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>

          <hr className="border-slate-50 dark:border-slate-750" />

          {/* Auto Advance Toggle */}
          <div className="flex items-center justify-between">
            <div className="text-right">
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">מעבר אוטומטי</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">עבור אוטומטית לשאלה הבאה לאחר תשובה</p>
            </div>
            <button
              onClick={() => toggleSwitch('autoAdvance' as any)}
              className={`w-14 h-8 flex items-center rounded-full p-1 transition-colors ${settings.autoAdvance ? 'bg-primary' : 'bg-slate-200 dark:bg-slate-700'}`}
            >
              <div className={`bg-white w-6 h-6 rounded-full shadow-md transform transition-transform ${settings.autoAdvance ? '-translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>


          <hr className="border-slate-50 dark:border-slate-750" />

          {/* Sound Toggle (Hidden for Troll User) */}
          {user?.email?.toLowerCase() !== 'XXX@gmail.com' && (
            <>
              <div className="flex items-center justify-between">
                <div className="text-right">
                  <h3 className="text-lg font-bold text-slate-800 dark:text-white">צלילים</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">הפעל חיווי קולי לתשובות (נכון/לא נכון)</p>
                </div>
                <button
                  onClick={() => toggleSwitch('isSoundEnabled' as any)}
                  className={`w-14 h-8 flex items-center rounded-full p-1 transition-colors ${settings.isSoundEnabled ? 'bg-indigo-500' : 'bg-slate-200 dark:bg-slate-700'}`}
                >
                  <div className={`bg-white w-6 h-6 rounded-full shadow-md transform transition-transform ${settings.isSoundEnabled ? '-translate-x-6' : 'translate-x-0'}`} />
                </button>
              </div>

              <hr className="border-slate-50 dark:border-slate-750" />
            </>
          )}

          {/* Test Mode Toggle */}
          <div className="flex items-center justify-between">
            <div className="text-right">
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">מצב מבחן</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">ללא משוב מיידי, כולל אפשרות חזרה לשאלות קודמות</p>
            </div>
            <button
              onClick={() => toggleSwitch('isTestMode' as any)}
              className={`w-14 h-8 flex items-center rounded-full p-1 transition-colors ${settings.isTestMode ? 'bg-indigo-500' : 'bg-slate-200 dark:bg-slate-700'}`}
            >
              <div className={`bg-white w-6 h-6 rounded-full shadow-md transform transition-transform ${settings.isTestMode ? '-translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>

          <hr className="border-slate-50 dark:border-slate-750" />

          {/* Custom Question Pools Toggle */}
          <div className="flex items-center justify-between">
            <div className="text-right">
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">בחר מאגרי שאלות</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">בחר ידנית אילו שאלות יופיעו במבחן</p>
            </div>
            <button
              onClick={() => toggleSwitch('customMode' as any)}
              className={`w-14 h-8 flex items-center rounded-full p-1 transition-colors ${settings.customMode ? 'bg-primary' : 'bg-slate-200 dark:bg-slate-700'}`}
            >
              <div className={`bg-white w-6 h-6 rounded-full shadow-md transform transition-transform ${settings.customMode ? '-translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>

          {/* Collapsible Pool Options */}
          <div className={`overflow-hidden transition-all duration-300 ease-in-out ${settings.customMode ? 'max-h-40 opacity-100 mt-4' : 'max-h-0 opacity-0'}`}>
            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-4 space-y-4 border border-slate-100 dark:border-slate-800">

              {/* Pool: Hachana Questions */}
              <div className="flex items-center justify-between">
                <div className="text-right flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-amber-500" />
                  <span className="font-bold text-slate-700 dark:text-slate-200">שאלות מתוך ההכנה</span>
                </div>
                <button
                  onClick={() => toggleSwitch('filterHachana' as any)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${settings.filterHachana ? 'bg-amber-500' : 'bg-slate-300 dark:bg-slate-600'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${settings.filterHachana ? '-translate-x-6' : '-translate-x-1'}`} />
                </button>
              </div>

              {/* Pool: Bahad Questions */}
              <div className="flex items-center justify-between">
                <div className="text-right flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="font-bold text-slate-700 dark:text-slate-200">שאלות בה"ד 1</span>
                </div>
                <button
                  onClick={() => toggleSwitch('filterBahad' as any)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${settings.filterBahad ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'}`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${settings.filterBahad ? '-translate-x-6' : '-translate-x-1'}`} />
                </button>
              </div>

              {/* Future pools can be added here */}
              <p className="text-xs text-slate-400 text-center pt-2 border-t border-slate-200 dark:border-slate-700">עוד מאגרים יתווספו בעתיד...</p>
            </div>
          </div>

          <hr className="border-slate-50 dark:border-slate-750" />

          {/* Feedback Duration */}
          <div className={`space-y-3 transition-opacity duration-300 ${!settings.autoAdvance ? 'opacity-50 pointer-events-none' : ''}`}>
            <div className="text-right">
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">משך משוב</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">כמה זמן להציג את התשובה הנכונה לפני המעבר לשאלה הבאה</p>
            </div>
            <div className="flex bg-slate-100 dark:bg-slate-750 p-1 rounded-2xl">
              {[500, 1000, 2000, 3000].map((duration) => (
                <button
                  key={duration}
                  onClick={() => updateSettings({ feedbackDuration: duration })}
                  className={`flex-1 py-2 text-sm font-bold rounded-xl transition-all ${settings.feedbackDuration === duration
                    ? 'bg-white dark:bg-slate-600 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                    }`}
                >
                  {duration === 500 ? '0.5 שנ׳' : duration === 1000 ? '1 שנ׳' : duration === 2000 ? '2 שנ׳' : '3 שנ׳'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700 space-y-4">
        <h3 className="text-lg font-bold text-slate-800 dark:text-white text-right">אודות</h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed text-right italic">
          אפליקציית "הכנה להכנה" פותחה במיוחד עבור מועמדים לקצונה כדי לאפשר תרגול אפקטיבי ומהיר של החומר העיוני הנדרש במבחני הכניסה.
        </p>
      </div>

      <div className="flex-1" />

      {/* Logout Button */}
      <button
        onClick={() => {
          if (window.confirm("האם אתה בטוח שברצונך להתנתק?")) {
            useQuizStore.getState().logout();
          }
        }}
        className="w-full py-4 text-red-500 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 rounded-2xl font-bold hover:bg-red-100 dark:hover:bg-red-900/20 transition-colors"
      >
        התנתק מהמערכת
      </button>

      <Button
        label="חזרה לתפריט"
        onClick={() => setScreen('MENU')}
        className="w-full py-4"
      />
    </div>
  );
};

export default SettingsScreen;
