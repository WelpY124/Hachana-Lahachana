
import React, { useMemo } from 'react';
import { useQuizStore } from '../store';
import Button from '../components/Button';
import { QuizResult } from '../types';

const formatDuration = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
};

const formatDate = (timestamp: number) => {
  return new Date(timestamp).toLocaleDateString('he-IL', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const HistoryScreen: React.FC = () => {
  const { pastQuizzes, setScreen, clearHistory } = useQuizStore();

  const stats = useMemo(() => {
    if (pastQuizzes.length === 0) return null;

    const totalQuizzes = pastQuizzes.length;
    
    // Best Score calculation
    const bestScoreRun = [...pastQuizzes].sort((a, b) => {
      const perA = a.score / a.totalQuestions;
      const perB = b.score / b.totalQuestions;
      return perB - perA; // Descending
    })[0];
    const bestPercentage = Math.round((bestScoreRun.score / bestScoreRun.totalQuestions) * 100);

    // Fastest Time calculation (only considers good runs? No, let's just do fastest raw time for now, or maybe fastest perfect score? The user just asked for "fastest time". Let's do raw fastest time).
    // Actually, fastest time on a generic quiz is meaningless if the questions count differs. 
    // But since the user asked nicely, let's just show the fastest run ever.
    const fastestRun = [...pastQuizzes].sort((a, b) => a.duration - b.duration)[0];

    return {
      totalQuizzes,
      bestPercentage,
      fastestTime: formatDuration(fastestRun.duration),
    };
  }, [pastQuizzes]);

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto w-full p-4 md:p-6 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">היסטוריה</h1>
        <button 
          onClick={() => setScreen('MENU')}
          className="p-2 text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300"
        >
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </header>

      {pastQuizzes.length > 0 ? (
        <>
          {/* Stats Cards */}
          <div className="grid grid-cols-3 gap-3 md:gap-4">
            <div className="bg-gradient-to-br from-indigo-500 to-blue-600 rounded-2xl p-4 text-white shadow-lg shadow-indigo-200 dark:shadow-none text-center">
              <div className="text-xs md:text-sm font-medium opacity-80 mb-1">מבחנים</div>
              <div className="text-2xl md:text-3xl font-black">{stats?.totalQuizzes}</div>
            </div>
            <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-4 text-white shadow-lg shadow-emerald-200 dark:shadow-none text-center">
              <div className="text-xs md:text-sm font-medium opacity-80 mb-1">שיא דיוק</div>
              <div className="text-2xl md:text-3xl font-black">{stats?.bestPercentage}%</div>
            </div>
            <div className="bg-gradient-to-br from-orange-400 to-red-500 rounded-2xl p-4 text-white shadow-lg shadow-orange-200 dark:shadow-none text-center">
              <div className="text-xs md:text-sm font-medium opacity-80 mb-1">זמן שיא</div>
              <div className="text-2xl md:text-3xl font-black">{stats?.fastestTime}</div>
            </div>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto space-y-3 pb-4">
             {pastQuizzes.map((quiz) => {
               const percentage = Math.round((quiz.score / quiz.totalQuestions) * 100);
               const isPass = percentage >= 60; // Arbitrary pass mark

               return (
                 <div key={quiz.id} className="bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 flex items-center justify-between">
                    <div className="text-right">
                       <h3 className="font-bold text-slate-900 dark:text-white">{quiz.topicTitle || 'ללא נושא'}</h3>
                       <p className="text-xs text-slate-400 mt-1">{formatDate(quiz.date)} • {formatDuration(quiz.duration)} דק׳</p>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <div className={`text-xl font-black ${isPass ? 'text-emerald-500' : 'text-red-500'}`}>
                        {percentage}%
                      </div>
                      <div className={`w-2 h-12 rounded-full ${isPass ? 'bg-emerald-500' : 'bg-red-500'}`} />
                    </div>
                 </div>
               );
             })}
          </div>

          <div className="pt-2 text-center">
             <button onClick={clearHistory} className="text-sm text-red-400 hover:text-red-500 transition-colors">
                מחיקת היסטוריה
             </button>
          </div>
        </>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-slate-400 space-y-4 opacity-60">
           <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
           </svg>
           <p className="text-lg font-medium">אין עדיין היסטוריה</p>
           <Button label="התחל מבחן" onClick={() => setScreen('MENU')} />
        </div>
      )}
    </div>
  );
};

export default HistoryScreen;
