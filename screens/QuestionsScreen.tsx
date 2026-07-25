
import React, { useState, useMemo } from 'react';
import { useQuizStore } from '../store';
import { IDF_TOPICS } from '../data/mockData';
import { Question } from '../types';

const QuestionsScreen: React.FC = () => {
  const [search, setSearch] = useState('');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const setScreen = useQuizStore((state) => state.setScreen);

  const toggleExpand = (id: string) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Flatten all questions
  const allQuestions = useMemo(() => {
    return IDF_TOPICS.reduce((acc, topic) => [...acc, ...topic.questions], [] as Question[]);
  }, []);

  // Filter
  const filteredQuestions = useMemo(() => {
    if (!search.trim()) return allQuestions;
    const lowerSearch = search.toLowerCase();
    
    return allQuestions.filter(q => 
      q.question.toLowerCase().includes(lowerSearch) ||
      q.correct.some(a => a.toLowerCase().includes(lowerSearch)) ||
      q.incorrect.some(a => a.toLowerCase().includes(lowerSearch)) ||
      (q.orders || []).some(a => a.toLowerCase().includes(lowerSearch)) ||
      (q.pairs || []).some(p => p.term.toLowerCase().includes(lowerSearch) || p.match.toLowerCase().includes(lowerSearch))
    );
  }, [search, allQuestions]);

  return (
    <div className="flex flex-col h-full container max-w-4xl mx-auto p-4 md:p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between mt-2">
        <button 
          onClick={() => setScreen('MENU')}
          className="p-3 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 text-slate-400 hover:text-primary transition-colors"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <h1 className="text-2xl font-black text-slate-800 dark:text-white">מאגר השאלות</h1>
        <div className="w-12" /> {/* Spacer */}
      </div>

      {/* Search Bar */}
      <div className="relative group w-full transform focus-within:scale-[1.01] transition-transform duration-300">
        <div className="absolute inset-y-0 right-0 pr-5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary transition-colors">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <input
          type="text"
          placeholder="חפש שאלה או תשובה..."
          value={search}
          autoFocus
          onChange={(e) => setSearch(e.target.value)}
          className="w-full py-4 pr-14 pl-6 bg-white dark:bg-slate-800 border border-transparent focus:border-primary/20 rounded-2xl shadow-lg shadow-slate-200/20 dark:shadow-none text-lg font-medium text-slate-800 dark:text-white outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500"
        />
      </div>

      {/* Results List */}
      <div className="flex-1 overflow-y-auto space-y-4 pb-10 px-1">
        <div className="text-right text-sm text-slate-500 dark:text-slate-400 font-medium mb-2">
          נמצאו {filteredQuestions.length} שאלות
        </div>
        
        {filteredQuestions.length > 0 ? (
          filteredQuestions.slice(0, 50).map((q, index) => {
            const isExpanded = expandedIds.has(q.id);
            return (
              <div 
                key={`${q.id}-${index}`} 
                onClick={() => toggleExpand(q.id)}
                className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 text-right space-y-3 cursor-pointer hover:shadow-md transition-all active:scale-[0.99]"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between items-start">
                     <h3 className="font-bold text-lg text-slate-900 dark:text-white leading-tight flex-1 ml-4">
                       {q.question}
                     </h3>
                     <div className={`p-1 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-400 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                     </div>
                  </div>
                  {q.image && (
                    <img
                      src={q.image}
                      alt="תרשים לשאלה"
                      className="rounded-xl border border-slate-200 dark:border-slate-700 max-h-40 w-auto"
                    />
                  )}
                  {q.isHachana && (
                    <div>
                       <span className="inline-flex px-2 py-0.5 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-xs font-bold rounded-md border border-amber-200 dark:border-amber-800">
                         היה בהכנה
                       </span>
                    </div>
                  )}
                  {q.type === 'order' && (
                    <div>
                       <span className="inline-flex px-2 py-0.5 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 text-xs font-bold rounded-md border border-indigo-200 dark:border-indigo-800">
                         שאלת סדר
                       </span>
                    </div>
                  )}
                  {q.type === 'match' && (
                    <div>
                       <span className="inline-flex px-2 py-0.5 bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 text-xs font-bold rounded-md border border-teal-200 dark:border-teal-800">
                         שאלת התאמה
                       </span>
                    </div>
                  )}
                </div>
                
                <div className="space-y-2">
                  {q.type === 'order' ? (
                    // Order question: show the correct ordered sequence.
                    (q.orders || []).map((ans, idx) => (
                      <div key={`o-${idx}`} className="flex items-start gap-2 text-emerald-600 dark:text-emerald-400 font-medium text-base bg-emerald-50 dark:bg-emerald-900/10 p-2 rounded-lg">
                        <span className="w-6 h-6 shrink-0 rounded-full bg-emerald-100 dark:bg-emerald-800/30 flex items-center justify-center text-xs font-black">{idx + 1}</span>
                        <span>{ans}</span>
                      </div>
                    ))
                  ) : q.type === 'match' ? (
                    // Match question: show term ← match pairs.
                    (q.pairs || []).map((pair, idx) => (
                      <div key={`m-${idx}`} className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-medium text-base bg-emerald-50 dark:bg-emerald-900/10 p-2 rounded-lg">
                        <span className="font-bold">{pair.term}</span>
                        <span className="text-emerald-500/60">←</span>
                        <span>{pair.match}</span>
                      </div>
                    ))
                  ) : (
                    <>
                      {/* Correct Answers */}
                      {q.correct.map((ans, idx) => (
                         <div key={`c-${idx}`} className="flex items-start gap-2 text-emerald-600 dark:text-emerald-400 font-medium text-base bg-emerald-50 dark:bg-emerald-900/10 p-2 rounded-lg">
                            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                            <span>{ans}</span>
                         </div>
                      ))}

                      {/* Incorrect Answers (Shown only when expanded) */}
                      {isExpanded && q.incorrect.map((ans, idx) => (
                         <div key={`i-${idx}`} className="flex items-start gap-2 text-rose-500 dark:text-rose-400 font-medium text-base bg-rose-50 dark:bg-rose-900/10 p-2 rounded-lg animate-fadeIn">
                            <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                            <span>{ans}</span>
                         </div>
                      ))}
                    </>
                  )}
                </div>
                
                {!isExpanded && q.type !== 'order' && q.type !== 'match' && q.incorrect.length > 0 && (
                   <p className="text-xs text-slate-400 text-center pt-1">לחץ להצגת עוד {q.incorrect.length} תשובות שגויות...</p>
                )}
              </div>
            );
          })
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center opacity-60">
            <div className="text-5xl mb-4">🤷‍♂️</div>
            <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300">לא נמצאו תוצאות</h3>
            <p className="text-slate-500">נסה מילת חיפוש אחרת</p>
          </div>
        )}
        
        {filteredQuestions.length > 50 && (
           <div className="text-center py-4 text-slate-500 text-sm">
              מציג 50 מתוך {filteredQuestions.length} תוצאות...
           </div>
        )}
      </div>
    </div>
  );
};

export default QuestionsScreen;
