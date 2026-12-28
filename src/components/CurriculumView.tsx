import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Search,
  X,
} from 'lucide-react';
import { COURSE_OUTCOMES, COURSE_UNITS, CourseUnit } from '../data/curriculum';
import { ConceptDiagram, UnitUseCaseDiagram } from './ConceptDiagrams';

interface CurriculumViewProps {
  initialUnit?: CourseUnit['id'];
  checkedTopics: string[];
  onToggleTopic: (topicId: string, unitId: CourseUnit['id']) => void;
  onStartQuiz: (unitId: CourseUnit['id']) => void;
  onOpenLab: (unitId: CourseUnit['id']) => void;
  unitQuizScores: Record<string, number | null>;
}

export function CurriculumView({
  initialUnit = 'unit-1',
  checkedTopics,
  onToggleTopic,
  onStartQuiz,
  onOpenLab,
  unitQuizScores,
}: CurriculumViewProps) {
  const [selectedUnitId, setSelectedUnitId] = useState<CourseUnit['id']>(initialUnit);
  const [expandedTopics, setExpandedTopics] = useState<Set<string>>(() => {
    const unit = COURSE_UNITS.find((u) => u.id === initialUnit) ?? COURSE_UNITS[0];
    return new Set(unit.topics[0] ? [unit.topics[0].id] : []);
  });
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setSelectedUnitId(initialUnit);
    const unit = COURSE_UNITS.find((u) => u.id === initialUnit) ?? COURSE_UNITS[0];
    setExpandedTopics(new Set(unit.topics[0] ? [unit.topics[0].id] : []));
  }, [initialUnit]);

  const selectedUnit = COURSE_UNITS.find((u) => u.id === selectedUnitId) ?? COURSE_UNITS[0];
  const checkedSet = new Set(checkedTopics);

  const toggleTopicOpen = (topicId: string) => {
    setExpandedTopics((prev) => {
      const next = new Set(prev);
      if (next.has(topicId)) next.delete(topicId);
      else next.add(topicId);
      return next;
    });
  };

  const handleSelectUnit = (unit: CourseUnit) => {
    setSelectedUnitId(unit.id);
    setSearchQuery('');
    setExpandedTopics(new Set(unit.topics[0] ? [unit.topics[0].id] : []));
  };

  const handleExpandAll = () => {
    setExpandedTopics(new Set(selectedUnit.topics.map((t) => t.id)));
  };

  const handleCollapseAll = () => {
    setExpandedTopics(new Set());
  };

  // Search across all 4 units
  const trimmedSearch = searchQuery.trim().toLowerCase();
  const visibleEntries = useMemo(() => {
    if (!trimmedSearch) {
      return selectedUnit.topics.map((topic, idx) => ({
        unit: selectedUnit,
        topic,
        displayNumber: `${idx + 1}`,
      }));
    }
    const matches: Array<{ unit: CourseUnit; topic: CourseUnit['topics'][number]; displayNumber: string }> = [];
    COURSE_UNITS.forEach((unit) => {
      unit.topics.forEach((topic, idx) => {
        const hay = [
          topic.title,
          topic.summary,
          topic.easyExplanation,
          topic.analogy,
          ...topic.details,
          ...topic.keyTerms.map((k) => `${k.term} ${k.meaning}`),
        ]
          .join(' ')
          .toLowerCase();
        if (hay.includes(trimmedSearch)) {
          matches.push({ unit, topic, displayNumber: `${unit.number}.${idx + 1}` });
        }
      });
    });
    return matches;
  }, [trimmedSearch, selectedUnit]);

  const allCurrentExpanded =
    !trimmedSearch &&
    selectedUnit.topics.length > 0 &&
    selectedUnit.topics.every((t) => expandedTopics.has(t.id));

  return (
    <section className="space-y-10" aria-label="Course Curriculum">
      {/* Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#38BDF8] mb-1">
            Visual textbook · Diagrams &amp; plain-English guides
          </p>
          <h2 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">
            Every concept explained simply
          </h2>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search any topic (Docker, IAM, Terraform...)"
            aria-label="Search course topics"
            className="w-full rounded-xl bg-[#0B1124] border border-white/10 pl-10 pr-9 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#38BDF8]/70"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Unit Selection Tabs */}
      {!trimmedSearch && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {COURSE_UNITS.map((unit) => {
            const doneCount = unit.topics.filter((t) => checkedSet.has(t.id)).length;
            const pct = Math.round((doneCount / unit.topics.length) * 100);
            const isActive = unit.id === selectedUnitId;

            return (
              <button
                key={unit.id}
                type="button"
                onClick={() => handleSelectUnit(unit)}
                className={`group text-left rounded-xl overflow-hidden border transition-all duration-200 cursor-pointer flex flex-col ${
                  isActive
                    ? 'bg-[#111936] border-[#38BDF8]/60 shadow-lg shadow-[#38BDF8]/10'
                    : 'bg-[#0B1124] border-white/[0.08] hover:border-white/20'
                }`}
              >
                <div className="relative h-24 w-full overflow-hidden bg-[#0F172A]">
                  <img
                    src={unit.image}
                    alt={unit.imageAlt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1124] via-[#0B1124]/45 to-transparent" />
                  <div className="absolute bottom-2.5 left-3.5 right-3.5 flex items-center justify-between text-[11px] text-slate-200 font-medium tabular-nums">
                    <span>Unit {unit.number}</span>
                    <span>{unit.hours} hrs</span>
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-white leading-snug">{unit.shortTitle}</h3>
                    <p className="text-xs text-slate-400 mt-1 tabular-nums">
                      {doneCount}/{unit.topics.length} topics · {unit.outcomeCode}
                    </p>
                  </div>
                  <div className="w-full h-1.5 bg-white/[0.07] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#38BDF8] rounded-full transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Selected Unit Deep Study Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className={trimmedSearch ? 'lg:col-span-12 space-y-4' : 'lg:col-span-8 space-y-4'}>
          {!trimmedSearch ? (
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-white/[0.08]">
              <div>
                <p className="text-xs text-[#38BDF8] font-medium mb-1">
                  Unit {selectedUnit.number} · {selectedUnit.hours} hours · {selectedUnit.outcomeCode}
                </p>
                <h3 className="text-2xl font-semibold text-white tracking-tight text-balance">
                  {selectedUnit.title}
                </h3>
                <p className="text-sm text-slate-300 mt-2 max-w-[68ch] leading-relaxed">
                  {selectedUnit.overview}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={allCurrentExpanded ? handleCollapseAll : handleExpandAll}
                  className="px-3 py-2 rounded-lg text-xs font-medium text-slate-300 border border-white/15 hover:border-white/30 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {allCurrentExpanded ? 'Collapse All' : 'Expand All'}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenLab(selectedUnit.id)}
                  className="px-3 py-2 rounded-lg text-xs font-medium text-slate-200 border border-white/15 hover:border-[#38BDF8]/60 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open Lab
                </button>
                <button
                  type="button"
                  onClick={() => onStartQuiz(selectedUnit.id)}
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#38BDF8] text-[#050C1B] hover:bg-[#7DD3FC] transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5"
                >
                  Practice Quiz
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <p className="text-sm text-slate-300">
                Showing <span className="text-white font-semibold tabular-nums">{visibleEntries.length}</span>{' '}
                matching topic{visibleEntries.length === 1 ? '' : 's'} for “{searchQuery}”
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-xs text-[#38BDF8] hover:underline cursor-pointer"
              >
                Clear search
              </button>
            </div>
          )}

          {visibleEntries.length === 0 ? (
            <div className="rounded-xl border border-white/[0.08] bg-[#0B1124] p-8 text-center">
              <p className="text-sm text-slate-300">No topics matched “{searchQuery}”. Try “Docker”, “Terraform”, “Ansible”, or “IaaS”.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {visibleEntries.map(({ unit, topic, displayNumber }) => {
                const isChecked = checkedSet.has(topic.id);
                const isExpanded = Boolean(trimmedSearch) || expandedTopics.has(topic.id);

                return (
                  <article
                    key={topic.id}
                    className="rounded-2xl border border-white/[0.08] bg-[#0B1124] overflow-hidden"
                  >
                    {/* Header Row */}
                    <div className="flex items-start gap-3.5 p-4 sm:p-5">
                      <button
                        type="button"
                        onClick={() => onToggleTopic(topic.id, unit.id)}
                        aria-label={`Mark ${topic.title} as ${isChecked ? 'incomplete' : 'complete'}`}
                        className={`mt-0.5 w-6 h-6 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                          isChecked
                            ? 'bg-[#38BDF8] border-[#38BDF8] text-[#050C1B]'
                            : 'border-white/25 text-transparent hover:border-[#38BDF8]'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleTopicOpen(topic.id)}
                        className="flex-1 text-left cursor-pointer min-w-0"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span
                            className={`text-base font-semibold leading-snug ${
                              isChecked ? 'text-slate-300 line-through decoration-slate-500' : 'text-white'
                            }`}
                          >
                            {displayNumber}. {topic.title}
                          </span>
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                          )}
                        </div>
                        <p className="text-xs sm:text-sm text-slate-400 mt-1 leading-relaxed">
                          {trimmedSearch ? `Unit ${unit.number}: ${unit.shortTitle} · ` : ''}
                          {topic.summary}
                        </p>
                      </button>
                    </div>

                    {/* Expanded Visual Lesson */}
                    {isExpanded && (
                      <div className="px-4 sm:px-6 pb-6 space-y-5 border-t border-white/[0.06] pt-5">
                        {/* 1. Visual Architecture Diagram */}
                        <ConceptDiagram topicId={topic.id} />

                        {/* 2. Easy Explanation + Analogy */}
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                          <div className="md:col-span-7 rounded-xl bg-[#070B1A] border border-white/[0.07] p-4 space-y-1.5">
                            <p className="text-xs font-semibold text-[#38BDF8]">In plain English</p>
                            <p className="text-sm text-slate-200 leading-relaxed">
                              {topic.easyExplanation}
                            </p>
                          </div>
                          <div className="md:col-span-5 rounded-xl bg-[#111530] border border-[#A78BFA]/25 p-4 space-y-1.5">
                            <p className="text-xs font-semibold text-[#A78BFA]">Easy analogy</p>
                            <p className="text-sm text-slate-200 leading-relaxed">
                              {topic.analogy}
                            </p>
                          </div>
                        </div>

                        {/* 3. Full Syllabus Breakdown */}
                        <div className="space-y-2.5">
                          <p className="text-xs font-semibold text-slate-300">Complete breakdown</p>
                          <ul className="space-y-2.5 text-sm text-slate-200 leading-relaxed">
                            {topic.details.map((line, i) => (
                              <li key={i} className="flex items-start gap-2.5">
                                <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#38BDF8] shrink-0" aria-hidden="true" />
                                <span>{line}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* 4. Plain-English Key Terms Glossary */}
                        <div className="space-y-2.5">
                          <p className="text-xs font-semibold text-slate-300">Key terms made simple</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {topic.keyTerms.map((item) => (
                              <div
                                key={item.term}
                                className="rounded-lg bg-[#070B1A] border border-white/[0.07] px-3.5 py-2.5"
                              >
                                <p className="text-xs font-semibold text-white">{item.term}</p>
                                <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                                  {item.meaning}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* 5. Real Command / Config Example */}
                        {topic.codeSnippet && (
                          <div className="rounded-xl overflow-hidden border border-white/[0.08] bg-[#060A18]">
                            <div className="px-4 py-2 border-b border-white/[0.07] text-[11px] font-medium text-slate-300">
                              {topic.codeSnippet.label}
                            </div>
                            <pre className="p-4 text-xs font-mono text-[#BAE6FD] leading-relaxed overflow-x-auto">
                              <code>{topic.codeSnippet.code}</code>
                            </pre>
                          </div>
                        )}

                        {/* 6. AWS / Azure / GCP Mapping */}
                        {topic.providerMap && (
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div className="rounded-lg bg-[#070B1A] border border-white/[0.07] p-3">
                              <p className="text-[11px] font-medium text-[#38BDF8] mb-1">AWS</p>
                              <p className="text-xs text-slate-200 leading-snug">{topic.providerMap.aws}</p>
                            </div>
                            <div className="rounded-lg bg-[#070B1A] border border-white/[0.07] p-3">
                              <p className="text-[11px] font-medium text-[#A78BFA] mb-1">Azure</p>
                              <p className="text-xs text-slate-200 leading-snug">{topic.providerMap.azure}</p>
                            </div>
                            <div className="rounded-lg bg-[#070B1A] border border-white/[0.07] p-3">
                              <p className="text-[11px] font-medium text-emerald-400 mb-1">GCP</p>
                              <p className="text-xs text-slate-200 leading-snug">{topic.providerMap.gcp}</p>
                            </div>
                          </div>
                        )}

                        {/* 7. Exam Takeaway */}
                        <div className="rounded-xl bg-[#111936] border border-[#38BDF8]/25 px-4 py-3">
                          <p className="text-[11px] font-semibold text-[#38BDF8] mb-0.5">Exam takeaway</p>
                          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{topic.examTip}</p>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Side Mentor, Use Case Blueprint & Mastery Snapshot */}
        {!trimmedSearch && (
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-20">
            <div className="rounded-xl overflow-hidden border border-white/[0.08] bg-[#0B1124]">
              <div className="relative h-40 w-full bg-[#070B1A]">
                <img
                  src={selectedUnit.image}
                  alt={selectedUnit.imageAlt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1124] via-[#0B1124]/30 to-transparent" />
              </div>
              <div className="p-5 space-y-4">
                <div>
                  <p className="text-xs font-medium text-[#38BDF8] mb-1">Real-world use case</p>
                  <h4 className="text-base font-semibold text-white leading-snug">
                    {selectedUnit.useCase}
                  </h4>
                  <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                    {selectedUnit.useCaseSolution}
                  </p>
                </div>

                <UnitUseCaseDiagram unitId={selectedUnit.id} />

                <div className="pt-3 border-t border-white/[0.08]">
                  <p className="text-xs font-medium text-[#A78BFA] mb-1">Gojo’s perspective</p>
                  <p className="text-sm text-slate-200 italic leading-relaxed">
                    “{selectedUnit.gojoNote}”
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-white/[0.08] bg-[#0B1124] p-5 space-y-3">
              <h4 className="text-sm font-semibold text-white">Unit mastery snapshot</h4>
              <div className="grid grid-cols-2 gap-3 text-sm tabular-nums">
                <div className="rounded-lg bg-[#070B1A] border border-white/[0.06] p-3">
                  <p className="text-[11px] text-slate-400">Topics checked</p>
                  <p className="text-lg font-semibold text-white mt-0.5">
                    {selectedUnit.topics.filter((t) => checkedSet.has(t.id)).length}/{selectedUnit.topics.length}
                  </p>
                </div>
                <div className="rounded-lg bg-[#070B1A] border border-white/[0.06] p-3">
                  <p className="text-[11px] text-slate-400">Best quiz score</p>
                  <p className="text-lg font-semibold text-[#38BDF8] mt-0.5">
                    {unitQuizScores[selectedUnit.id] !== null && unitQuizScores[selectedUnit.id] !== undefined
                      ? `${unitQuizScores[selectedUnit.id]}%`
                      : '—'}
                  </p>
                </div>
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* Course Outcomes Attainment Matrix */}
      <div className="pt-6 border-t border-white/[0.08] space-y-4">
        <div>
          <h3 className="text-lg font-semibold text-white">Course outcomes (CO1–CO4)</h3>
          <p className="text-sm text-slate-400 mt-1">
            Progress automatically updates as you check off syllabus concepts across all four units.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {COURSE_OUTCOMES.map((co) => {
            const linkedTopics = COURSE_UNITS.filter((u) => co.unitIds.includes(u.id)).flatMap((u) => u.topics);
            const completed = linkedTopics.filter((t) => checkedSet.has(t.id)).length;
            const pct = linkedTopics.length ? Math.round((completed / linkedTopics.length) * 100) : 0;

            return (
              <div
                key={co.code}
                className="rounded-xl border border-white/[0.08] bg-[#0B1124] p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-mono font-semibold text-[#38BDF8] mb-1">{co.code}</p>
                    <p className="text-sm text-slate-200 leading-relaxed">{co.description}</p>
                  </div>
                  <span className="text-sm font-mono font-semibold text-white tabular-nums shrink-0">
                    {pct}%
                  </span>
                </div>
                <div className="space-y-1.5">
                  <div className="h-1.5 w-full rounded-full bg-white/[0.07] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#38BDF8] to-[#A78BFA] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="text-xs text-slate-400 tabular-nums">
                    {completed} of {linkedTopics.length} linked concepts checked off
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
