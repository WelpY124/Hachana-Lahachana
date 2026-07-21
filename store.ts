import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AppScreen, HistoryItem, Question, QuizResult, QuizSettings, QuizState } from './types';

const TROLL_EMAIL = 'XXX@gmail.com'.toLowerCase();

// Enumerate troll sound folders at build time via Vite glob.
// Files live at the project root (not in public/) so Vite handles them as proper bundled assets.
const _goodModules = import.meta.glob('./troll-sounds-good/*.mp3', { eager: true, query: '?url', import: 'default' });
const _badModules = import.meta.glob('./troll-sounds-bad/*.mp3', { eager: true, query: '?url', import: 'default' });
const trollGoodSounds: string[] = Object.values(_goodModules) as string[];
const trollBadSounds: string[] = Object.values(_badModules) as string[];

const randomFrom = (arr: string[]) => arr[Math.floor(Math.random() * arr.length)];

// Compare a user's selected answers against a question's expected solution.
// Handles 'american' (set equality), 'order' (positional equality) and 'match' (per-pair value).
const isAnswerCorrect = (question: Question, selected: string[]): boolean => {
  if (question.type === 'order') {
    const orders = question.orders || [];
    if (orders.length === 0) return false;
    if (selected.length !== orders.length) return false;
    return orders.every((v, i) => selected[i] === v);
  }
  if (question.type === 'match') {
    const pairs = question.pairs || [];
    if (pairs.length === 0) return false;
    if (selected.length !== pairs.length) return false;
    return pairs.every((p, i) => selected[i] === p.match);
  }
  const allCorrectSelected = question.correct.every((ans) => selected.includes(ans));
  const noIncorrectSelected = selected.every((ans) => question.correct.includes(ans));
  return allCorrectSelected && noIncorrectSelected && selected.length === question.correct.length;
};

// Web Audio API Helper
const playSound = (type: 'correct' | 'incorrect' | 'end', userEmail?: string | null) => {
  try {
    let src = '';
    if (type === 'correct') {
      src =
        userEmail === TROLL_EMAIL && trollGoodSounds.length > 0 ? randomFrom(trollGoodSounds) : '/correct-sound.mp3';
    } else if (type === 'incorrect') {
      src = userEmail === TROLL_EMAIL && trollBadSounds.length > 0 ? randomFrom(trollBadSounds) : '/wrong-sound.mp3';
    } else if (type === 'end') src = '/end-test.mp3';

    const audio = new Audio(src);
    audio.volume = 0.5;
    audio.play().catch((e) => console.error('Audio play failed', e));
  } catch (e) {
    console.error('Audio initialization failed', e);
  }
};

