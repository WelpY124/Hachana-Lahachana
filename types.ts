export type QuestionType = 'american' | 'order' | 'match';

export interface MatchPair {
  term: string;
  match: string;
}

export interface Question {
  id: string;
  question: string;
  type: QuestionType;
  correct: string[];
  incorrect: string[];
  /** For 'order' questions: the correct ordered sequence the user must reproduce. */
  orders?: string[];
  /** For 'match' questions: pairs of (term, match) the user has to align via dropdowns. */
  pairs?: MatchPair[];
  /** Optional image (public URL path) shown with the question, e.g. "/topografia/q2.png". */
  image?: string;
  isHachana?: boolean;
  isBahad?: boolean;
}

export interface HistoryItem {
  question: Question;
  userSelected: string[];
  isCorrect: boolean;
  timestamp: number;
}

export interface User {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
}

export interface QuizResult {
  id: string;
  topicTitle: string;
  score: number;
  totalQuestions: number;
  date: number;
  duration: number; // in seconds
}

export type AppScreen = 'MENU' | 'QUIZ' | 'SUMMARY' | 'SETTINGS' | 'HISTORY' | 'QUESTIONS';

export interface QuizSettings {
  isDarkMode: boolean;
  randomizeAnswers: boolean;
  randomizeQuestions: boolean;
  autoAdvance: boolean;
  customMode: boolean;
  filterHachana: boolean;
  filterBahad: boolean;
  isTestMode: boolean; // New Test Mode
  isSoundEnabled: boolean; // New Sound Toggle
  feedbackDuration: number;
  disabledTopics?: string[]; // New: Exclude specific topics
}

export interface QuizState {
  user: User | null;
  screen: AppScreen;
  questions: Question[];
  currentQuestionIndex: number;
  history: HistoryItem[];
  currentSelected: string[];
  userAnswers: Record<string, string[]>; // New: Store answers for test mode navigation { [questionId]: [answers] }
  isFeedbackMode: boolean;
  isWrong: boolean;
  settings: QuizSettings;

  // History Fields
  pastQuizzes: QuizResult[];
  wrongQuestionIds: string[];
  quizStartTime: number;
  currentTopicTitle: string;

  // Practice Mode Fields
  savedMainQuizState: ActiveQuizState | null;
  isPracticeMode: boolean;

  // Actions
  setScreen: (screen: AppScreen) => void;
  updateSettings: (settings: Partial<QuizSettings>) => void;
  toggleTopicStatus: (topicTitle: string) => void; // New
  startQuiz: (questions: Question[], topicTitle: string, isPractice?: boolean) => void;
  toggleAnswer: (answer: string) => void;
  setOrderAnswer: (index: number, value: string) => void; // For 'order' type questions
  checkMultiAnswer: () => void;
  nextQuestion: () => void;
  prevQuestion: () => void; // New
  jumpToQuestion: (index: number) => void; // New
  submitQuiz: () => void; // New
  resetQuiz: () => void;
  clearHistory: () => void;
  restoreMainQuiz: () => void; // New: Restore main quiz state

  // Troll features
  showTrollVideo: boolean;
  hideTrollVideo: () => void;
}

export interface ActiveQuizState {
  questions: Question[];
  currentQuestionIndex: number;
  history: HistoryItem[];
  currentSelected: string[];
  userAnswers: Record<string, string[]>;
  isFeedbackMode: boolean;
  isWrong: boolean;
  quizStartTime: number;
  currentTopicTitle: string;
}
