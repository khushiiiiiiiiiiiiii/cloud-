import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { STARTER_FLASHCARDS } from '../data/curriculum';
import {
  FlashcardRecord,
  QuizAttemptRecord,
  StudyNoteRecord,
  StudyProfile,
  UnitKey,
} from '../types';

const STORAGE_KEYS = {
  profile: 'six_eyes_profile_v1',
  flashcards: 'six_eyes_flashcards_v1',
  notes: 'six_eyes_notes_v1',
  attempts: 'six_eyes_attempts_v1',
} as const;

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysIso(baseIso: string, days: number): string {
  const d = new Date(`${baseIso}T00:00:00`);
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getDaysDifference(fromIso: string, toIso: string): number {
  const a = new Date(`${fromIso}T00:00:00`).getTime();
  const b = new Date(`${toIso}T00:00:00`).getTime();
  return Math.round((b - a) / 86400000);
}

export function makeSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 9);
  return `${prefix}-${Date.now()}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 120);
}

export function defaultProfile(displayName = 'Scholar'): StudyProfile {
  const today = getTodayIso();
  return {
    displayName: displayName.slice(0, 100) || 'Scholar',
    streakCount: 1,
    longestStreak: 1,
    lastStudyDate: today,
    totalXp: 0,
    studyMinutes: 0,
    checkedTopics: [],
    completedUnits: [],
    activeDates: [today],
  };
}

export function defaultFlashcards(): FlashcardRecord[] {
  const today = getTodayIso();
  return STARTER_FLASHCARDS.map((card) => ({
    id: card.id,
    unitId: card.unitId,
    question: card.question,
    answer: card.answer,
    hint: card.hint,
    sourceNoteId: '',
    masteryLevel: 0,
    nextReviewDate: today,
    createdAtIso: new Date().toISOString(),
  }));
}

export function applyStudyActivity(profile: StudyProfile, xpGain: number, minutesGain = 1): StudyProfile {
  const today = getTodayIso();
  let nextStreak = profile.streakCount;
  if (profile.lastStudyDate === today) {
    nextStreak = Math.max(1, profile.streakCount);
  } else {
    const diff = getDaysDifference(profile.lastStudyDate, today);
    nextStreak = diff === 1 ? profile.streakCount + 1 : 1;
  }
  const activeSet = new Set(profile.activeDates || []);
  activeSet.add(today);
  const recentActive = Array.from(activeSet).sort().slice(-30);

  return {
    ...profile,
    streakCount: Math.min(3650, nextStreak),
    longestStreak: Math.min(3650, Math.max(profile.longestStreak, nextStreak)),
    lastStudyDate: today,
    totalXp: Math.min(1000000, profile.totalXp + xpGain),
    studyMinutes: Math.min(100000, profile.studyMinutes + minutesGain),
    activeDates: recentActive,
  };
}

// ---- Local Storage Helpers ----
export function loadLocalState(): {
  profile: StudyProfile;
  flashcards: FlashcardRecord[];
  notes: StudyNoteRecord[];
  attempts: QuizAttemptRecord[];
} {
  try {
    const pRaw = localStorage.getItem(STORAGE_KEYS.profile);
    const fRaw = localStorage.getItem(STORAGE_KEYS.flashcards);
    const nRaw = localStorage.getItem(STORAGE_KEYS.notes);
    const aRaw = localStorage.getItem(STORAGE_KEYS.attempts);

    const profile: StudyProfile = pRaw ? JSON.parse(pRaw) : defaultProfile();
    const flashcards: FlashcardRecord[] = fRaw ? JSON.parse(fRaw) : defaultFlashcards();
    const notes: StudyNoteRecord[] = nRaw ? JSON.parse(nRaw) : [];
    const attempts: QuizAttemptRecord[] = aRaw ? JSON.parse(aRaw) : [];

    return {
      profile,
      flashcards: flashcards.length > 0 ? flashcards : defaultFlashcards(),
      notes,
      attempts,
    };
  } catch {
    return {
      profile: defaultProfile(),
      flashcards: defaultFlashcards(),
      notes: [],
      attempts: [],
    };
  }
}

export function saveLocalProfile(profile: StudyProfile) {
  try {
    localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
  } catch {
    // ignore storage errors
  }
}

export function saveLocalFlashcards(flashcards: FlashcardRecord[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.flashcards, JSON.stringify(flashcards));
  } catch {
    // ignore
  }
}

export function saveLocalNotes(notes: StudyNoteRecord[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.notes, JSON.stringify(notes));
  } catch {
    // ignore
  }
}

export function saveLocalAttempts(attempts: QuizAttemptRecord[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.attempts, JSON.stringify(attempts));
  } catch {
    // ignore
  }
}

// ---- Firestore Sync Helpers (strictly matching firebase-blueprint.json) ----
export async function loadCloudStudyData(userId: string, fallbackName: string) {
  const profilePath = `users/${userId}/profile/main`;
  const cardsPath = `users/${userId}/flashcards`;
  const notesPath = `users/${userId}/notes`;
  const attemptsPath = `users/${userId}/quizAttempts`;

  let profile: StudyProfile | null = null;
  try {
    const snap = await getDoc(doc(db, 'users', userId, 'profile', 'main'));
    if (snap.exists()) {
      const d = snap.data();
      profile = {
        displayName: String(d.displayName || fallbackName).slice(0, 100),
        streakCount: Number(d.streakCount || 1),
        longestStreak: Number(d.longestStreak || 1),
        lastStudyDate: String(d.lastStudyDate || getTodayIso()),
        totalXp: Number(d.totalXp || 0),
        studyMinutes: Number(d.studyMinutes || 0),
        checkedTopics: Array.isArray(d.checkedTopics) ? d.checkedTopics.map(String).slice(0, 100) : [],
        completedUnits: Array.isArray(d.completedUnits) ? d.completedUnits.map(String).slice(0, 10) : [],
        activeDates: [String(d.lastStudyDate || getTodayIso())],
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, profilePath);
  }

  let flashcards: FlashcardRecord[] = [];
  try {
    const q = query(collection(db, cardsPath), where('ownerId', '==', userId), limit(100));
    const snap = await getDocs(q);
    flashcards = snap.docs.map((item) => {
      const d = item.data();
      return {
        id: item.id,
        unitId: (['unit-1', 'unit-2', 'unit-3', 'unit-4', 'notes'].includes(d.unitId)
          ? d.unitId
          : 'notes') as UnitKey,
        question: String(d.question || ''),
        answer: String(d.answer || ''),
        hint: String(d.hint || ''),
        sourceNoteId: String(d.sourceNoteId || ''),
        masteryLevel: Math.max(0, Math.min(5, Number(d.masteryLevel || 0))),
        nextReviewDate: String(d.nextReviewDate || getTodayIso()),
        createdAtIso: d.createdAt?.toDate ? d.createdAt.toDate().toISOString() : new Date().toISOString(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, cardsPath);
  }

  let notes: StudyNoteRecord[] = [];
  try {
    const q = query(collection(db, notesPath), where('ownerId', '==', userId), limit(40));
    const snap = await getDocs(q);
    notes = snap.docs.map((item) => {
      const d = item.data();
      return {
        id: item.id,
        title: String(d.title || 'Untitled Note'),
        unitTag: String(d.unitTag || 'notes'),
        summary: String(d.summary || ''),
        keyConcepts: Array.isArray(d.keyConcepts) ? d.keyConcepts.map(String) : [],
        explanation: String(d.explanation || ''),
        gojoTip: String(d.gojoTip || ''),
        createdAtIso: d.createdAt?.toDate ? d.createdAt.toDate().toISOString() : new Date().toISOString(),
      };
    });
    notes.sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, notesPath);
  }

  let attempts: QuizAttemptRecord[] = [];
  try {
    const q = query(collection(db, attemptsPath), where('ownerId', '==', userId), limit(50));
    const snap = await getDocs(q);
    attempts = snap.docs.map((item) => {
      const d = item.data();
      return {
        id: item.id,
        unitId: d.unitId || 'all',
        score: Number(d.score || 0),
        totalQuestions: Number(d.totalQuestions || 1),
        correctCount: Number(d.correctCount || 0),
        createdAtIso: d.createdAt?.toDate ? d.createdAt.toDate().toISOString() : new Date().toISOString(),
      };
    });
    attempts.sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, attemptsPath);
  }

  return { profile, flashcards, notes, attempts };
}

export async function upsertCloudProfile(userId: string, profile: StudyProfile, isNew: boolean) {
  const path = `users/${userId}/profile/main`;
  const payload = {
    displayName: profile.displayName.slice(0, 100) || 'Scholar',
    streakCount: Math.max(0, Math.min(3650, Math.round(profile.streakCount))),
    longestStreak: Math.max(0, Math.min(3650, Math.round(profile.longestStreak))),
    lastStudyDate: /^\d{4}-\d{2}-\d{2}$/.test(profile.lastStudyDate) ? profile.lastStudyDate : getTodayIso(),
    totalXp: Math.max(0, Math.min(1000000, Math.round(profile.totalXp))),
    studyMinutes: Math.max(0, Math.min(100000, Math.round(profile.studyMinutes))),
    checkedTopics: profile.checkedTopics.map((s) => String(s).slice(0, 64)).slice(0, 100),
    completedUnits: profile.completedUnits.map((s) => String(s).slice(0, 32)).slice(0, 10),
    updatedAt: serverTimestamp(),
  };
  try {
    if (isNew) {
      await setDoc(doc(db, 'users', userId, 'profile', 'main'), {
        userId,
        ...payload,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'users', userId, 'profile', 'main'), payload);
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function createCloudFlashcard(userId: string, card: FlashcardRecord) {
  const path = `users/${userId}/flashcards/${card.id}`;
  try {
    await setDoc(doc(db, 'users', userId, 'flashcards', card.id), {
      ownerId: userId,
      unitId: ['unit-1', 'unit-2', 'unit-3', 'unit-4', 'notes'].includes(card.unitId)
        ? card.unitId
        : 'notes',
      question: card.question.trim().slice(0, 500) || 'Question',
      answer: card.answer.trim().slice(0, 1500) || 'Answer',
      hint: card.hint.trim().slice(0, 300),
      sourceNoteId: card.sourceNoteId.slice(0, 128),
      masteryLevel: Math.max(0, Math.min(5, Math.round(card.masteryLevel))),
      nextReviewDate: /^\d{4}-\d{2}-\d{2}$/.test(card.nextReviewDate)
        ? card.nextReviewDate
        : getTodayIso(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCloudFlashcardMastery(
  userId: string,
  cardId: string,
  masteryLevel: number,
  nextReviewDate: string,
) {
  const path = `users/${userId}/flashcards/${cardId}`;
  try {
    await updateDoc(doc(db, 'users', userId, 'flashcards', cardId), {
      masteryLevel: Math.max(0, Math.min(5, Math.round(masteryLevel))),
      nextReviewDate,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCloudFlashcard(userId: string, cardId: string) {
  const path = `users/${userId}/flashcards/${cardId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'flashcards', cardId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createCloudNote(userId: string, note: StudyNoteRecord) {
  const path = `users/${userId}/notes/${note.id}`;
  try {
    await setDoc(doc(db, 'users', userId, 'notes', note.id), {
      ownerId: userId,
      title: note.title.trim().slice(0, 160) || 'Class Note',
      unitTag: note.unitTag.trim().slice(0, 40) || 'notes',
      summary: note.summary.trim().slice(0, 4000) || 'Summary',
      keyConcepts: note.keyConcepts.map((c) => String(c).slice(0, 300)).slice(0, 20),
      explanation: note.explanation.trim().slice(0, 10000) || 'Explanation',
      gojoTip: note.gojoTip.trim().slice(0, 500) || 'Stay focused.',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteCloudNote(userId: string, noteId: string) {
  const path = `users/${userId}/notes/${noteId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'notes', noteId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createCloudQuizAttempt(userId: string, attempt: QuizAttemptRecord) {
  const path = `users/${userId}/quizAttempts/${attempt.id}`;
  try {
    const total = Math.max(1, Math.min(50, Math.round(attempt.totalQuestions)));
    const correct = Math.max(0, Math.min(total, Math.round(attempt.correctCount)));
    await setDoc(doc(db, 'users', userId, 'quizAttempts', attempt.id), {
      ownerId: userId,
      unitId: ['unit-1', 'unit-2', 'unit-3', 'unit-4', 'all'].includes(attempt.unitId)
        ? attempt.unitId
        : 'all',
      score: Math.max(0, Math.min(100, Math.round(attempt.score))),
      totalQuestions: total,
      correctCount: correct,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
