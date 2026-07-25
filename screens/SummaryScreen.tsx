
import React, { useState } from 'react';
import { useQuizStore } from '../store';
import ProgressCircle from '../components/ProgressCircle';
import Button from '../components/Button';
import { HistoryItem } from '../types';

const SummaryItem: React.FC<{ item: HistoryItem }> = ({ item }) => {
  const [isExpanded, setIsExpanded] = useState(!item.isCorrect);

  return (
    <div className={`rounded-3xl border overflow-hidden transition-all duration-300 ${
      item.isCorrect ? 'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700' : 'bg-[#FFF5F5] dark:bg-red-900/10 border-[#FF3B30]/20 dark:border-[#FF3B30]/40'
    }`}>
      <button 
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-5 py-4 flex items-center justify-between text-right"
      >
        <div className="flex items-center gap-3">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
            item.isCorrect ? 'bg-[#34C759]/10 text-[#34C759]' : 'bg-[#FF3B30]/10 text-[#FF3B30]'
          }`}>
            {item.isCorrect ? (
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
            ) : (
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
            )}
          </div>
          <span className={`text-lg font-bold ${item.isCorrect ? 'text-slate-800 dark:text-slate-200' : 'text-[#FF3B30]'}`}>
            {item.isCorrect ? 'תשובה נכונה' : 'טעות בשאלה'}
          </span>
        </div>
        <svg className={`w-5 h-5 text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isExpanded && (
        <div className="px-5 pb-5 space-y-4">
          <p className="text-slate-800 dark:text-slate-300 font-medium leading-relaxed">
            {item.question.question}
          </p>

          {item.question.image && (
            <img
              src={item.question.image}
              alt="תרשים לשאלה"
              className="rounded-xl border border-slate-200 dark:border-slate-700 max-h-56 w-auto"
            />
          )}

          {item.question.type === 'order' ? (
            <div className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-700">
              <div className="space-y-2">
                <p className={`text-xs font-bold uppercase tracking-wide ${item.isCorrect ? 'text-[#34C759]' : 'text-[#FF3B30]'}`}>
                  הסדר שלך:
                </p>
                <div className="space-y-1.5">
                  {(item.question.orders || []).map((_, idx) => {
                    const userVal = item.userSelected[idx] || '';
                    const correctVal = (item.question.orders || [])[idx];
                    const slotCorrect = userVal === correctVal;
                    return (
                      <div
                        key={`u-${idx}`}
                        className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-sm font-medium ${
                          userVal === ''
                            ? 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-400 italic'
                            : slotCorrect
                              ? 'bg-[#34C759]/5 border-[#34C759]/30 text-[#34C759]'
                              : 'bg-[#FF3B30]/5 border-[#FF3B30]/30 text-[#FF3B30]'
                        }`}
                      >
                        <span className="w-6 h-6 rounded-full bg-white dark:bg-slate-800 border border-current flex items-center justify-center text-xs font-black">{idx + 1}</span>
                        <span>{userVal || 'לא נבחר'}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
              {!item.isCorrect && (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-[#34C759] uppercase tracking-wide">הסדר הנכון:</p>
                  <div className="space-y-1.5">
                    {(item.question.orders || []).map((val, idx) => (
                      <div key={`c-${idx}`} className="flex items-center gap-2 px-3 py-2 bg-[#34C759]/5 border border-[#34C759]/30 text-[#34C759] text-sm rounded-xl font-medium">
                        <span className="w-6 h-6 rounded-full bg-white dark:bg-slate-800 border border-current flex items-center justify-center text-xs font-black">{idx + 1}</span>
                        <span>{val}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : item.question.type === 'match' ? (
            <div className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-700">
              <div className="space-y-2">
                <p className={`text-xs font-bold uppercase tracking-wide ${item.isCorrect ? 'text-[#34C759]' : 'text-[#FF3B30]'}`}>
                  ההתאמה שלך:
                </p>
                <div className="space-y-1.5">
                  {(item.question.pairs || []).map((pair, idx) => {
                    const userVal = item.userSelected[idx] || '';
                    const correctVal = pair.match;
                    const slotCorrect = userVal === correctVal;
                    return (
                      <div
                        key={`mu-${idx}`}
                        className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-sm font-medium ${
                          userVal === ''
                            ? 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-400 italic'
                            : slotCorrect
                              ? 'bg-[#34C759]/5 border-[#34C759]/30 text-[#34C759]'
                              : 'bg-[#FF3B30]/5 border-[#FF3B30]/30 text-[#FF3B30]'
                        }`}
                      >
                        <span className="font-bold">{pair.term}</span>
                        <span className="text-slate-400">←</span>
                        <span>{userVal || 'לא נבחר'}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
              {!item.isCorrect && (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-[#34C759] uppercase tracking-wide">ההתאמה הנכונה:</p>
                  <div className="space-y-1.5">
                    {(item.question.pairs || []).map((pair, idx) => (
                      <div key={`mc-${idx}`} className="flex items-center gap-2 px-3 py-2 bg-[#34C759]/5 border border-[#34C759]/30 text-[#34C759] text-sm rounded-xl font-medium">
                        <span className="font-bold">{pair.term}</span>
                        <span className="text-[#34C759]/60">←</span>
                        <span>{pair.match}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : !item.isCorrect ? (
            <div className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-700">
              <div className="space-y-2">
                <p className="text-xs font-bold text-[#FF3B30] uppercase tracking-wide">התשובה שלך:</p>
                <div className="flex flex-wrap gap-2">
                  {item.userSelected.length > 0 ? item.userSelected.map((ans, i) => {
                    const isActuallyCorrect = item.question.correct.includes(ans);
                    return (
                      <span key={i} className={`inline-flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-slate-900 border text-sm rounded-xl font-medium shadow-sm ${
                        isActuallyCorrect ? 'border-[#34C759]/40 text-[#34C759]' : 'border-[#FF3B30]/40 text-[#FF3B30]'
                      }`}>
                        {isActuallyCorrect ? (
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                        ) : (
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
                        )}
                        {ans}
                      </span>
                    );
                  }) : <span className="text-slate-400 text-sm italic">לא נבחרה תשובה</span>}
                </div>
              </div>
              
              <div className="space-y-2">
                <p className="text-xs font-bold text-[#34C759] uppercase tracking-wide">התשובה הנכונה:</p>
                <div className="flex flex-wrap gap-2">
                  {item.question.correct.map((ans, i) => (
                    <span key={i} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#34C759]/5 border border-[#34C759]/30 text-[#34C759] text-sm rounded-xl font-medium shadow-sm">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                      {ans}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ) : (
             <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-700">
               <p className="text-xs font-bold text-[#34C759] uppercase tracking-wide">התשובות שסומנו:</p>
               <div className="flex flex-wrap gap-2">
                 {item.userSelected.map((ans, i) => (
                   <span key={i} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#34C759]/5 border border-[#34C759]/30 text-[#34C759] text-sm rounded-xl font-medium shadow-sm">
                     <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                     {ans}
                   </span>
                 ))}
               </div>
             </div>
          )}
        </div>
      )}
    </div>
  );
};

const SummaryScreen: React.FC = () => {
  const { history, questions, startQuiz, resetQuiz, currentTopicTitle } = useQuizStore();
  const correctCount = history.filter(h => h.isCorrect).length;
  
  // Calculate Hachana stats
  const hachanaTotal = questions.filter(q => q.isHachana).length;
  const hachanaCorrect = history.filter(h => h.question.isHachana && h.isCorrect).length;

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto w-full">
      <div className="flex-1 overflow-y-auto px-6 py-8 space-y-8">
        <header className="flex flex-col items-center text-center space-y-4">
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">תחקיר המבחן</h1>
          <ProgressCircle score={correctCount} total={questions.length} size={160} />
          
          <div className="flex flex-col items-center w-full max-w-sm mx-auto">
            <span className="text-5xl font-black text-slate-900 dark:text-white tracking-tight">
              {Number(((correctCount / questions.length) * 100).toFixed(2))}%
            </span>
            <div className="bg-white dark:bg-slate-800 px-6 py-3 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 mt-4 w-full">
              <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">
                ענית נכון על {correctCount} מתוך {questions.length} שאלות
              </p>
            </div>
            
            {hachanaTotal > 0 && (
              <div className="bg-amber-50 dark:bg-amber-900/10 px-6 py-3 rounded-2xl shadow-sm border border-amber-100 dark:border-amber-800/30 mt-3 w-full">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-amber-800 dark:text-amber-400 text-xs font-bold uppercase tracking-wide">שאלות "היה בעבר בהכנה"</p>
                  <span className="text-amber-900 dark:text-amber-300 font-black text-lg">
                    {Number(((hachanaCorrect / hachanaTotal) * 100).toFixed(2))}%
                  </span>
                </div>
                <div className="w-full bg-amber-200 dark:bg-amber-800/40 rounded-full h-1.5 overflow-hidden">
                  <div 
                    className="bg-amber-500 h-full rounded-full" 
                    style={{ width: `${(hachanaCorrect / hachanaTotal) * 100}%` }}
                  />
                </div>
                <p className="text-amber-700/70 dark:text-amber-400/70 text-xs mt-2 text-right">
                  {hachanaCorrect} מתוך {hachanaTotal} שאלות
                </p>
              </div>
            )}
          </div>
        </header>

        <div className="space-y-4">
          <h2 className="text-xl font-extrabold text-slate-800 dark:text-white px-1">פירוט התשובות</h2>
          {history.map((item, index) => (
            <SummaryItem key={index} item={item} />
          ))}
        </div>
      </div>

      <div className="p-6 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-t border-slate-100 dark:border-slate-800 flex gap-4">
        <Button 
          variant="secondary"
          label="תפריט ראשי" 
          onClick={resetQuiz} 
          className="flex-1 py-4"
        />
        <Button 
          label="נסה שוב" 
          onClick={() => startQuiz(questions, currentTopicTitle)} 
          className="flex-1 py-4"
        />
      </div>
    </div>
  );
};

export default SummaryScreen;
