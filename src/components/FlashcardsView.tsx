import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, RotateCw, Trash2 } from 'lucide-react';
import { FlashcardRecord, UnitKey } from '../types';
import { getTodayIso } from '../utils/studyStore';

interface FlashcardsViewProps {
  cards: FlashcardRecord[];
  onRateCard: (cardId: string, rating: 'again' | 'good' | 'easy') => void;
  onAddCard: (unitId: UnitKey, question: string, answer: string, hint: string) => void;
  onDeleteCard: (cardId: string) => void;
}

type DeckFilter = 'all' | 'due' | UnitKey;

export function FlashcardsView({ cards, onRateCard, onAddCard, onDeleteCard }: FlashcardsViewProps) {
  const [filter, setFilter] = useState<DeckFilter>('all');
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const [newUnit, setNewUnit] = useState<UnitKey>('notes');
  const [newQ, setNewQ] = useState('');
  const [newA, setNewA] = useState('');
  const [newHint, setNewHint] = useState('');

  const today = getTodayIso();
  const filteredCards = useMemo(() => {
    if (filter === 'all') return cards;
    if (filter === 'due') return cards.filter((c) => c.nextReviewDate <= today);
    return cards.filter((c) => c.unitId === filter);
  }, [cards, filter, today]);

  const safeIndex = filteredCards.length > 0 ? Math.min(index, filteredCards.length - 1) : 0;
  const activeCard = filteredCards[safeIndex];

  useEffect(() => {
    setFlipped(false);
    setShowHint(false);
  }, [safeIndex, filter]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) return;
      if (!activeCard) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (flipped && e.key === '1') {
        handleRate('again');
      } else if (flipped && e.key === '2') {
        handleRate('good');
      } else if (flipped && e.key === '3') {
        handleRate('easy');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleRate = (rating: 'again' | 'good' | 'easy') => {
    if (!activeCard) return;
    onRateCard(activeCard.id, rating);
    setFlipped(false);
    setShowHint(false);
    if (filteredCards.length > 1) {
      setIndex((i) => (i + 1) % filteredCards.length);
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQ.trim() || !newA.trim()) return;
    onAddCard(newUnit, newQ.trim(), newA.trim(), newHint.trim());
    setNewQ('');
    setNewA('');
    setNewHint('');
    setShowCreateForm(false);
  };

  const masteredCount = cards.filter((c) => c.masteryLevel >= 3).length;

  return (
    <section className="space-y-8" aria-label="Flashcard Studio">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#38BDF8] mb-1">
            Spaced repetition · {masteredCount} of {cards.length} mastered
          </p>
          <h2 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">
            Flashcards
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateForm((v) => !v)}
          className="px-4 py-2 rounded-lg bg-[#38BDF8] text-[#050C1B] text-xs font-semibold hover:bg-[#7DD3FC] transition-colors flex items-center gap-1.5 w-fit cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          New Card
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-[#0B1124] border border-white/[0.08] rounded-xl w-fit">
        {(
          [
            { id: 'all', label: `All (${cards.length})` },
            { id: 'due', label: `Due (${cards.filter((c) => c.nextReviewDate <= today).length})` },
            { id: 'unit-1', label: 'Unit 1' },
            { id: 'unit-2', label: 'Unit 2' },
            { id: 'unit-3', label: 'Unit 3' },
            { id: 'unit-4', label: 'Unit 4' },
            { id: 'notes', label: 'From Notes' },
          ] as Array<{ id: DeckFilter; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setFilter(tab.id);
              setIndex(0);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              filter === tab.id
                ? 'bg-[#38BDF8] text-[#050C1B] font-semibold'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Optional Create Form */}
      {showCreateForm && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-white/[0.1] bg-[#0B1124] p-6 space-y-4 max-w-2xl"
        >
          <h3 className="text-base font-semibold text-white">Create a flashcard</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={newUnit}
              onChange={(e) => setNewUnit(e.target.value as UnitKey)}
              className="rounded-lg bg-[#070B1A] border border-white/10 px-3 py-2 text-sm text-white focus:outline-none focus:border-[#38BDF8]"
            >
              <option value="notes">From Notes</option>
              <option value="unit-1">Unit 1: Cloud Foundations</option>
              <option value="unit-2">Unit 2: Docker &amp; K8s</option>
              <option value="unit-3">Unit 3: DevOps &amp; IaC</option>
              <option value="unit-4">Unit 4: Deploy &amp; Monitor</option>
            </select>
            <input
              type="text"
              value={newHint}
              onChange={(e) => setNewHint(e.target.value)}
              placeholder="Optional short hint"
              className="rounded-lg bg-[#070B1A] border border-white/10 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#38BDF8]"
            />
          </div>
          <input
            type="text"
            required
            value={newQ}
            onChange={(e) => setNewQ(e.target.value)}
            placeholder="Question (front of card)"
            className="w-full rounded-lg bg-[#070B1A] border border-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#38BDF8]"
          />
          <textarea
            required
            rows={3}
            value={newA}
            onChange={(e) => setNewA(e.target.value)}
            placeholder="Answer (back of card)"
            className="w-full rounded-lg bg-[#070B1A] border border-white/10 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#38BDF8] resize-none"
          />
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#38BDF8] text-[#050C1B] text-xs font-semibold hover:bg-[#7DD3FC] cursor-pointer"
            >
              Save Card
            </button>
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="px-4 py-2 rounded-lg text-xs text-slate-300 hover:text-white cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Active 3D Flip Card Stage */}
      {activeCard ? (
        <div className="max-w-2xl mx-auto space-y-5">
          <div className="flex items-center justify-between text-xs text-slate-400 tabular-nums">
            <span>
              Card {safeIndex + 1} of {filteredCards.length} ·{' '}
              {activeCard.unitId === 'notes' ? 'From Notes' : activeCard.unitId.replace('unit-', 'Unit ')}
            </span>
            <span>Mastery {activeCard.masteryLevel}/5</span>
          </div>

          <div className="perspective-1200">
            <div
              onClick={() => setFlipped((f) => !f)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter') setFlipped((f) => !f);
              }}
              aria-label="Flip flashcard"
              className={`relative w-full min-h-[290px] sm:min-h-[320px] rounded-2xl transition-transform duration-500 preserve-3d cursor-pointer ${
                flipped ? 'rotate-y-180' : ''
              }`}
            >
              {/* Front */}
              <div className="absolute inset-0 backface-hidden rounded-2xl border border-[#38BDF8]/30 bg-gradient-to-br from-[#0F1734] via-[#0B1124] to-[#080C1C] p-8 flex flex-col justify-between shadow-xl shadow-black/40">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Prompt</span>
                  <span>Click or press Space to reveal</span>
                </div>
                <p className="text-xl sm:text-2xl font-semibold text-white leading-snug text-center text-balance my-auto">
                  {activeCard.question}
                </p>
                <div className="flex items-center justify-between gap-3">
                  {activeCard.hint ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowHint((h) => !h);
                      }}
                      className="text-xs text-[#38BDF8] hover:underline cursor-pointer"
                    >
                      {showHint ? `Hint: ${activeCard.hint}` : 'Show hint'}
                    </button>
                  ) : (
                    <span />
                  )}
                  <RotateCw className="w-4 h-4 text-slate-500" />
                </div>
              </div>

              {/* Back */}
              <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-2xl border border-[#A78BFA]/35 bg-gradient-to-br from-[#141336] via-[#0B1124] to-[#070B1A] p-8 flex flex-col justify-between shadow-xl shadow-black/40">
                <div className="flex items-center justify-between text-xs text-[#A78BFA]">
                  <span>Answer</span>
                  <span>Rate recall below</span>
                </div>
                <p className="text-base sm:text-lg text-slate-100 leading-relaxed text-center my-auto">
                  {activeCard.answer}
                </p>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteCard(activeCard.id);
                    }}
                    aria-label="Delete flashcard"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIndex((i) => (i - 1 + filteredCards.length) % filteredCards.length)}
                aria-label="Previous card"
                className="p-2.5 rounded-lg border border-white/15 text-slate-200 hover:border-white/30 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIndex((i) => (i + 1) % filteredCards.length)}
                aria-label="Next card"
                className="p-2.5 rounded-lg border border-white/15 text-slate-200 hover:border-white/30 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {flipped ? (
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleRate('again')}
                  className="px-4 py-2 rounded-lg bg-rose-500/15 border border-rose-400/40 text-rose-200 text-xs font-semibold hover:bg-rose-500/25 cursor-pointer"
                >
                  Again (1)
                </button>
                <button
                  type="button"
                  onClick={() => handleRate('good')}
                  className="px-4 py-2 rounded-lg bg-[#38BDF8]/15 border border-[#38BDF8]/45 text-[#7DD3FC] text-xs font-semibold hover:bg-[#38BDF8]/25 cursor-pointer"
                >
                  Good (2)
                </button>
                <button
                  type="button"
                  onClick={() => handleRate('easy')}
                  className="px-4 py-2 rounded-lg bg-emerald-500/15 border border-emerald-400/45 text-emerald-200 text-xs font-semibold hover:bg-emerald-500/25 cursor-pointer"
                >
                  Easy (3)
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setFlipped(true)}
                className="px-5 py-2.5 rounded-lg bg-[#38BDF8] text-[#050C1B] text-xs font-semibold hover:bg-[#7DD3FC] cursor-pointer"
              >
                Reveal Answer
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-white/[0.08] bg-[#0B1124] p-10 text-center space-y-3">
          <p className="text-base font-semibold text-white">No flashcards in this filter</p>
          <p className="text-sm text-slate-400">
            Upload class notes in the Notes AI tab or create a custom flashcard above.
          </p>
        </div>
      )}
    </section>
  );
}
