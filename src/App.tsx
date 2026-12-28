import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  ArrowRight,
  Flame,
  LogOut,
  Pause,
  Play,
  RefreshCw,
} from 'lucide-react';
import {
  ASSETS,
  COURSE_UNITS,
  CourseUnit,
  GOJO_QUOTES,
} from './data/curriculum';
import {
  auth,
  signInWithGoogle,
  signOutUser,
  testConnection,
} from './firebase';
import {
  ActiveSection,
  AnalyzedNoteResponse,
  FlashcardRecord,
  QuizAttemptRecord,
  QuizUnitKey,
  StudyNoteRecord,
  StudyProfile,
  UnitKey,
} from './types';
import { FOCUS_TRACKS, FocusTrack, musicEngine } from './utils/musicEngine';
import {
  addDaysIso,
  applyStudyActivity,
  createCloudFlashcard,
  createCloudNote,
  createCloudQuizAttempt,
  defaultFlashcards,
  defaultProfile,
  deleteCloudFlashcard,
  deleteCloudNote,
  getTodayIso,
  loadCloudStudyData,
  loadLocalState,
  makeSafeId,
  saveLocalAttempts,
  saveLocalFlashcards,
  saveLocalNotes,
  saveLocalProfile,
  updateCloudFlashcardMastery,
  upsertCloudProfile,
} from './utils/studyStore';
import { CurriculumView } from './components/CurriculumView';
import { InteractiveLabsView } from './components/InteractiveLabsView';
import { QuizView } from './components/QuizView';
import { NotesAiView } from './components/NotesAiView';
import { FlashcardsView } from './components/FlashcardsView';
import { MusicBar } from './components/MusicBar';

const TOTAL_TOPICS = COURSE_UNITS.reduce((sum, u) => sum + u.topics.length, 0);

const NAV_ITEMS: Array<{ id: ActiveSection; label: string }> = [
  { id: 'curriculum', label: 'Curriculum' },
  { id: 'labs', label: 'Labs' },
  { id: 'quiz', label: 'Quiz' },
  { id: 'notes', label: 'Notes AI' },
  { id: 'flashcards', label: 'Flashcards' },
];

