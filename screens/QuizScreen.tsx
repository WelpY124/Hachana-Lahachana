
import React, { useMemo, useState } from 'react';
import { useQuizStore } from '../store';
import Button from '../components/Button';

const QuizScreen: React.FC = () => {
  const {
    questions,
    currentQuestionIndex,
    currentSelected,
    isFeedbackMode,
    isWrong,
    settings,
    toggleAnswer,
    setOrderAnswer,
    checkMultiAnswer,
    nextQuestion,
    prevQuestion, // New
    submitQuiz,   // New
    jumpToQuestion, // New
    resetQuiz
  } = useQuizStore();

  const userAnswers = useQuizStore(state => state.userAnswers); // Get user answers map

  const question = questions[currentQuestionIndex];
  const isOrder = question?.type === 'order';
  const isMatch = question?.type === 'match';
  const isMulti = !isOrder && !isMatch && question?.correct?.length > 1;
  const needsSubmit = isOrder || isMatch || isMulti;
  const isLastQuestion = currentQuestionIndex >= questions.length - 1;
  const isFirstQuestion = currentQuestionIndex === 0;

  // Test Mode State
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  const allAnswers = useMemo(() => {
    if (!question) return [];
    if (question.type === 'order' || question.type === 'match') return [];
    const answers = [...question.correct, ...question.incorrect];
    if (settings.randomizeAnswers) {
      return answers.sort(() => Math.random() - 0.5);
    }
    return answers;
  }, [question?.id, settings.randomizeAnswers]);

  // For 'order' questions: the dropdown options (shuffled once per question).
  const orderOptions = useMemo(() => {
    if (!question || question.type !== 'order' || !question.orders) return [];
    const opts = [...question.orders];
    if (settings.randomizeAnswers) {
      return opts.sort(() => Math.random() - 0.5);
    }
    return opts;
  }, [question?.id, settings.randomizeAnswers]);

  // For 'match' questions: pool of match values (shuffled once per question).
  const matchOptions = useMemo(() => {
    if (!question || question.type !== 'match' || !question.pairs) return [];
    const opts = question.pairs.map(p => p.match);
    if (settings.randomizeAnswers) {
      return opts.sort(() => Math.random() - 0.5);
    }
    return opts;
  }, [question?.id, settings.randomizeAnswers]);

  if (!question) return null;

  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  const setScreen = useQuizStore((state) => state.setScreen);

  const handleBack = () => {
    setScreen('MENU');
  };

  const handleTestModeNext = () => {
    if (isLastQuestion) {
      setShowSubmitModal(true);
    } else {
      nextQuestion();
    }
  };

  return (
    <div className="flex flex-col h-full max-w-3xl mx-auto w-full relative">
      {/* Top Header */}
      <div className="p-4 flex items-center justify-between">
        <button
          onClick={handleBack}
          className="p-2 text-slate-400 dark:text-slate-500 hover:text-primary transition-colors"
          aria-label="חזרה"
        >
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <div className="flex flex-col items-center flex-1 mx-4">
          <span className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-tight">שאלה {currentQuestionIndex + 1} מתוך {questions.length}</span>
          <div className="w-full max-w-xs h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full mt-1 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${settings.isTestMode ? 'bg-indigo-500' : 'bg-primary'}`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {settings.isTestMode && (
          <div className="px-3 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 text-xs font-bold rounded-lg whitespace-nowrap">
            מצב מבחן
          </div>
        )}
        {!settings.isTestMode && <div className="w-10" />}
      </div>

      <div className={`flex-1 overflow-y-auto px-6 pt-4 space-y-8 ${isWrong ? 'shake' : ''}`}>
        <div className="space-y-4">
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white leading-tight">
            {question.question}
          </h2>
          {question.image && (
            <img
              src={question.image}
              alt="תרשים לשאלה"
              className="rounded-2xl border border-slate-200 dark:border-slate-700 max-h-72 w-auto mx-auto"
            />
          )}
          <div className="flex flex-wrap gap-2">
            {question.isHachana && (
              <div className="inline-flex px-3 py-1 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-xs font-bold rounded-lg border border-amber-200 dark:border-amber-800">
                היה בעבר בהכנה
              </div>
            )}
            {isMulti && (
              <div className="inline-flex px-3 py-1 bg-pink-50 dark:bg-pink-900/20 text-primary dark:text-primary-dark text-xs font-bold rounded-full uppercase tracking-wider">
                נא לסמן תשובה אחת או יותר
              </div>
            )}
            {isOrder && (
              <div className="inline-flex px-3 py-1 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300 text-xs font-bold rounded-full uppercase tracking-wider">
                בחר את הסדר הנכון
              </div>
            )}
            {isMatch && (
              <div className="inline-flex px-3 py-1 bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-300 text-xs font-bold rounded-full uppercase tracking-wider">
                התאם כל מושג לערך הנכון
              </div>
            )}
          </div>
        </div>

        <div className="space-y-3 pb-24">
          {isOrder ? (
            // ORDER QUESTION: render N dropdowns, one per position.
            (() => {
              const orders = question.orders || [];
              const orderCount = orders.length;
              return (
                <div className="space-y-3">
                  {Array.from({ length: orderCount }).map((_, idx) => {
                    const selectedValue = currentSelected[idx] || '';
                    const correctValue = orders[idx];
                    const isCorrectSlot = !settings.isTestMode && isFeedbackMode && selectedValue === correctValue;
                    const isWrongSlot = !settings.isTestMode && isFeedbackMode && selectedValue !== '' && selectedValue !== correctValue;

                    let slotStyle = 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700';
                    if (settings.isTestMode && selectedValue) {
                      slotStyle = 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-300 dark:border-indigo-700';
                    } else if (isCorrectSlot) {
                      slotStyle = 'bg-[#34C759]/10 border-[#34C759]';
                    } else if (isWrongSlot) {
                      slotStyle = 'bg-[#FF3B30]/10 border-[#FF3B30]';
                    } else if (!isFeedbackMode && selectedValue) {
                      slotStyle = 'bg-primary/5 border-primary/40';
                    }

                    return (
                      <div
                        key={`order-${question.id}-${idx}`}
                        className={`p-4 rounded-2xl border-2 transition-all ${slotStyle}`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center font-black text-sm shrink-0">
                            {idx + 1}
                          </div>
                          <select
                            value={selectedValue}
                            onChange={(e) => setOrderAnswer(idx, e.target.value)}
                            disabled={!settings.isTestMode && isFeedbackMode}
                            dir="rtl"
                            className="flex-1 bg-transparent text-lg font-medium text-slate-800 dark:text-slate-100 outline-none cursor-pointer disabled:cursor-default appearance-none text-right"
                          >
                            <option value="" disabled>בחר תשובה...</option>
                            {orderOptions.map((opt, oIdx) => (
                              <option key={`${question.id}-opt-${oIdx}`} value={opt}>{opt}</option>
                            ))}
                          </select>
                        </div>
                        {isWrongSlot && (
                          <div className="mt-2 mr-12 text-sm text-[#34C759] font-bold">
                            התשובה הנכונה: {correctValue}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })()
          ) : isMatch ? (
            // MATCH QUESTION: each term gets a dropdown to pick its paired value.
            (() => {
              const pairs = question.pairs || [];
              return (
                <div className="space-y-3">
                  {pairs.map((pair, idx) => {
                    const selectedValue = currentSelected[idx] || '';
                    const correctValue = pair.match;
                    const isCorrectSlot = !settings.isTestMode && isFeedbackMode && selectedValue === correctValue;
                    const isWrongSlot = !settings.isTestMode && isFeedbackMode && selectedValue !== '' && selectedValue !== correctValue;

                    let slotStyle = 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700';
                    if (settings.isTestMode && selectedValue) {
                      slotStyle = 'bg-teal-50 dark:bg-teal-900/20 border-teal-300 dark:border-teal-700';
                    } else if (isCorrectSlot) {
                      slotStyle = 'bg-[#34C759]/10 border-[#34C759]';
                    } else if (isWrongSlot) {
                      slotStyle = 'bg-[#FF3B30]/10 border-[#FF3B30]';
                    } else if (!isFeedbackMode && selectedValue) {
                      slotStyle = 'bg-primary/5 border-primary/40';
                    }

                    return (
                      <div
                        key={`match-${question.id}-${idx}`}
                        className={`p-4 rounded-2xl border-2 transition-all ${slotStyle}`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex-1 text-lg font-bold text-slate-800 dark:text-slate-100 text-right">
                            {pair.term}
                          </div>
                          <svg className="w-5 h-5 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                          </svg>
                          <select
                            value={selectedValue}
                            onChange={(e) => setOrderAnswer(idx, e.target.value)}
                            disabled={!settings.isTestMode && isFeedbackMode}
                            dir="rtl"
                            className="flex-1 bg-transparent text-lg font-medium text-slate-800 dark:text-slate-100 outline-none cursor-pointer disabled:cursor-default appearance-none text-right"
                          >
                            <option value="" disabled>בחר תשובה...</option>
                            {matchOptions.map((opt, oIdx) => (
                              <option key={`${question.id}-mopt-${oIdx}`} value={opt}>{opt}</option>
                            ))}
                          </select>
                        </div>
                        {isWrongSlot && (
                          <div className="mt-2 text-sm text-[#34C759] font-bold text-right">
                            התשובה הנכונה: {correctValue}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })()
          ) : (
            allAnswers.map((answer, index) => {
            const isSelected = currentSelected.includes(answer);
            const isCorrectAnswer = question.correct.includes(answer);

            let bgStyle = 'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700';
            let textStyle = 'text-slate-800 dark:text-slate-200';

            if (settings.isTestMode) {
              // Test Mode Styling: Just highlight selection (Blue/Indigo), no Green/Red
              if (isSelected) {
                bgStyle = 'bg-indigo-500 border-indigo-500 shadow-md transform scale-[1.02]';
                textStyle = 'text-white font-bold';
              }
            } else {
              // Standard Feedback Styling
              if (isFeedbackMode) {
                if (isCorrectAnswer) {
                  bgStyle = 'bg-[#34C759] border-[#34C759] shadow-md';
                  textStyle = 'text-white';
                } else if (isSelected) {
                  bgStyle = 'bg-[#FF3B30] border-[#FF3B30] shadow-md';
                  textStyle = 'text-white';
                }
              } else if (isSelected) {
                bgStyle = 'bg-primary border-primary shadow-md';
                textStyle = 'text-white';
              }
            }

            return (
              <button
                key={`${question.id}-${index}`}
                disabled={!settings.isTestMode && isFeedbackMode}
                onClick={() => toggleAnswer(answer)}
                className={`w-full p-5 rounded-2xl border text-right transition-all duration-200 active:scale-[0.98] ${bgStyle} ${textStyle}`}
              >
                <div className="flex items-center gap-3">
                  {/* Radio/Checkbox indicator for Test Mode clarification */}
                  {settings.isTestMode && (
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${isSelected ? 'border-white' : 'border-slate-300 dark:border-slate-600'}`}>
                      {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-white" />}
                    </div>
                  )}
                  <span className="text-lg font-medium leading-snug">{answer}</span>
                </div>
              </button>
            );
          })
          )}
        </div>
      </div>

      {/* Test Mode Navigation Strip */}
      {settings.isTestMode && (
        <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur border-t border-slate-100 dark:border-slate-800 py-3 px-4 z-20">
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide snap-x" style={{ direction: 'rtl' }}>
            {questions.map((_, index) => {
              const isActive = index === currentQuestionIndex;
              const isAnswered = questions[index] && userAnswers[questions[index].id] && userAnswers[questions[index].id].length > 0;

              return (
                <button
                  key={index}
                  onClick={() => jumpToQuestion(index)}
                  className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all snap-center ${isActive
                      ? 'bg-indigo-600 text-white scale-110 shadow-lg shadow-indigo-200/50'
                      : isAnswered
                        ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border border-slate-200 dark:border-slate-700'
                    }`}
                >
                  {index + 1}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Bottom Bar */}
      <div className="p-6 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-t border-slate-100 dark:border-slate-800 sticky bottom-0 z-10">

        {settings.isTestMode ? (
          // TEST MODE FOOTER
          <div className="flex gap-4">
            <button
              onClick={prevQuestion}
              disabled={isFirstQuestion}
              className={`px-6 py-4 rounded-2xl font-bold transition-colors ${isFirstQuestion ? 'bg-slate-100 dark:bg-slate-800 text-slate-300 dark:text-slate-600' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-300'}`}
            >
              <svg className="w-6 h-6 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" /></svg>
            </button>

            <button
              onClick={handleTestModeNext}
              className={`flex-1 py-4 text-xl font-bold rounded-2xl shadow-lg transition-all active:scale-[0.98] flex items-center justify-center gap-2 ${isLastQuestion
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-indigo-200/50'
                  : 'bg-indigo-600 text-white shadow-indigo-200/50'
                }`}
            >
              {isLastQuestion ? "סיים מבחן" : "המשך"}
              {!isLastQuestion && <svg className="w-6 h-6 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>}
            </button>
          </div>
        ) : (
          // STANDARD MODE FOOTER
          isFeedbackMode ? (
            !settings.autoAdvance ? (
              <button
                onClick={nextQuestion}
                className="w-full py-4 text-xl font-bold rounded-2xl bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900 shadow-xl shadow-slate-200 dark:shadow-none active:scale-[0.98] transition-all flex items-center justify-center gap-2 hover:bg-slate-900 dark:hover:bg-white"
              >
                {isLastQuestion ? "סיים מבחן" : "המשך לשאלה הבאה"}
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </button>
            ) : (
              <div className="flex items-center justify-center h-14">
                <span className="text-slate-500 dark:text-slate-400 font-medium animate-pulse">
                  {isLastQuestion ? "מסיים מבחן..." : "עובר לשאלה הבאה..."}
                </span>
              </div>
            )
          ) : isMulti ? (
            <Button
              label="בדיקה"
              onClick={checkMultiAnswer}
              disabled={currentSelected.length === 0}
              className="w-full py-4 text-xl"
            />
          ) : isOrder ? (
            <Button
              label="בדיקה"
              onClick={checkMultiAnswer}
              disabled={
                currentSelected.filter(Boolean).length !== (question.orders?.length || 0)
              }
              className="w-full py-4 text-xl"
            />
          ) : isMatch ? (
            <Button
              label="בדיקה"
              onClick={checkMultiAnswer}
              disabled={
                currentSelected.filter(Boolean).length !== (question.pairs?.length || 0)
              }
              className="w-full py-4 text-xl"
            />
          ) : (
            <div className="h-14 flex items-center justify-center">
              <p className="text-slate-400 dark:text-slate-500 text-sm font-medium italic">בחר את התשובה הנכונה למעלה</p>
            </div>
          )
        )}
      </div>

      {/* Confirmation Modal for Test Submission */}
      {showSubmitModal && (
        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-6 animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 w-full max-w-sm shadow-2xl space-y-6 text-center">
            <div className="w-16 h-16 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full flex items-center justify-center mx-auto text-3xl">
              🏁
            </div>
            <div>
              <h3 className="text-2xl font-black text-slate-800 dark:text-white mb-2">לסיים את המבחן?</h3>
              <p className="text-slate-500 dark:text-slate-400">האם אתה בטוח שברצונך להגיש את המבחן ולראות את התוצאות?</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowSubmitModal(false)} className="flex-1 py-3 text-slate-600 dark:text-slate-400 font-bold bg-slate-100 dark:bg-slate-800 rounded-xl">ביטול</button>
              <button onClick={submitQuiz} className="flex-1 py-3 text-white font-bold bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-lg shadow-indigo-200/50 dark:shadow-none">הגש מבחן</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuizScreen;