export const useQuizStore = create<QuizState>()(
  persist(
    (set, get) => ({
      screen: 'MENU',
      user: null,
      showTrollVideo: false,
      hideTrollVideo: () => set({ showTrollVideo: false }),
      questions: [],
      currentQuestionIndex: 0,
      history: [],
      currentSelected: [],
      userAnswers: {},
      isFeedbackMode: false,
      isWrong: false,
      settings: {
        isDarkMode: true,
        randomizeAnswers: true,
        randomizeQuestions: true,
        autoAdvance: true,
        customMode: false,
        filterHachana: false,
        filterBahad: false, // Default OFF
        isTestMode: false,
        isSoundEnabled: true, // Default ON
        feedbackDuration: 1000,
        disabledTopics: [],
      },

      pastQuizzes: [],
      wrongQuestionIds: [],
      quizStartTime: 0,
      currentTopicTitle: '',

      // Practice Mode Fields
      savedMainQuizState: null,
      isPracticeMode: false,

      setScreen: (screen: AppScreen) => set({ screen }),

      updateSettings: (newSettings: Partial<QuizSettings>) =>
        set((state) => ({ settings: { ...state.settings, ...newSettings } })),

      toggleTopicStatus: (topicTitle: string) =>
        set((state) => {
          const disabledTopics = state.settings.disabledTopics || [];
          const isDisabled = disabledTopics.includes(topicTitle);
          return {
            settings: {
              ...state.settings,
              disabledTopics: isDisabled
                ? disabledTopics.filter((t) => t !== topicTitle)
                : [...disabledTopics, topicTitle],
            },
          };
        }),

      startQuiz: (questions: Question[], topicTitle: string, isPractice = false) => {
        const state = get();
        const { settings } = state;

        let savedMainQuizState = state.savedMainQuizState;
        let isPracticeMode = state.isPracticeMode;

        // Logic for Practice Mode
        if (isPractice) {
          // If we are currently in a main quiz (not practice) and there are questions, save it
          if (!state.isPracticeMode && state.questions.length > 0) {
            savedMainQuizState = {
              questions: state.questions,
              currentQuestionIndex: state.currentQuestionIndex,
              history: state.history,
              currentSelected: state.currentSelected,
              userAnswers: state.userAnswers,
              isFeedbackMode: state.isFeedbackMode,
              isWrong: state.isWrong,
              quizStartTime: state.quizStartTime,
              currentTopicTitle: state.currentTopicTitle,
            };
          }
          // If we are already in practice mode, we keep the existing savedMainQuizState
          isPracticeMode = true;
        } else {
          // If starting a normal quiz, clear any saved state
          savedMainQuizState = null;
          isPracticeMode = false;
        }

        let questionsToUse: Question[] = [];

        if (settings.customMode) {
          // If no filters are selected, show nothing (or show all? usually filters are additive)
          // Current logic implies: if custom mode is ON, and filters are ON, we select those.
          // If custom mode is ON but NO filters are ON, what happens? Currently it would be empty.
          // Let's implement additive logic:

          if (settings.filterHachana || settings.filterBahad) {
            let filteredQs: Question[] = [];
            if (settings.filterHachana) {
              filteredQs = [...filteredQs, ...questions.filter((q) => q.isHachana)];
            }
            if (settings.filterBahad) {
              filteredQs = [...filteredQs, ...questions.filter((q) => q.isBahad)];
            }
            // Remove duplicates
            const unique = new Set(filteredQs);
            questionsToUse = Array.from(unique);
          } else {
            // If custom mode is on but no filters selected, maybe default to all?
            // Or typically, custom mode implies RESTRICTION. So empty is correct, or just all.
            // Let's keep it empty or user should select a filter.
            // Actually, if they haven't selected anything, maybe just show original questions?
            // No, let's assume they want to filter.
            questionsToUse = [];
          }
        } else {
          questionsToUse = questions;
        }

        const finalQuestions = settings.randomizeQuestions
          ? [...questionsToUse].sort(() => Math.random() - 0.5)
          : questionsToUse;

        set({
          questions: finalQuestions,
          currentQuestionIndex: 0,
          history: [],
          currentSelected: [],
          userAnswers: {},
          screen: 'QUIZ',
          isFeedbackMode: false,
          isWrong: false,
          quizStartTime: Date.now(),
          currentTopicTitle: topicTitle,
          savedMainQuizState,
          isPracticeMode,
        });
      },

      toggleAnswer: (answer: string) => {
        const {
          questions,
          currentQuestionIndex,
          currentSelected,
          isFeedbackMode,
          settings,
          wrongQuestionIds,
          userAnswers,
        } = get();

        const currentQ = questions[currentQuestionIndex];
        // Order- and match-type questions use setOrderAnswer instead.
        if (currentQ?.type === 'order' || currentQ?.type === 'match') return;

        // TEST MODE LOGIC (Silent)
        if (settings.isTestMode) {
          const question = questions[currentQuestionIndex];
          const isMulti = question.correct.length > 1;
          let newSelected: string[] = [];

          if (!isMulti) {
            newSelected = [answer];
          } else {
            newSelected = currentSelected.includes(answer)
              ? currentSelected.filter((a) => a !== answer)
              : [...currentSelected, answer];
          }

          const newUserAnswers = { ...userAnswers, [question.id]: newSelected };

          set({
            currentSelected: newSelected,
            userAnswers: newUserAnswers,
          });

          return;
        }

        // NORMAL MODE LOGIC
        if (isFeedbackMode) return;

        const question = questions[currentQuestionIndex];
        const isMulti = question.correct.length > 1;

        if (!isMulti) {
          const isCorrect = question.correct.includes(answer);

          // PLAY SOUND
          const isTrollUser = get().user?.email?.toLowerCase() === TROLL_EMAIL;
          if (settings.isSoundEnabled || isTrollUser) {
            playSound(isCorrect ? 'correct' : 'incorrect', get().user?.email);
          }

          const newHistoryItem: HistoryItem = {
            question,
            userSelected: [answer],
            isCorrect,
            timestamp: Date.now(),
          };

          let newWrongIds = [...wrongQuestionIds];
          if (isCorrect) {
            newWrongIds = newWrongIds.filter((id) => id !== question.id);
          } else {
            if (!newWrongIds.includes(question.id)) {
              newWrongIds.push(question.id);
            }
          }

          set({
            currentSelected: [answer],
            isFeedbackMode: true,
            isWrong: !isCorrect,
            history: [...get().history, newHistoryItem],
            wrongQuestionIds: newWrongIds,
          });

          if (settings.autoAdvance) {
            setTimeout(() => {
              get().nextQuestion();
            }, settings.feedbackDuration);
          }
        } else {
          set((state) => ({
            currentSelected: state.currentSelected.includes(answer)
              ? state.currentSelected.filter((a) => a !== answer)
              : [...state.currentSelected, answer],
          }));
        }
      },

      setOrderAnswer: (index: number, value: string) => {
        const { questions, currentQuestionIndex, currentSelected, settings, userAnswers, isFeedbackMode } = get();
        const question = questions[currentQuestionIndex];
        if (!question || (question.type !== 'order' && question.type !== 'match')) return;
        if (!settings.isTestMode && isFeedbackMode) return;

        const total = question.type === 'order' ? (question.orders || []).length : (question.pairs || []).length;
        const next = Array.from({ length: total }, (_, i) => currentSelected[i] ?? '');
        next[index] = value;

        if (settings.isTestMode) {
          const newUserAnswers = { ...userAnswers, [question.id]: next };
          set({ currentSelected: next, userAnswers: newUserAnswers });
        } else {
          set({ currentSelected: next });
        }
      },

      checkMultiAnswer: () => {
        const { questions, currentQuestionIndex, currentSelected, settings, wrongQuestionIds, userAnswers } = get();

        // TEST MODE LOGIC
        if (settings.isTestMode) {
          return;
        }

        // NORMAL MODE
        const question = questions[currentQuestionIndex];

        const isCorrect = isAnswerCorrect(question, currentSelected);

        // PLAY SOUND
        const isTrollUser = get().user?.email?.toLowerCase() === TROLL_EMAIL;
        if (settings.isSoundEnabled || isTrollUser) {
          playSound(isCorrect ? 'correct' : 'incorrect', get().user?.email);
        }

        const newHistoryItem: HistoryItem = {
          question,
          userSelected: [...currentSelected],
          isCorrect,
          timestamp: Date.now(),
        };

        let newWrongIds = [...wrongQuestionIds];
        if (isCorrect) {
          newWrongIds = newWrongIds.filter((id) => id !== question.id);
        } else {
          if (!newWrongIds.includes(question.id)) {
            newWrongIds.push(question.id);
          }
        }

        set({
          isFeedbackMode: true,
          isWrong: !isCorrect,
          history: [...get().history, newHistoryItem],
          wrongQuestionIds: newWrongIds,
        });

        if (settings.autoAdvance) {
          setTimeout(() => {
            get().nextQuestion();
          }, settings.feedbackDuration);
        }
      },

      nextQuestion: () => {
        const state = get();
        if (state.screen !== 'QUIZ') return;

        const nextIndex = state.currentQuestionIndex + 1;

        if (state.settings.isTestMode) {
          if (nextIndex < state.questions.length) {
            const nextQ = state.questions[nextIndex];
            const savedAnswer = state.userAnswers[nextQ.id] || [];
            set({
              currentQuestionIndex: nextIndex,
              currentSelected: savedAnswer,
            });
          }
          return;
        }

        const isFinished = nextIndex >= state.questions.length;

        let updates: Partial<QuizState> = {
          isFeedbackMode: false,
          isWrong: false,
          currentSelected: [],
          currentQuestionIndex: nextIndex,
          screen: isFinished ? 'SUMMARY' : 'QUIZ',
        };

        if (isFinished) {
          // PLAY END SOUND
          const isTrollUser = state.user?.email?.toLowerCase() === TROLL_EMAIL;
          if (state.settings.isSoundEnabled || isTrollUser) {
            playSound('end', state.user?.email);
          }

          const duration = Math.floor((Date.now() - state.quizStartTime) / 1000);
          const score = state.history.filter((h) => h.isCorrect).length;

          const result: QuizResult = {
            id: Date.now().toString(),
            topicTitle: state.currentTopicTitle,
            score,
            totalQuestions: state.questions.length,
            date: Date.now(),
            duration,
          };

          updates = { ...updates, pastQuizzes: [result, ...state.pastQuizzes] };
        }

        set(updates);
      },

      prevQuestion: () => {
        const state = get();
        if (state.currentQuestionIndex > 0) {
          const prevIndex = state.currentQuestionIndex - 1;
          const prevQ = state.questions[prevIndex];
          const savedAnswer = state.userAnswers[prevQ.id] || [];

          set({
            currentQuestionIndex: prevIndex,
            currentSelected: savedAnswer,
          });
        }
      },

      jumpToQuestion: (index: number) => {
        const state = get();
        if (index >= 0 && index < state.questions.length) {
          const q = state.questions[index];
          const savedAnswer = state.userAnswers[q.id] || [];

          set({
            currentQuestionIndex: index,
            currentSelected: savedAnswer,
          });
        }
      },

      submitQuiz: () => {
        const state = get();
        const { questions, userAnswers, wrongQuestionIds } = state;

        const finalHistory: HistoryItem[] = questions.map((q) => {
          const selected = userAnswers[q.id] || [];
          const isCorrect = selected.length > 0 && isAnswerCorrect(q, selected);

          return {
            question: q,
            userSelected: selected,
            isCorrect,
            timestamp: Date.now(),
          };
        });

        let newWrongIds = [...wrongQuestionIds];
        finalHistory.forEach((item) => {
          if (item.isCorrect) {
            newWrongIds = newWrongIds.filter((id) => id !== item.question.id);
          } else {
            if (!newWrongIds.includes(item.question.id)) {
              newWrongIds.push(item.question.id);
            }
          }
        });

        // PLAY END SOUND
        const isTrollUser = state.user?.email?.toLowerCase() === TROLL_EMAIL;
        if (state.settings.isSoundEnabled || isTrollUser) {
          playSound('end', state.user?.email);
        }

        const duration = Math.floor((Date.now() - state.quizStartTime) / 1000);
        const score = finalHistory.filter((h) => h.isCorrect).length;

        const result: QuizResult = {
          id: Date.now().toString(),
          topicTitle: state.currentTopicTitle,
          score,
          totalQuestions: questions.length,
          date: Date.now(),
          duration,
        };

        set({
          history: finalHistory,
          pastQuizzes: [result, ...state.pastQuizzes],
          wrongQuestionIds: newWrongIds,
          screen: 'SUMMARY',
        });
      },

      resetQuiz: () => {
        set({
          screen: 'MENU',
          questions: [],
          currentQuestionIndex: 0,
          history: [],
          currentSelected: [],
          userAnswers: {},
          isFeedbackMode: false,
          isWrong: false,
          savedMainQuizState: null,
          isPracticeMode: false,
        });
      },

      clearHistory: () => set({ pastQuizzes: [], wrongQuestionIds: [] }),

      restoreMainQuiz: () => {
        const { savedMainQuizState } = get();
        if (savedMainQuizState) {
          set({
            ...savedMainQuizState,
            savedMainQuizState: null,
            isPracticeMode: false,
            screen: 'QUIZ',
          });
        } else {
          // Fallback if no state to restore (should not happen if button hidden)
          set({ screen: 'MENU', isPracticeMode: false });
        }
      },
    }),
    {
      name: 'quiz-storage',
      partialize: (state) => ({
        settings: state.settings,
        pastQuizzes: state.pastQuizzes,
        wrongQuestionIds: state.wrongQuestionIds,
        user: state.user,
        screen: state.screen,
        // Persist active quiz state
        questions: state.questions,
        currentQuestionIndex: state.currentQuestionIndex,
        history: state.history,
        userAnswers: state.userAnswers,
        quizStartTime: state.quizStartTime,
        currentTopicTitle: state.currentTopicTitle,
        currentSelected: state.currentSelected,
        isFeedbackMode: state.isFeedbackMode,
        isWrong: state.isWrong,
        savedMainQuizState: state.savedMainQuizState,
        isPracticeMode: state.isPracticeMode,
      }),
    },
  ),
);