export default function App() {
  const initialLocal = useMemo(() => loadLocalState(), []);

  const [activeSection, setActiveSection] = useState<ActiveSection>('overview');
  const [curriculumTargetUnit, setCurriculumTargetUnit] = useState<CourseUnit['id']>('unit-1');
  const [labTargetUnit, setLabTargetUnit] = useState<CourseUnit['id']>('unit-1');
  const [quizTargetUnit, setQuizTargetUnit] = useState<QuizUnitKey>('all');

  // Study State
  const [profile, setProfile] = useState<StudyProfile>(initialLocal.profile);
  const [flashcards, setFlashcards] = useState<FlashcardRecord[]>(initialLocal.flashcards);
  const [notes, setNotes] = useState<StudyNoteRecord[]>(initialLocal.notes);
  const [attempts, setAttempts] = useState<QuizAttemptRecord[]>(initialLocal.attempts);

  // Auth State
  const [user, setUser] = useState<User | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authMessage, setAuthMessage] = useState('');

  // Motivation Quote State
  const [quoteIdx, setQuoteIdx] = useState(0);

  // Music State
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [trackId, setTrackId] = useState<FocusTrack['id']>('six-eyes');
  const [volume, setVolume] = useState(0.35);

  useEffect(() => {
    testConnection();
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) return;
      try {
        const cloud = await loadCloudStudyData(nextUser.uid, nextUser.displayName || 'Scholar');
        if (cloud.profile) {
          setProfile(cloud.profile);
          saveLocalProfile(cloud.profile);
        } else {
          const seeded = {
            ...loadLocalState().profile,
            displayName: (nextUser.displayName || 'Scholar').slice(0, 100),
          };
          await upsertCloudProfile(nextUser.uid, seeded, true);
          setProfile(seeded);
          saveLocalProfile(seeded);
        }

        if (cloud.flashcards.length > 0) {
          setFlashcards(cloud.flashcards);
          saveLocalFlashcards(cloud.flashcards);
        } else {
          const starters = defaultFlashcards();
          setFlashcards(starters);
          saveLocalFlashcards(starters);
          await Promise.all(
            starters.slice(0, 8).map((card) => createCloudFlashcard(nextUser.uid, card)),
          );
        }

        setNotes(cloud.notes);
        saveLocalNotes(cloud.notes);
        setAttempts(cloud.attempts);
        saveLocalAttempts(cloud.attempts);
      } catch (err) {
        console.error('Failed to sync cloud study data:', err);
        setAuthMessage('Could not sync cloud data right now. Changes are saved locally.');
      }
    });
    return unsub;
  }, []);

  const handleSignIn = async () => {
    setAuthBusy(true);
    setAuthMessage('');
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthMessage(err instanceof Error ? err.message : 'Sign-in cancelled or failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthBusy(true);
    try {
      await signOutUser();
    } finally {
      setAuthBusy(false);
    }
  };

  const commitProfile = (next: StudyProfile) => {
    setProfile(next);
    saveLocalProfile(next);
    if (user) {
      upsertCloudProfile(user.uid, next, false).catch((err) => console.error(err));
    }
  };

  const handleToggleTopic = (topicId: string) => {
    const exists = profile.checkedTopics.includes(topicId);
    const nextTopics = exists
      ? profile.checkedTopics.filter((id) => id !== topicId)
      : [...profile.checkedTopics, topicId];

    const completedUnits = COURSE_UNITS.filter((unit) =>
      unit.topics.every((t) => nextTopics.includes(t.id)),
    ).map((u) => u.id);

    const updatedBase = exists ? profile : applyStudyActivity(profile, 25, 4);
    const nextProfile: StudyProfile = {
      ...updatedBase,
      checkedTopics: nextTopics,
      completedUnits,
    };
    if (!exists) musicEngine.playChime('correct');
    commitProfile(nextProfile);
  };

  const handleCompleteQuiz = (unitId: QuizUnitKey, correctCount: number, totalQuestions: number) => {
    const score = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
    const attempt: QuizAttemptRecord = {
      id: makeSafeId('quiz'),
      unitId,
      score,
      totalQuestions,
      correctCount,
      createdAtIso: new Date().toISOString(),
    };
    const nextAttempts = [attempt, ...attempts].slice(0, 50);
    setAttempts(nextAttempts);
    saveLocalAttempts(nextAttempts);
    if (user) {
      createCloudQuizAttempt(user.uid, attempt).catch((err) => console.error(err));
    }
    const nextProfile = applyStudyActivity(profile, correctCount * 15, Math.max(2, totalQuestions));
    musicEngine.playChime('complete');
    commitProfile(nextProfile);
  };

  const handleSaveAnalyzedNote = async (result: AnalyzedNoteResponse) => {
    const noteId = makeSafeId('note');
    const noteRecord: StudyNoteRecord = {
      id: noteId,
      title: result.title.slice(0, 160),
      unitTag: result.unitTag || 'notes',
      summary: result.summary.slice(0, 4000),
      keyConcepts: result.keyConcepts.slice(0, 20),
      explanation: result.explanation.slice(0, 10000),
      analogy: result.analogy,
      gojoTip: result.gojoTip.slice(0, 500),
      createdAtIso: new Date().toISOString(),
    };

    const nextNotes = [noteRecord, ...notes];
    setNotes(nextNotes);
    saveLocalNotes(nextNotes);

    const today = getTodayIso();
    const newCards: FlashcardRecord[] = result.flashcards.slice(0, 12).map((fc, idx) => ({
      id: makeSafeId(`fc-${idx}`),
      unitId: (['unit-1', 'unit-2', 'unit-3', 'unit-4', 'notes'].includes(result.unitTag)
        ? result.unitTag
        : 'notes') as UnitKey,
      question: fc.question.slice(0, 500),
      answer: fc.answer.slice(0, 1500),
      hint: (fc.hint || '').slice(0, 300),
      sourceNoteId: noteId,
      masteryLevel: 0,
      nextReviewDate: today,
      createdAtIso: new Date().toISOString(),
    }));

    const nextCards = [...newCards, ...flashcards];
    setFlashcards(nextCards);
    saveLocalFlashcards(nextCards);

    if (user) {
      await createCloudNote(user.uid, noteRecord);
      await Promise.all(newCards.map((c) => createCloudFlashcard(user.uid, c)));
    }

    musicEngine.playChime('complete');
    commitProfile(applyStudyActivity(profile, 60, 8));
  };

  const handleDeleteNote = (noteId: string) => {
    const nextNotes = notes.filter((n) => n.id !== noteId);
    setNotes(nextNotes);
    saveLocalNotes(nextNotes);
    if (user) {
      deleteCloudNote(user.uid, noteId).catch((err) => console.error(err));
    }
  };

  const handleRateCard = (cardId: string, rating: 'again' | 'good' | 'easy') => {
    const today = getTodayIso();
    const nextCards = flashcards.map((card) => {
      if (card.id !== cardId) return card;
      const nextMastery =
        rating === 'again'
          ? Math.max(0, card.masteryLevel - 1)
          : rating === 'good'
            ? Math.min(5, card.masteryLevel + 1)
            : Math.min(5, card.masteryLevel + 2);
      const intervalDays =
        rating === 'again' ? 0 : rating === 'good' ? Math.max(1, nextMastery * 2) : Math.max(3, nextMastery * 4);
      const nextReviewDate = addDaysIso(today, intervalDays);
      if (user) {
        updateCloudFlashcardMastery(user.uid, cardId, nextMastery, nextReviewDate).catch((err) =>
          console.error(err),
        );
      }
      return { ...card, masteryLevel: nextMastery, nextReviewDate };
    });
    setFlashcards(nextCards);
    saveLocalFlashcards(nextCards);
    commitProfile(applyStudyActivity(profile, rating === 'again' ? 2 : 8, 1));
  };

  const handleAddCard = (unitId: UnitKey, question: string, answer: string, hint: string) => {
    const newCard: FlashcardRecord = {
      id: makeSafeId('fc'),
      unitId,
      question,
      answer,
      hint,
      sourceNoteId: '',
      masteryLevel: 0,
      nextReviewDate: getTodayIso(),
      createdAtIso: new Date().toISOString(),
    };
    const nextCards = [newCard, ...flashcards];
    setFlashcards(nextCards);
    saveLocalFlashcards(nextCards);
    if (user) {
      createCloudFlashcard(user.uid, newCard).catch((err) => console.error(err));
    }
  };

  const handleDeleteCard = (cardId: string) => {
    const nextCards = flashcards.filter((c) => c.id !== cardId);
    setFlashcards(nextCards);
    saveLocalFlashcards(nextCards);
    if (user) {
      deleteCloudFlashcard(user.uid, cardId).catch((err) => console.error(err));
    }
  };

  // Music Handlers
  const handleToggleMusic = () => {
    if (isMusicPlaying) {
      musicEngine.pause();
      setIsMusicPlaying(false);
    } else {
      musicEngine.setVolume(volume);
      musicEngine.setTrack(trackId);
      const ok = musicEngine.start();
      if (ok) setIsMusicPlaying(true);
    }
  };

  const handleSelectTrack = (nextId: FocusTrack['id']) => {
    setTrackId(nextId);
    musicEngine.setTrack(nextId);
    if (!isMusicPlaying) {
      musicEngine.setVolume(volume);
      if (musicEngine.start()) setIsMusicPlaying(true);
    }
  };

  const handleVolumeChange = (v: number) => {
    setVolume(v);
    musicEngine.setVolume(v);
  };

  // Derived Progress Stats
  const overallProgressPct = Math.round((profile.checkedTopics.length / TOTAL_TOPICS) * 100);
  const dueCardsCount = flashcards.filter((c) => c.nextReviewDate <= getTodayIso()).length;
  const masteredCardsCount = flashcards.filter((c) => c.masteryLevel >= 3).length;
  const avgQuizScore =
    attempts.length > 0
      ? Math.round(attempts.reduce((s, a) => s + a.score, 0) / attempts.length)
      : null;

  const unitQuizScores: Record<string, number | null> = {};
  COURSE_UNITS.forEach((u) => {
    const matching = attempts.filter((a) => a.unitId === u.id);
    unitQuizScores[u.id] = matching.length > 0 ? Math.max(...matching.map((m) => m.score)) : null;
  });

  const last14Days = useMemo(() => {
    const today = getTodayIso();
    const activeSet = new Set(profile.activeDates || [profile.lastStudyDate]);
    return Array.from({ length: 14 }, (_, i) => {
      const dateIso = addDaysIso(today, i - 13);
      return {
        dateIso,
        label: dateIso.slice(8),
        active: activeSet.has(dateIso),
      };
    });
  }, [profile.activeDates, profile.lastStudyDate]);

  const currentQuote = GOJO_QUOTES[quoteIdx % GOJO_QUOTES.length];

  return (
    <div className="min-h-screen bg-[#050814] text-[#F1F5F9] flex flex-col">
      {/* Top Bar Contract: strictly 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-[#050814]/88 backdrop-blur-md border-b border-white/[0.07]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setActiveSection('overview')}
            className="font-display text-lg font-bold tracking-tight text-white hover:text-[#38BDF8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Six Eyes Academy
          </button>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer ${
                    isActive
                      ? 'text-white border-[#38BDF8]'
                      : 'border-transparent hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="flex items-center shrink-0">
            {user ? (
              <button
                type="button"
                onClick={handleSignOut}
                disabled={authBusy}
                className="px-3.5 py-2 rounded-lg text-xs font-medium text-slate-200 border border-white/15 hover:border-white/30 transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 cursor-pointer"
                title="Sign out"
              >
                <span className="truncate max-w-[110px]">
                  {user.displayName?.split(' ')[0] || 'Account'}
                </span>
                <LogOut className="w-3.5 h-3.5 text-slate-400" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSignIn}
                disabled={authBusy}
                className="px-4 py-2 rounded-lg bg-[#38BDF8] text-[#050C1B] text-xs font-semibold hover:bg-[#7DD3FC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {authBusy ? 'Signing In...' : 'Sign In'}
              </button>
            )}
          </div>
        </div>

        {/* Mobile Nav Strip */}
        <nav className="md:hidden flex items-center gap-1 overflow-x-auto px-4 pb-2.5 text-xs font-medium text-slate-300" aria-label="Mobile navigation">
          {[{ id: 'overview' as ActiveSection, label: 'Home' }, ...NAV_ITEMS].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveSection(item.id)}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeSection === item.id
                  ? 'bg-[#38BDF8] text-[#050C1B] font-semibold'
                  : 'text-slate-300 hover:bg-white/5'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      {authMessage && (
        <div className="max-w-[1200px] mx-auto w-full px-4 sm:px-6 pt-4">
          <div className="rounded-lg bg-amber-500/10 border border-amber-400/25 px-4 py-2.5 text-xs text-amber-200 flex items-center justify-between gap-4">
            <span>{authMessage}</span>
            <button type="button" onClick={() => setAuthMessage('')} className="text-amber-300 hover:text-white cursor-pointer">
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-[1200px] mx-auto w-full px-4 sm:px-6 py-8 sm:py-10 pb-28">
        {activeSection === 'overview' && (
          <div className="space-y-10">
            {/* Hero Section featuring Gojo Satoru Portrait */}
            <div className="relative rounded-2xl overflow-hidden border border-white/[0.08] bg-[#0B1124] min-h-[390px] sm:min-h-[430px] flex items-center">
              <img
                src={ASSETS.heroPortrait}
                alt="Silver-haired sorcerer standing inside luminous azure orbital rings"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-[72%_20%]"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#050814] via-[#050814]/88 to-[#050814]/20" />
              <div className="relative z-10 p-7 sm:p-12 max-w-xl space-y-6">
                <p className="text-xs font-medium text-[#38BDF8]">
                  Cloud Computing &amp; DevOps · 4 units · 45 study hours
                </p>
                <h1 className="text-3xl sm:text-5xl font-bold text-white leading-[1.1] tracking-tight text-balance">
                  Master the cloud with limitless clarity
                </h1>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-[54ch]">
                  Learn AWS, Azure, GCP, Docker, Kubernetes, CI/CD, Terraform, and monitoring—with interactive labs, practice quizzes, AI class-note tutoring, flashcards, and focus music.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveSection('curriculum')}
                    className="px-5 py-3 rounded-lg bg-[#38BDF8] text-[#050C1B] text-sm font-semibold hover:bg-[#7DD3FC] transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    Start Studying
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSection('notes')}
                    className="px-5 py-3 rounded-lg border border-white/20 text-white text-sm font-medium hover:border-[#38BDF8]/60 hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    Upload Class Notes
                  </button>
                </div>

                {/* Gojo Motivation Quote Line */}
                <div className="pt-4 border-t border-white/10 flex items-start justify-between gap-3">
                  <p className="text-xs sm:text-sm text-slate-200 italic leading-relaxed">
                    “{currentQuote.quote}”
                  </p>
                  <button
                    type="button"
                    onClick={() => setQuoteIdx((i) => (i + 1) % GOJO_QUOTES.length)}
                    aria-label="Next motivational quote"
                    title="Next quote"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-[#38BDF8] transition-colors shrink-0 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Full-Width 4-Column Streak & Progress Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
              <div className="rounded-xl border border-white/[0.08] bg-[#0B1124] p-5 space-y-1">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Daily streak</span>
                  <Flame className="w-4 h-4 text-[#38BDF8]" />
                </div>
                <p className="text-3xl font-bold text-white">{profile.streakCount}d</p>
                <p className="text-xs text-slate-400">Best: {profile.longestStreak} days</p>
              </div>

              <div className="rounded-xl border border-white/[0.08] bg-[#0B1124] p-5 space-y-1">
                <p className="text-xs text-slate-400">Course progress</p>
                <p className="text-3xl font-bold text-white">{overallProgressPct}%</p>
                <p className="text-xs text-slate-400">
                  {profile.checkedTopics.length}/{TOTAL_TOPICS} topics checked
                </p>
              </div>

              <div className="rounded-xl border border-white/[0.08] bg-[#0B1124] p-5 space-y-1">
                <p className="text-xs text-slate-400">Quiz accuracy</p>
                <p className="text-3xl font-bold text-[#38BDF8]">
                  {avgQuizScore !== null ? `${avgQuizScore}%` : '—'}
                </p>
                <p className="text-xs text-slate-400">{attempts.length} attempts logged</p>
              </div>

              <div className="rounded-xl border border-white/[0.08] bg-[#0B1124] p-5 space-y-1">
                <p className="text-xs text-slate-400">Flashcards due</p>
                <p className="text-3xl font-bold text-[#A78BFA]">{dueCardsCount}</p>
                <p className="text-xs text-slate-400">{masteredCardsCount} mastered</p>
              </div>
            </div>

            {/* 14-Day Streak Tracker + Gojo Focus Soundtrack Picker */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-7 rounded-2xl border border-white/[0.08] bg-[#0B1124] p-6 flex flex-col justify-between gap-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-base font-semibold text-white">14-day study consistency</h2>
                    <p className="text-xs text-slate-400 mt-1">
                      Check off a topic, scan notes, or finish a quiz each day to keep your streak alive.
                    </p>
                  </div>
                  <span className="text-xs font-mono text-[#38BDF8] tabular-nums shrink-0">
                    {profile.totalXp} XP
                  </span>
                </div>

                <div className="grid grid-cols-7 sm:grid-cols-14 gap-2">
                  {last14Days.map((day) => (
                    <div
                      key={day.dateIso}
                      title={day.dateIso}
                      className={`h-10 rounded-lg border flex items-center justify-center text-[11px] font-mono tabular-nums transition-colors ${
                        day.active
                          ? 'bg-[#38BDF8]/20 border-[#38BDF8]/55 text-white font-semibold'
                          : 'bg-[#070B1A] border-white/[0.06] text-slate-500'
                      }`}
                    >
                      {day.label}
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>{user ? 'Synced to your account' : 'Saved locally · Sign in to sync across devices'}</span>
                  <span className="tabular-nums">{profile.studyMinutes} mins logged</span>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-2xl border border-white/[0.08] bg-[#0B1124] p-6 space-y-4">
                <div>
                  <p className="text-xs font-medium text-[#A78BFA] mb-0.5">Focus soundtrack</p>
                  <h2 className="text-base font-semibold text-white">Study music</h2>
                </div>
                <div className="space-y-2.5">
                  {FOCUS_TRACKS.map((track) => {
                    const active = track.id === trackId;
                    const playingThis = active && isMusicPlaying;
                    return (
                      <button
                        key={track.id}
                        type="button"
                        onClick={() => {
                          if (active) handleToggleMusic();
                          else handleSelectTrack(track.id);
                        }}
                        className={`w-full rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#111936] border-[#38BDF8]/45 text-white'
                            : 'bg-[#070B1A] border-white/[0.07] text-slate-300 hover:border-white/20'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{track.title}</p>
                          <p className="text-[11px] text-slate-400 truncate">{track.mood}</p>
                        </div>
                        <span className="w-8 h-8 rounded-lg bg-[#38BDF8]/15 text-[#38BDF8] flex items-center justify-center shrink-0">
                          {playingThis ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current ml-0.5" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Units Preview Grid */}
            <div className="space-y-4">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-white">Course roadmap</h2>
                  <p className="text-sm text-slate-400 mt-0.5">
                    Click any unit to study concepts, explore real use cases, and check off completed topics.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveSection('curriculum')}
                  className="text-xs font-medium text-[#38BDF8] hover:underline whitespace-nowrap cursor-pointer"
                >
                  Open full syllabus
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {COURSE_UNITS.map((unit) => {
                  const done = unit.topics.filter((t) => profile.checkedTopics.includes(t.id)).length;
                  const pct = Math.round((done / unit.topics.length) * 100);
                  return (
                    <button
                      key={unit.id}
                      type="button"
                      onClick={() => {
                        setCurriculumTargetUnit(unit.id);
                        setActiveSection('curriculum');
                      }}
                      className="group text-left rounded-xl overflow-hidden border border-white/[0.08] bg-[#0B1124] hover:border-[#38BDF8]/50 transition-colors cursor-pointer flex flex-col"
                    >
                      <div className="relative h-32 w-full bg-[#070B1A] overflow-hidden">
                        <img
                          src={unit.image}
                          alt={unit.imageAlt}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1124] via-[#0B1124]/40 to-transparent" />
                        <span className="absolute bottom-2.5 left-3.5 text-xs font-medium text-slate-200 tabular-nums">
                          Unit {unit.number} · {unit.hours} hrs · {unit.outcomeCode}
                        </span>
                      </div>
                      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                        <h3 className="text-sm font-semibold text-white leading-snug">{unit.title}</h3>
                        <div className="space-y-1.5">
                          <div className="h-1.5 rounded-full bg-white/[0.07] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#38BDF8]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <p className="text-[11px] text-slate-400 tabular-nums">
                            {done}/{unit.topics.length} completed · {pct}%
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeSection === 'curriculum' && (
          <CurriculumView
            initialUnit={curriculumTargetUnit}
            checkedTopics={profile.checkedTopics}
            onToggleTopic={handleToggleTopic}
            onStartQuiz={(unitId) => {
              setQuizTargetUnit(unitId);
              setActiveSection('quiz');
            }}
            onOpenLab={(unitId) => {
              setLabTargetUnit(unitId);
              setActiveSection('labs');
            }}
            unitQuizScores={unitQuizScores}
          />
        )}

        {activeSection === 'labs' && <InteractiveLabsView initialLab={labTargetUnit} />}

        {activeSection === 'quiz' && (
          <QuizView
            initialUnit={quizTargetUnit}
            attempts={attempts}
            onCompleteQuiz={handleCompleteQuiz}
          />
        )}

        {activeSection === 'notes' && (
          <NotesAiView
            savedNotes={notes}
            onSaveAnalyzedNote={handleSaveAnalyzedNote}
            onDeleteNote={handleDeleteNote}
            onAskSuccess={() => commitProfile(applyStudyActivity(profile, 5, 1))}
          />
        )}

        {activeSection === 'flashcards' && (
          <FlashcardsView
            cards={flashcards}
            onRateCard={handleRateCard}
            onAddCard={handleAddCard}
            onDeleteCard={handleDeleteCard}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-white/[0.06] py-6 px-4 sm:px-6 text-xs text-slate-500">
        <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 pb-16 sm:pb-0">
          <span>Six Eyes Cloud &amp; DevOps Academy</span>
          <span>Units 1–4 · CO1–CO4 · AWS, Azure &amp; GCP</span>
        </div>
      </footer>

      {/* Always-available Gojo Focus Soundtrack Bar */}
      <MusicBar
        isPlaying={isMusicPlaying}
        trackId={trackId}
        volume={volume}
        onTogglePlay={handleToggleMusic}
        onSelectTrack={handleSelectTrack}
        onVolumeChange={handleVolumeChange}
      />
    </div>
  );
}
