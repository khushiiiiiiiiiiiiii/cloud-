export type UnitKey = 'unit-1' | 'unit-2' | 'unit-3' | 'unit-4' | 'notes';
export type QuizUnitKey = 'unit-1' | 'unit-2' | 'unit-3' | 'unit-4' | 'all';

export interface FlashcardRecord {
  id: string;
  unitId: UnitKey;
  question: string;
  answer: string;
  hint: string;
  sourceNoteId: string;
  masteryLevel: number; // 0-5
  nextReviewDate: string; // YYYY-MM-DD
  createdAtIso: string;
}

export interface StudyNoteRecord {
  id: string;
  title: string;
  unitTag: string;
  summary: string;
  keyConcepts: string[];
  explanation: string;
  analogy?: string;
  gojoTip: string;
  createdAtIso: string;
}

export interface QuizAttemptRecord {
  id: string;
  unitId: QuizUnitKey;
  score: number;
  totalQuestions: number;
  correctCount: number;
  createdAtIso: string;
}

export interface StudyProfile {
  displayName: string;
  streakCount: number;
  longestStreak: number;
  lastStudyDate: string; // YYYY-MM-DD
  totalXp: number;
  studyMinutes: number;
  checkedTopics: string[];
  completedUnits: string[];
  activeDates?: string[];
}

export interface AnalyzedNoteResponse {
  title: string;
  unitTag: UnitKey;
  summary: string;
  keyConcepts: string[];
  explanation: string;
  analogy: string;
  gojoTip: string;
  flashcards: Array<{ question: string; answer: string; hint: string }>;
  quickQuiz: Array<{
    question: string;
    options: [string, string, string, string] | string[];
    correctIndex: number;
    explanation: string;
  }>;
}

export type ActiveSection = 'overview' | 'curriculum' | 'labs' | 'quiz' | 'notes' | 'flashcards';
