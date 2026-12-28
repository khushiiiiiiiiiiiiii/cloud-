import { useRef, useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  Send,
  Trash2,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import { ASSETS } from '../data/curriculum';
import { AnalyzedNoteResponse, StudyNoteRecord, UnitKey } from '../types';

interface NotesAiViewProps {
  savedNotes: StudyNoteRecord[];
  onSaveAnalyzedNote: (result: AnalyzedNoteResponse) => Promise<void>;
  onDeleteNote: (noteId: string) => void;
  onAskSuccess: () => void;
}

interface PendingImage {
  name: string;
  mimeType: string;
  dataUrl: string;
}

async function compressImageFile(file: File): Promise<PendingImage> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected image file.'));
    reader.onload = () => {
      const rawUrl = String(reader.result);
      const img = new Image();
      img.onerror = () => resolve({ name: file.name, mimeType: file.type || 'image/jpeg', dataUrl: rawUrl });
      img.onload = () => {
        const maxDim = 1400;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          const ratio = Math.min(maxDim / w, maxDim / h);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ name: file.name, mimeType: file.type || 'image/jpeg', dataUrl: rawUrl });
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const compressed = canvas.toDataURL('image/jpeg', 0.82);
        resolve({ name: file.name, mimeType: 'image/jpeg', dataUrl: compressed });
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function NotesAiView({
  savedNotes,
  onSaveAnalyzedNote,
  onDeleteNote,
  onAskSuccess,
}: NotesAiViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [images, setImages] = useState<PendingImage[]>([]);
  const [textContext, setTextContext] = useState('');
  const [targetUnit, setTargetUnit] = useState<UnitKey | 'auto'>('auto');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState<AnalyzedNoteResponse | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [quizSelections, setQuizSelections] = useState<Record<number, number>>({});

  // Quick Ask Tutor
  const [tutorQuestion, setTutorQuestion] = useState('');
  const [tutorLoading, setTutorLoading] = useState(false);
  const [tutorError, setTutorError] = useState('');
  const [tutorReply, setTutorReply] = useState<{
    answer: string;
    examTakeaway: string;
    motivationLine: string;
  } | null>(null);

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList) return;
    setErrorMsg('');
    const picked = Array.from(fileList)
      .filter((f) => f.type.startsWith('image/'))
      .slice(0, Math.max(0, 4 - images.length));
    if (picked.length === 0) return;

    try {
      const processed = await Promise.all(picked.map((f) => compressImageFile(f)));
      setImages((prev) => [...prev, ...processed].slice(0, 4));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to load image.');
    }
  };

  const handleAnalyze = async () => {
    if (images.length === 0 && !textContext.trim()) {
      setErrorMsg('Upload at least one photo of your class notes or paste text notes.');
      return;
    }
    setErrorMsg('');
    setIsAnalyzing(true);
    setResult(null);
    setIsSaved(false);
    setQuizSelections({});

    try {
      const res = await fetch('/api/notes/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          images: images.map((img) => ({ mimeType: img.mimeType, data: img.dataUrl })),
          textContext,
          targetUnit,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to analyze class notes.');
      }
      setResult(data as AnalyzedNoteResponse);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to analyze notes.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSave = async () => {
    if (!result || isSaved) return;
    try {
      await onSaveAnalyzedNote(result);
      setIsSaved(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not save lesson.');
    }
  };

  const handleAskTutor = async () => {
    if (!tutorQuestion.trim()) return;
    setTutorLoading(true);
    setTutorError('');
    try {
      const res = await fetch('/api/tutor/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: tutorQuestion,
          unitContext: result?.unitTag || targetUnit,
          noteContext: result?.summary || '',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not get an answer.');
      }
      setTutorReply(data);
      onAskSuccess();
    } catch (err) {
      setTutorError(err instanceof Error ? err.message : 'Tutor request failed.');
    } finally {
      setTutorLoading(false);
    }
  };

  return (
    <section className="space-y-8" aria-label="AI Class Notes Tutor">
      {/* Banner */}
      <div className="relative rounded-2xl overflow-hidden border border-white/[0.08] bg-[#0B1124]">
        <img
          src={ASSETS.blindfoldReveal}
          alt="Silver-haired sorcerer lowering a blindfold revealing a glowing blue eye"
          referrerPolicy="no-referrer"
          className="w-full h-48 sm:h-56 object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050814]/96 via-[#050814]/78 to-[#050814]/15" />
        <div className="absolute inset-0 p-6 sm:p-8 flex flex-col justify-center max-w-xl">
          <p className="text-xs font-medium text-[#38BDF8] mb-1.5">AI notes scanner &amp; tutor</p>
          <h2 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight text-balance">
            Upload your class notes. Get taught clearly with flashcards.
          </h2>
          <p className="text-sm text-slate-300 mt-2">
            Drop up to 4 photos of handwritten notebooks, slides, or whiteboards—AI explains every concept and generates exam flashcards automatically.
          </p>
        </div>
      </div>

      {/* Upload & Input Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 rounded-2xl border border-white/[0.08] bg-[#0B1124] p-6 space-y-5">
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFiles(e.dataTransfer.files);
            }}
            className="rounded-xl border border-dashed border-[#38BDF8]/40 bg-[#070B1A] p-6 text-center space-y-3"
          >
            <Upload className="w-6 h-6 text-[#38BDF8] mx-auto" />
            <div>
              <p className="text-sm font-medium text-white">Drop class note photos here</p>
              <p className="text-xs text-slate-400 mt-1">PNG, JPEG, or WebP · Up to 4 images per scan</p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => handleFiles(e.target.files)}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 rounded-lg bg-[#111936] border border-white/15 text-xs font-medium text-white hover:border-[#38BDF8]/60 transition-colors cursor-pointer"
            >
              Choose Photos
            </button>
          </div>

          {images.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {images.map((img, idx) => (
                <div key={idx} className="relative rounded-lg overflow-hidden border border-white/10 h-24 bg-[#070B1A]">
                  <img
                    src={img.dataUrl}
                    alt={img.name}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                    aria-label={`Remove ${img.name}`}
                    className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/75 text-white flex items-center justify-center hover:bg-rose-500 transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-2">
            <label htmlFor="note-text" className="block text-xs font-medium text-slate-300">
              Optional: paste typed notes or specific doubts
            </label>
            <textarea
              id="note-text"
              rows={3}
              value={textContext}
              onChange={(e) => setTextContext(e.target.value)}
              placeholder="e.g. Explain Docker networking modes and the difference between Terraform and Ansible from today's lecture..."
              className="w-full rounded-xl bg-[#070B1A] border border-white/[0.1] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#38BDF8]/70 resize-none"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <label htmlFor="target-unit" className="text-xs text-slate-400">
                Unit tag
              </label>
              <select
                id="target-unit"
                value={targetUnit}
                onChange={(e) => setTargetUnit(e.target.value as UnitKey | 'auto')}
                className="rounded-lg bg-[#070B1A] border border-white/15 px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#38BDF8]"
              >
                <option value="auto">Auto-detect</option>
                <option value="unit-1">Unit 1: Cloud Foundations</option>
                <option value="unit-2">Unit 2: Docker &amp; K8s</option>
                <option value="unit-3">Unit 3: DevOps &amp; IaC</option>
                <option value="unit-4">Unit 4: Deploy &amp; Monitor</option>
                <option value="notes">General Notes</option>
              </select>
            </div>

            <button
              type="button"
              onClick={handleAnalyze}
              disabled={isAnalyzing}
              className="px-5 py-2.5 rounded-lg bg-[#38BDF8] text-[#050C1B] text-xs font-semibold hover:bg-[#7DD3FC] disabled:opacity-60 transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              {isAnalyzing && <Loader2 className="w-4 h-4 animate-spin" />}
              {isAnalyzing ? 'Analyzing Notes...' : 'Teach Notes & Create Flashcards'}
            </button>
          </div>

          {errorMsg && (
            <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/25 rounded-lg px-3.5 py-2.5">
              {errorMsg}
            </p>
          )}
        </div>

        {/* Ask Gojo AI Tutor Panel */}
        <div className="lg:col-span-5 rounded-2xl border border-white/[0.08] bg-[#0B1124] p-6 space-y-4">
          <div>
            <p className="text-xs font-medium text-[#A78BFA] mb-1">Instant concept Q&amp;A</p>
            <h3 className="text-base font-semibold text-white">Ask a question</h3>
            <p className="text-xs text-slate-400 mt-1">
              Stuck on Kubernetes Services, CALMS, IAM, or Terraform state? Ask directly.
            </p>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={tutorQuestion}
              onChange={(e) => setTutorQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAskTutor();
              }}
              placeholder="Explain Docker layers simply..."
              className="flex-1 rounded-lg bg-[#070B1A] border border-white/10 px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#38BDF8]"
            />
            <button
              type="button"
              onClick={handleAskTutor}
              disabled={tutorLoading}
              aria-label="Send question"
              className="px-3.5 py-2 rounded-lg bg-[#A78BFA] text-[#09061A] font-semibold hover:bg-[#C4B5FD] disabled:opacity-60 transition-colors cursor-pointer shrink-0 flex items-center gap-1"
            >
              {tutorLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </div>

          {tutorError && <p className="text-xs text-rose-400">{tutorError}</p>}

          {tutorReply && (
            <div className="rounded-xl bg-[#070B1A] border border-white/[0.08] p-4 space-y-3 text-sm leading-relaxed">
              <p className="text-slate-200 whitespace-pre-line">{tutorReply.answer}</p>
              <div className="pt-2 border-t border-white/[0.07]">
                <p className="text-[11px] font-medium text-[#38BDF8]">Exam takeaway</p>
                <p className="text-xs text-slate-300 mt-0.5">{tutorReply.examTakeaway}</p>
              </div>
              <p className="text-xs text-[#A78BFA] italic">“{tutorReply.motivationLine}”</p>
            </div>
          )}
        </div>
      </div>

      {/* Analyzed Result Output */}
      {result && (
        <div className="rounded-2xl border border-[#38BDF8]/30 bg-[#0B1124] p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-white/[0.08]">
            <div>
              <p className="text-xs font-medium text-[#38BDF8] mb-1">
                AI-taught lesson · {result.flashcards.length} flashcards generated
              </p>
              <h3 className="text-2xl font-semibold text-white">{result.title}</h3>
              <p className="text-sm text-slate-300 mt-2 max-w-[70ch] leading-relaxed">{result.summary}</p>
            </div>
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaved}
              className={`px-4 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer ${
                isSaved
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/35'
                  : 'bg-[#38BDF8] text-[#050C1B] hover:bg-[#7DD3FC]'
              }`}
            >
              {isSaved && <CheckCircle2 className="w-4 h-4" />}
              {isSaved ? 'Saved to Deck' : 'Save Lesson & Flashcards'}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-5">
              <div>
                <h4 className="text-sm font-semibold text-white mb-2">Step-by-step walkthrough</h4>
                <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                  {result.explanation}
                </p>
              </div>
              <div className="rounded-xl bg-[#070B1A] border border-white/[0.08] p-4 space-y-1.5">
                <p className="text-xs font-medium text-[#A78BFA]">Memory analogy</p>
                <p className="text-sm text-slate-200 leading-relaxed">{result.analogy}</p>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-xl bg-[#070B1A] border border-white/[0.08] p-4 space-y-2.5">
                <h4 className="text-xs font-semibold text-[#38BDF8]">Key concepts</h4>
                <ul className="space-y-2 text-xs sm:text-sm text-slate-200">
                  {result.keyConcepts.map((concept, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#38BDF8] shrink-0" />
                      <span>{concept}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl bg-[#111936] border border-[#A78BFA]/25 p-4">
                <p className="text-[11px] font-semibold text-[#A78BFA] mb-1">Gojo’s study note</p>
                <p className="text-sm text-slate-200 italic">“{result.gojoTip}”</p>
              </div>
            </div>
          </div>

          {/* Generated Flashcard Preview */}
          <div className="space-y-3 pt-4 border-t border-white/[0.08]">
            <h4 className="text-sm font-semibold text-white">Generated flashcards preview</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {result.flashcards.map((fc, i) => (
                <div key={i} className="rounded-xl bg-[#070B1A] border border-white/[0.08] p-4 space-y-2">
                  <p className="text-xs font-semibold text-white leading-snug">{fc.question}</p>
                  <p className="text-xs text-slate-300 leading-relaxed">{fc.answer}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Generated Quick Quiz */}
          {result.quickQuiz?.length > 0 && (
            <div className="space-y-4 pt-4 border-t border-white/[0.08]">
              <h4 className="text-sm font-semibold text-white">Quick check from your notes</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {result.quickQuiz.map((q, qIdx) => {
                  const picked = quizSelections[qIdx];
                  return (
                    <div key={qIdx} className="rounded-xl bg-[#070B1A] border border-white/[0.08] p-4 space-y-3">
                      <p className="text-xs font-semibold text-white leading-snug">{q.question}</p>
                      <div className="space-y-1.5">
                        {q.options.map((opt, oIdx) => {
                          const answered = picked !== undefined;
                          const right = oIdx === q.correctIndex;
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              disabled={answered}
                              onClick={() => setQuizSelections((prev) => ({ ...prev, [qIdx]: oIdx }))}
                              className={`w-full text-left rounded-lg px-3 py-2 text-xs border transition-colors flex items-center justify-between gap-2 ${
                                answered
                                  ? right
                                    ? 'bg-emerald-500/15 border-emerald-400/50 text-white'
                                    : picked === oIdx
                                      ? 'bg-rose-500/15 border-rose-400/50 text-white'
                                      : 'border-white/5 text-slate-500'
                                  : 'border-white/10 text-slate-300 hover:border-[#38BDF8]/50 cursor-pointer'
                              }`}
                            >
                              <span>{opt}</span>
                              {answered && right && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                              {answered && picked === oIdx && !right && <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                      {picked !== undefined && (
                        <p className="text-[11px] text-slate-400 leading-relaxed">{q.explanation}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Saved Note Lessons History */}
      {savedNotes.length > 0 && (
        <div className="space-y-4 pt-4 border-t border-white/[0.08]">
          <h3 className="text-lg font-semibold text-white">Saved class note lessons</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {savedNotes.map((note) => (
              <div key={note.id} className="rounded-xl border border-white/[0.08] bg-[#0B1124] p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#38BDF8] font-medium">
                      {note.unitTag === 'notes' ? 'Class Notes' : note.unitTag.replace('unit-', 'Unit ')}
                    </p>
                    <h4 className="text-base font-semibold text-white mt-0.5">{note.title}</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteNote(note.id)}
                    aria-label={`Delete ${note.title}`}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{note.summary}</p>
                <p className="text-xs text-[#A78BFA] italic">“{note.gojoTip}”</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
