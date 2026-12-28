import { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle, ArrowRight } from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/curriculum';
import { QuizAttemptRecord, QuizUnitKey } from '../types';

interface QuizViewProps {
  initialUnit?: QuizUnitKey;
  attempts: QuizAttemptRecord[];
  onCompleteQuiz: (unitId: QuizUnitKey, correctCount: number, totalQuestions: number) => void;
}

export function QuizView({ initialUnit = 'all', attempts, onCompleteQuiz }: QuizViewProps) {
  const [unitFilter, setUnitFilter] = useState<QuizUnitKey>(initialUnit);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [isFinished, setIsFinished] = useState<boolean>(false);

  const questions = useMemo(() => {
    return unitFilter === 'all'
      ? QUIZ_QUESTIONS
      : QUIZ_QUESTIONS.filter((q) => q.unitId === unitFilter);
  }, [unitFilter]);

  const currentQuestion = questions[currentIndex];
  const totalQuestions = questions.length;
  const correctCount = questions.reduce(
    (sum, q) => sum + (answers[q.id] === q.correctIndex ? 1 : 0),
    0,
  );
  const scorePct = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  const handleReset = (nextFilter: QuizUnitKey = unitFilter) => {
    setUnitFilter(nextFilter);
    setCurrentIndex(0);
    setSelectedOption(null);
    setAnswers({});
    setIsFinished(false);
  };

  const handleSelectOption = (idx: number) => {
    if (selectedOption !== null || !currentQuestion) return;
    setSelectedOption(idx);
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: idx }));
  };

  const handleNext = () => {
    if (currentIndex + 1 < totalQuestions) {
      setCurrentIndex((i) => i + 1);
      setSelectedOption(null);
    } else {
      setIsFinished(true);
      onCompleteQuiz(unitFilter, correctCount, totalQuestions);
    }
  };

  return (
    <section className="space-y-8" aria-label="Practice Quiz">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#38BDF8] mb-1">Active recall checks</p>
          <h2 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">
            Practice questions
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            24 exam-ready scenarios mapped across Units 1–4 and Course Outcomes CO1–CO4.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#0B1124] border border-white/[0.08] rounded-xl">
          {(
            [
              { id: 'all', label: 'All (24)' },
              { id: 'unit-1', label: 'Unit 1' },
              { id: 'unit-2', label: 'Unit 2' },
              { id: 'unit-3', label: 'Unit 3' },
              { id: 'unit-4', label: 'Unit 4' },
            ] as Array<{ id: QuizUnitKey; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleReset(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                unitFilter === tab.id
                  ? 'bg-[#38BDF8] text-[#050C1B] font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {!isFinished && currentQuestion ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 rounded-2xl border border-white/[0.08] bg-[#0B1124] p-6 sm:p-8 space-y-6">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs text-slate-400 tabular-nums">
                <span>
                  Question {currentIndex + 1} of {totalQuestions} · {currentQuestion.difficulty} · {currentQuestion.outcomeCode}
                </span>
                <span>{correctCount} correct so far</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/[0.07] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#38BDF8] transition-all duration-300"
                  style={{ width: `${((currentIndex + 1) / totalQuestions) * 100}%` }}
                />
              </div>
            </div>

            <h3 className="text-lg sm:text-xl font-semibold text-white leading-snug text-balance">
              {currentQuestion.question}
            </h3>

            <div className="space-y-3">
              {currentQuestion.options.map((opt, idx) => {
                const isPicked = selectedOption === idx;
                const isCorrect = idx === currentQuestion.correctIndex;
                const showResult = selectedOption !== null;

                let stateClasses =
                  'bg-[#070B1A] border-white/[0.09] text-slate-200 hover:border-[#38BDF8]/50 hover:bg-[#111936]';
                if (showResult) {
                  if (isCorrect) {
                    stateClasses = 'bg-emerald-500/12 border-emerald-400/50 text-white';
                  } else if (isPicked) {
                    stateClasses = 'bg-rose-500/12 border-rose-400/50 text-white';
                  } else {
                    stateClasses = 'bg-[#070B1A] border-white/[0.05] text-slate-500';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectOption(idx)}
                    disabled={showResult}
                    className={`w-full text-left rounded-xl border px-4 py-3.5 transition-colors flex items-center justify-between gap-3 ${stateClasses} ${
                      showResult ? 'cursor-default' : 'cursor-pointer'
                    }`}
                  >
                    <span className="text-sm leading-snug">
                      <span className="font-mono text-xs text-slate-400 mr-2.5">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      {opt}
                    </span>
                    {showResult && isCorrect && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 shrink-0">
                        <CheckCircle2 className="w-4 h-4" /> Correct
                      </span>
                    )}
                    {showResult && isPicked && !isCorrect && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-400 shrink-0">
                        <XCircle className="w-4 h-4" /> Incorrect
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {selectedOption !== null && (
              <div className="rounded-xl bg-[#111936] border border-white/[0.08] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-sm text-slate-200 leading-relaxed">
                  {currentQuestion.explanation}
                </p>
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-4 py-2.5 rounded-lg bg-[#38BDF8] text-[#050C1B] text-xs font-semibold hover:bg-[#7DD3FC] transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {currentIndex + 1 < totalQuestions ? 'Next Question' : 'View Results'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <aside className="lg:col-span-4 rounded-2xl border border-white/[0.08] bg-[#0B1124] p-6 space-y-4">
            <h3 className="text-sm font-semibold text-white">Recent attempts</h3>
            {attempts.length === 0 ? (
              <p className="text-xs text-slate-400 leading-relaxed">
                Complete a practice set to record your accuracy history and boost your study streak.
              </p>
            ) : (
              <div className="divide-y divide-white/[0.07]">
                {attempts.slice(0, 6).map((a) => (
                  <div key={a.id} className="py-2.5 flex items-center justify-between text-xs tabular-nums">
                    <div>
                      <p className="font-medium text-slate-200">
                        {a.unitId === 'all' ? 'Full Mock' : a.unitId.replace('unit-', 'Unit ')}
                      </p>
                      <p className="text-slate-500">
                        {a.correctCount}/{a.totalQuestions} correct
                      </p>
                    </div>
                    <span
                      className={`font-mono font-semibold ${
                        a.score >= 80 ? 'text-emerald-400' : a.score >= 60 ? 'text-[#38BDF8]' : 'text-amber-400'
                      }`}
                    >
                      {a.score}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </aside>
        </div>
      ) : (
        <div className="rounded-2xl border border-white/[0.08] bg-[#0B1124] p-8 max-w-2xl space-y-6">
          <div>
            <p className="text-xs font-medium text-[#38BDF8] mb-1">Quiz complete</p>
            <h3 className="text-3xl font-semibold text-white tabular-nums">
              {scorePct}% accuracy ({correctCount}/{totalQuestions})
            </h3>
            <p className="text-sm text-slate-300 mt-2 leading-relaxed">
              {scorePct >= 85
                ? 'Effortless. That kind of command over cloud architecture makes any exam feel slow-motion.'
                : scorePct >= 65
                  ? 'Strong run. Review the explanations you missed and hit the flashcards once to lock them in.'
                  : 'Good warmup. That’s why we practice before test day — run it back once you skim the unit notes.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => handleReset(unitFilter)}
              className="px-4 py-2.5 rounded-lg bg-[#38BDF8] text-[#050C1B] text-xs font-semibold hover:bg-[#7DD3FC] transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Retake Set
            </button>
            {unitFilter !== 'all' && (
              <button
                type="button"
                onClick={() => handleReset('all')}
                className="px-4 py-2.5 rounded-lg border border-white/15 text-slate-200 text-xs font-medium hover:border-white/30 transition-colors cursor-pointer"
              >
                Try All 24 Questions
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
