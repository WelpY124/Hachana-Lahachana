
import { Question } from '../types';

// Load all .json files from subdirectories
const topicsModules = import.meta.glob('./*/*.json', { eager: true });

export const IDF_TOPICS = Object.entries(topicsModules).map(([path, mod]: [string, any]) => {
  // path is relative to this file, e.g., "./CategoryName/CategoryName.json"
  const parts = path.split('/');
  const folderName = parts[1]; // Extract category name (e.g., "CategoryName")

  // The module contents (default export is the array of questions)
  const rawQuestions = mod.default || [];

  const questions: Question[] = Array.isArray(rawQuestions) ? rawQuestions.map((q: any, index: number) => ({
    id: `${folderName}_${index}`,
    question: q.question,
    type: q.type === 'order' ? 'order' : q.type === 'match' ? 'match' : 'american',
    correct: Array.isArray(q.correct) ? q.correct : [],
    incorrect: Array.isArray(q.incorrect) ? q.incorrect : [],
    orders: Array.isArray(q.orders) ? q.orders : undefined,
    pairs: Array.isArray(q.pairs)
      ? q.pairs
          .filter((p: any) => p && typeof p.term === 'string' && typeof p.match === 'string')
          .map((p: any) => ({ term: p.term, match: p.match }))
      : undefined,
    image: typeof q.image === 'string' ? q.image : undefined,
    isHachana: q.isHachana,
    isBahad: q.isBahad
  })) : [];

  return {
    id: folderName,
    title: folderName,
    questions,
  };
});
