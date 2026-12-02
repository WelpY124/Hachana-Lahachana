
import React, { useState, useMemo } from 'react';
import { useQuizStore } from '../store';
import { IDF_TOPICS } from '../data/mockData';

// Config for icons and colors based on topic name
const TOPIC_STYLES: Record<string, { icon: string; gradient: string; text: string; shadow: string }> = {
  'נשק': {
    icon: '🔫',
    gradient: 'from-orange-100 to-orange-50 dark:from-orange-900/30 dark:to-orange-800/10',
    text: 'text-orange-600 dark:text-orange-400',
    shadow: 'shadow-orange-200/50 dark:shadow-none'
  },
  'עזרה ראשונה': {
    icon: '🚑',
    gradient: 'from-red-100 to-red-50 dark:from-red-900/30 dark:to-red-800/10',
    text: 'text-red-600 dark:text-red-400',
    shadow: 'shadow-red-200/50 dark:shadow-none'

  },
  'קשר': {
    icon: '📻',
    gradient: 'from-blue-100 to-blue-50 dark:from-blue-900/30 dark:to-blue-800/10',
    text: 'text-blue-600 dark:text-blue-400',
    shadow: 'shadow-blue-200/50 dark:shadow-none'
  },
  'מפה': {
    icon: '🗺️',
    gradient: 'from-emerald-100 to-emerald-50 dark:from-emerald-900/30 dark:to-emerald-800/10',
    text: 'text-emerald-600 dark:text-emerald-400',
    shadow: 'shadow-emerald-200/50 dark:shadow-none'
  },
  'המנון': {
    icon: '🎵',
    gradient: 'from-indigo-100 to-indigo-50 dark:from-indigo-900/30 dark:to-indigo-800/10',
    text: 'text-indigo-600 dark:text-indigo-400',
    shadow: 'shadow-indigo-200/50 dark:shadow-none'
  },
  'תחקיר': {
    icon: '📝',
    gradient: 'from-purple-100 to-purple-50 dark:from-purple-900/30 dark:to-purple-800/10',
    text: 'text-purple-600 dark:text-purple-400',
    shadow: 'shadow-purple-200/50 dark:shadow-none'
  },
  'מקראות': { // Generic fallback for "מקראות"
    icon: '📚',
    gradient: 'from-sky-100 to-sky-50 dark:from-sky-900/30 dark:to-sky-800/10',
    text: 'text-sky-600 dark:text-sky-400',
    shadow: 'shadow-sky-200/50 dark:shadow-none'
  },
  'טופוגרפיה': {
    icon: '⛰️',
    gradient: 'from-amber-100 to-amber-50 dark:from-amber-900/30 dark:to-amber-800/10',
    text: 'text-amber-700 dark:text-amber-400',
    shadow: 'shadow-amber-200/50 dark:shadow-none'
  },
  'שאלות בהד': {
    icon: '🎖️',
    gradient: 'from-lime-100 to-lime-50 dark:from-lime-900/30 dark:to-lime-800/10',
    text: 'text-lime-700 dark:text-lime-400',
    shadow: 'shadow-lime-200/50 dark:shadow-none'
  },
  'שאלות בה״ד נוסף': {
    icon: '🏛️',
    gradient: 'from-teal-100 to-teal-50 dark:from-teal-900/30 dark:to-teal-800/10',
    text: 'text-teal-700 dark:text-teal-400',
    shadow: 'shadow-teal-200/50 dark:shadow-none'
  },
  'מבחן אמצע': {
    icon: '⏱️',
    gradient: 'from-cyan-100 to-cyan-50 dark:from-cyan-900/30 dark:to-cyan-800/10',
    text: 'text-cyan-600 dark:text-cyan-400',
    shadow: 'shadow-cyan-200/50 dark:shadow-none'
  },
  'מבחן סוף': {
    icon: '🏁',
    gradient: 'from-rose-100 to-rose-50 dark:from-rose-900/30 dark:to-rose-800/10',
    text: 'text-rose-600 dark:text-rose-400',
    shadow: 'shadow-rose-200/50 dark:shadow-none'
  },
  'default': {
    icon: '🎓',
    gradient: 'from-slate-100 to-slate-50 dark:from-slate-800 dark:to-slate-800/50',
    text: 'text-slate-600 dark:text-slate-400',
    shadow: 'shadow-slate-200/50 dark:shadow-none'
  }
};

const getTopicStyle = (title: string) => {
  if (TOPIC_STYLES[title]) return TOPIC_STYLES[title];
  if (title.includes('מקראות')) return TOPIC_STYLES['מקראות'];
  return TOPIC_STYLES['default'];
};

const MenuScreen: React.FC = () => {
  const [search, setSearch] = useState('');
  const startQuiz = useQuizStore((state) => state.startQuiz);
  const setScreen = useQuizStore((state) => state.setScreen);
  const restoreMainQuiz = useQuizStore((state) => state.restoreMainQuiz);
  const toggleTopicStatus = useQuizStore((state) => state.toggleTopicStatus);

  const settings = useQuizStore((state) => state.settings);

  // New Store Selectors
  const isPracticeMode = useQuizStore((state) => state.isPracticeMode);
  const savedMainQuizState = useQuizStore((state) => state.savedMainQuizState);

  const filteredTopics = useMemo(() => {
    let topics = IDF_TOPICS;

    // 1. Filter by Search
    if (search.trim()) {
      topics = topics.filter(topic =>
        topic.title.toLowerCase().includes(search.toLowerCase())
      );
    }

    // 2. Filter by Custom Mode Settings (Pre-calculate for display)
    if (settings.customMode) {
      topics = topics.map(topic => {
        // Apply the same logic as store.ts startQuiz
        let filteredQs: any[] = [];

        // Additive logic
        if (settings.filterHachana || settings.filterBahad) {
          if (settings.filterHachana) {
            const hachanaQs = topic.questions.filter(q => q.isHachana);
            filteredQs = [...filteredQs, ...hachanaQs];
          }
          if (settings.filterBahad) {
            const bahadQs = topic.questions.filter(q => q.isBahad);
            filteredQs = [...filteredQs, ...bahadQs];
          }
          // Remove duplicates
          filteredQs = Array.from(new Set(filteredQs));
        } else {
          // If no filters selected, empty (or all? Consistency with store.ts = empty)
          filteredQs = [];
        }

        return { ...topic, questions: filteredQs };
      }).filter(topic => topic.questions.length > 0);
    }

    // 3. Sort disabled topics to the bottom
    const disabledTopics = settings.disabledTopics || [];
    topics = [...topics].sort((a, b) => {
      const aDisabled = disabledTopics.includes(a.title);
      const bDisabled = disabledTopics.includes(b.title);
      if (aDisabled && !bDisabled) return 1;
      if (!aDisabled && bDisabled) return -1;
      return 0;
    });

    return topics;
  }, [search, settings.customMode, settings.filterHachana, settings.filterBahad, settings.disabledTopics]);

  // Check if there is an active unfinished quiz (Main Quiz)
  // Logic: 
  // 1. If NOT in practice mode, check active questions.
  // 2. If IN practice mode, check if we have SAVED main quiz state.
  const hasActiveQuiz = useMemo(() => {
    if (isPracticeMode) {
      return savedMainQuizState !== null;
    }
    const state = useQuizStore.getState();
    // Note: accessing state directly here for "questions" might not be reactive if we don't select it.
    // Better to select the specific fields we need. 
    // However, we can use the selector hook pattern instead.
    return state.questions.length > 0 &&
      state.currentQuestionIndex < state.questions.length &&
      state.screen !== 'SUMMARY';
  }, [isPracticeMode, savedMainQuizState, useQuizStore((state) => state.questions), useQuizStore((state) => state.currentQuestionIndex), useQuizStore((state) => state.screen)]);

  // Wait, the above useMemo with hooks inside dependency array is bad practice/wrong content.
  // Let's grab the reactive values first.
  const questionsLength = useQuizStore(state => state.questions.length);
  const currentIndex = useQuizStore(state => state.currentQuestionIndex);
  const currentScreen = useQuizStore(state => state.screen);

  const showContinueButton = useMemo(() => {
    if (isPracticeMode) {
      return savedMainQuizState !== null;
    }
    return questionsLength > 0 && currentIndex < questionsLength && currentScreen !== 'SUMMARY';
  }, [isPracticeMode, savedMainQuizState, questionsLength, currentIndex, currentScreen]);

  // Display Info for Continue Button
  const continueInfo = useMemo(() => {
    if (isPracticeMode && savedMainQuizState) {
      return {
        title: savedMainQuizState.currentTopicTitle,
        index: savedMainQuizState.currentQuestionIndex,
        total: savedMainQuizState.questions.length
      };
    }
    return {
      title: useQuizStore.getState().currentTopicTitle, // This might be stale if not subscribed? 
      // Actually let's just subscribe to them.
      index: currentIndex,
      total: questionsLength
    };
  }, [isPracticeMode, savedMainQuizState, currentIndex, questionsLength]);

  // We need to subscribe to active topic title too
  const activeTopicTitle = useQuizStore(state => state.currentTopicTitle);

  const displayContinueInfo = isPracticeMode && savedMainQuizState
    ? { title: savedMainQuizState.currentTopicTitle, index: savedMainQuizState.currentQuestionIndex, total: savedMainQuizState.questions.length }
    : { title: activeTopicTitle, index: currentIndex, total: questionsLength };

  const handleContinue = () => {
    if (isPracticeMode && savedMainQuizState) {
      restoreMainQuiz();
    } else {
      setScreen('QUIZ');
    }
  };

  const allFilteredQuestions = useMemo(() => {
    const disabledTopics = settings.disabledTopics || [];
    return filteredTopics
      .filter((topic) => !disabledTopics.includes(topic.title))
      .reduce((acc, topic) => [...acc, ...topic.questions], [] as any[]);
  }, [filteredTopics, settings.disabledTopics]);

  const wrongQuestionIds = useQuizStore(state => state.wrongQuestionIds) || [];

  const mistakeQuestions = useMemo(() => {
    // Find questions match IDs from ALL topics (ignoring filters for this specific "My Mistakes" feature? 
    // Usually "My Mistakes" should show ALL mistakes regardless of current filter, or should it respect filter?
    // User request: "Start Quiz from Mistakes". Usually implies all mistakes.
    // Let's iterate all IDF_TOPICS to find the question objects.
    const all = IDF_TOPICS.reduce((acc, topic) => [...acc, ...topic.questions], [] as any[]);
    return all.filter(q => wrongQuestionIds.includes(q.id));
  }, [wrongQuestionIds]);

  return (
    <div className="flex flex-col h-full container max-w-6xl mx-auto p-4 md:p-6 space-y-8">
      {/* Header */}
      <header className="mt-2 md:mt-6 flex items-center justify-between">
        <div className="text-right">
          <h1 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-l from-primary to-blue-600 dark:from-primary dark:to-blue-400 tracking-tight pb-2">
            הכנה להכנה
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium text-lg">המקום שלך לתרגל ולהצליח</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setScreen('QUESTIONS')}
            className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 text-slate-400 hover:text-primary dark:text-slate-400 dark:hover:text-primary transition-colors active:scale-95"
          >
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </button>
          <button
            onClick={() => setScreen('HISTORY')}
            className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 text-slate-400 hover:text-primary dark:text-slate-400 dark:hover:text-primary transition-colors active:scale-95"
          >
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </button>
          <button
            onClick={() => setScreen('SETTINGS')}
            className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 text-slate-400 hover:text-primary dark:text-slate-400 dark:hover:text-primary transition-colors active:scale-95"
          >
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
        </div>
      </header>

      {/* Search Bar */}
      <div className="relative group max-w-2xl mx-auto w-full transform focus-within:scale-[1.02] transition-transform duration-300">
        <div className="absolute inset-y-0 right-0 pr-5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary transition-colors">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <input
          type="text"
          placeholder="חפש נושא או מבחן..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full py-5 pr-14 pl-6 bg-white dark:bg-slate-800 border border-transparent focus:border-primary/20 rounded-3xl shadow-lg shadow-slate-200/20 dark:shadow-none text-lg font-medium text-slate-800 dark:text-white outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500"
        />
      </div>

      <div className="flex-1 overflow-y-auto px-1 pb-10 space-y-3">

        {/* Continue Last Quiz Card */}
        {showContinueButton && !search && (
          <button
            onClick={handleContinue}
            className="w-full relative group overflow-hidden bg-gradient-to-l from-amber-500 via-orange-500 to-yellow-500 p-4 rounded-3xl shadow-lg shadow-orange-200/40 dark:shadow-none text-right transition-all duration-300 hover:scale-[1.01] hover:shadow-xl border-2 border-white/20"
          >
            <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full blur-3xl transform translate-x-12 -translate-y-12" />

            <div className="relative z-10 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black text-white mb-1">המשך מאיפה שהפסקת... ⏯️</h2>
                <p className="text-white/90 font-medium text-sm">
                  {displayContinueInfo.title} • שאלה {displayContinueInfo.index + 1} מתוך {displayContinueInfo.total}
                </p>
              </div>
              <div className="text-4xl bg-white/20 p-2.5 rounded-2xl backdrop-blur-sm shadow-inner hidden md:block animate-pulse">
                🚀
              </div>
            </div>
          </button>
        )}

        {/* Review Mistakes Card */}
        {mistakeQuestions.length > 0 && !search && (
          <button
            onClick={() => startQuiz(mistakeQuestions, "חזרה על טעויות", true)}
            className="w-full relative group overflow-hidden bg-gradient-to-l from-red-500 via-rose-500 to-pink-500 p-4 rounded-3xl shadow-lg shadow-red-200/40 dark:shadow-none text-right transition-all duration-300 hover:scale-[1.01] hover:shadow-xl"
          >
            <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full blur-3xl transform translate-x-12 -translate-y-12" />

            <div className="relative z-10 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black text-white mb-1">חזרה על טעויות ↺</h2>
                <p className="text-white/90 font-medium text-sm">יש לך {mistakeQuestions.length} שאלות שטעית בהן</p>
              </div>
              <div className="text-4xl bg-white/20 p-2.5 rounded-2xl backdrop-blur-sm shadow-inner hidden md:block animate-pulse">
                💪
              </div>
            </div>
          </button>
        )}

        {/* All Topics Card */}
        {allFilteredQuestions.length > 0 && !search && (
          <button
            onClick={() => startQuiz(allFilteredQuestions, "כל הנושאים")}
            className="w-full relative group overflow-hidden bg-gradient-to-l from-indigo-600 via-purple-600 to-pink-600 p-4 rounded-3xl shadow-lg shadow-purple-200/40 dark:shadow-none text-right transition-all duration-300 hover:scale-[1.01] hover:shadow-xl"
          >
            <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full blur-3xl transform translate-x-12 -translate-y-12" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-black/10 rounded-full blur-2xl transform -translate-x-8 translate-y-8" />

            <div className="relative z-10 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h2 className="text-xl font-black text-white">מבחן מסכם</h2>
                  {settings.customMode && (
                    <span className="px-2 py-0.5 bg-black/20 rounded-lg text-white/90 text-[10px] font-bold border border-white/20">
                      סינון פעיל
                    </span>
                  )}
                </div>
                <p className="text-white/90 font-medium text-sm">כל {allFilteredQuestions.length} השאלות במקום אחד</p>
              </div>
              <div className="text-4xl bg-white/20 p-2.5 rounded-2xl backdrop-blur-sm shadow-inner hidden md:block">
                🏆
              </div>
            </div>
          </button>
        )}

        <h2 className="text-xl font-bold text-slate-700 dark:text-slate-300 pt-2 pb-2 text-right">
          נושאי לימוד <span className="text-sm font-normal text-slate-400 mr-2">({filteredTopics.length})</span>
        </h2>

        {filteredTopics.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 pb-4">
            {filteredTopics.map((topic) => {
              const estMinutes = Math.ceil(topic.questions.length * 0.35);
              const style = getTopicStyle(topic.title);
              const isDisabled = (settings.disabledTopics || []).includes(topic.title);

              return (
                <button
                  key={topic.id}
                  onClick={() => startQuiz(topic.questions, topic.title)}
                  className={`relative group overflow-hidden bg-gradient-to-br ${style.gradient} p-4 rounded-3xl border border-white/50 dark:border-white/5 text-right transition-all duration-300 hover:scale-[1.03] hover:shadow-xl ${style.shadow} ${isDisabled ? 'opacity-70 grayscale-[0.6]' : ''}`}
                >
                  <div className="absolute top-0 left-0 w-24 h-24 bg-white/20 rounded-full blur-2xl transform -translate-x-6 -translate-y-6 group-hover:scale-150 transition-transform duration-700" />

                  <div className="relative z-10 flex flex-col h-full justify-between space-y-3">
                    <div className="flex justify-between items-start">
                      <div className="text-3xl md:text-4xl drop-shadow-sm filter grayscale-[0.2] group-hover:grayscale-0 transition-all duration-300">
                        {style.icon}
                      </div>

                      <div className="z-20" onClick={(e) => {
                        e.stopPropagation();
                        toggleTopicStatus(topic.title);
                      }}>
                        <div className={`p-1.5 rounded-xl backdrop-blur-md transition-all active:scale-90 ${isDisabled ? 'bg-black/10 text-slate-500 hover:bg-black/20 dark:bg-white/10 dark:text-slate-400 dark:hover:bg-white/20' : 'bg-white/40 text-emerald-600 hover:bg-white/60 dark:bg-black/40 dark:text-emerald-400 dark:hover:bg-black/60 shadow-sm border border-white/20 dark:border-white/5'}`}>
                          {isDisabled ? (
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                            </svg>
                          ) : (
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                          )}
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className={`text-lg md:text-xl font-black ${style.text} tracking-tight leading-none mb-2 line-clamp-1`}>{topic.title}</h3>

                      <div className="flex flex-wrap items-center gap-2 text-slate-600 dark:text-slate-400 text-xs font-semibold">
                        <span className="flex items-center gap-1 bg-white/50 dark:bg-black/10 px-2 py-0.5 rounded-full">
                          {topic.questions.length} ש׳
                        </span>
                        <span className="flex items-center gap-1 bg-white/50 dark:bg-black/10 px-2 py-0.5 rounded-full">
                          ~{estMinutes} דק׳
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center opacity-60">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-bold text-slate-700 dark:text-slate-300">לא נמצאו נושאים</h3>
            <p className="text-slate-500">נסה לחפש מילת מפתח אחרת</p>
          </div>
        )}
      </div>

      <footer className="text-center py-4">
        <p className="text-xs font-medium text-slate-400/80">אל תגעו לי במילקי!</p>
      </footer>
    </div>
  );
};

export default MenuScreen;
