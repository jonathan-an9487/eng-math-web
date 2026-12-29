import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookMarked,
  ChevronRight,
  Dices,
  Eye,
  EyeOff,
  Lightbulb,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { ChapterModule } from '../types/curriculum';
import type { AppEdition } from '../content/registry';
import {
  buildOriginalNotePool,
  FB_HOMEWORK_TEMPLATE_COUNT,
  generateFbHomeworkBatch,
  generateProceduralBatch,
  QuizChapterKey,
  QuizProblem,
  regenerateSameTemplate,
} from '../utils/quizGenerator';
import { pickDistinct } from '../utils/mathFormat';
import { MathFormula, MathText } from './MathBlock';
import { OnThisPageToc, TocItem } from './OnThisPageToc';

interface RandomQuizViewProps {
  edition: AppEdition;
  chapters: ChapterModule[];
  onOpenCheatSheet: () => void;
}

type QuizSourceMode = 'procedural' | 'fb-homework' | 'original';
type BatchCount = 1 | 3 | 5;

interface QuizItemProgress {
  showHint: boolean;
  revealedSteps: number;
  showAnswer: boolean;
}

interface PersistedQuizSession {
  sourceMode: QuizSourceMode;
  batchCount: BatchCount;
  selectedChapters: QuizChapterKey[];
  onlyExamStyle: boolean;
  problems: QuizProblem[];
  itemProgress: Record<string, QuizItemProgress>;
}

const DEFAULT_PROGRESS: QuizItemProgress = {
  showHint: false,
  revealedSteps: 0,
  showAnswer: false,
};

function isValidProblem(p: unknown, availableKeys: QuizChapterKey[]): p is QuizProblem {
  if (!p || typeof p !== 'object') return false;
  const item = p as Partial<QuizProblem>;
  return (
    typeof item.id === 'string' &&
    typeof item.templateId === 'string' &&
    typeof item.chapterKey === 'string' &&
    availableKeys.includes(item.chapterKey as QuizChapterKey) &&
    typeof item.promptLatex === 'string' &&
    typeof item.answerLatex === 'string' &&
    Array.isArray(item.steps)
  );
}

function loadPersistedSession(
  storageKey: string,
  availableKeys: QuizChapterKey[]
): PersistedQuizSession | null {
  try {
    const raw = sessionStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedQuizSession>;
    const sourceMode: QuizSourceMode =
      parsed.sourceMode === 'original'
        ? 'original'
        : parsed.sourceMode === 'fb-homework'
          ? 'fb-homework'
          : 'procedural';
    const batchCount: BatchCount =
      parsed.batchCount === 1 || parsed.batchCount === 3 || parsed.batchCount === 5
        ? parsed.batchCount
        : 3;
    if (!Array.isArray(parsed.problems) || parsed.problems.length === 0) return null;
    if (!parsed.problems.every((p) => isValidProblem(p, availableKeys))) return null;

    const validChapters = Array.isArray(parsed.selectedChapters)
      ? parsed.selectedChapters.filter((k): k is QuizChapterKey =>
          availableKeys.includes(k as QuizChapterKey)
        )
      : [];
    const selectedChapters = validChapters.length > 0 ? validChapters : availableKeys;

    const safeProgress: Record<string, QuizItemProgress> = {};
    if (parsed.itemProgress && typeof parsed.itemProgress === 'object') {
      for (const p of parsed.problems) {
        const saved = (parsed.itemProgress as Record<string, Partial<QuizItemProgress>>)[
          p.id
        ];
        if (saved && typeof saved === 'object') {
          safeProgress[p.id] = {
            showHint: Boolean(saved.showHint),
            revealedSteps:
              typeof saved.revealedSteps === 'number' && saved.revealedSteps >= 0
                ? Math.min(saved.revealedSteps, p.steps.length)
                : 0,
            showAnswer: Boolean(saved.showAnswer),
          };
        }
      }
    }

    return {
      sourceMode,
      batchCount,
      selectedChapters,
      onlyExamStyle: Boolean(parsed.onlyExamStyle),
      problems: parsed.problems,
      itemProgress: safeProgress,
    };
  } catch {
    return null;
  }
}

const CHAPTER_OPTION_MAP: Record<QuizChapterKey, string> = {
  ch2: 'Ch.02 一階 ODE',
  ch3: 'Ch.03 高階 ODE',
  ch4: 'Ch.04 Laplace',
  ch5: 'Ch.05 傅立葉',
};

function getQuizChapterKey(chapterId: string): QuizChapterKey | null {
  if (chapterId.includes('first-order')) return 'ch2';
  if (chapterId.includes('higher-order')) return 'ch3';
  if (chapterId.includes('laplace')) return 'ch4';
  if (chapterId.includes('fourier')) return 'ch5';
  return null;
}

function deriveAvailableChapterOptions(
  chapters: ChapterModule[]
): { key: QuizChapterKey; label: string }[] {
  const seen = new Set<QuizChapterKey>();
  const opts: { key: QuizChapterKey; label: string }[] = [];
  for (const ch of chapters) {
    if (ch.isConceptOnly || ch.pendingNotes) continue;
    const key = getQuizChapterKey(ch.id);
    if (key && !seen.has(key)) {
      seen.add(key);
      opts.push({ key, label: CHAPTER_OPTION_MAP[key] });
    }
  }
  return opts;
}

interface ProblemCardProps {
  problem: QuizProblem;
  index: number;
  total: number;
  sourceMode: QuizSourceMode;
  progress: QuizItemProgress;
  onUpdateProgress: (patch: Partial<QuizItemProgress>) => void;
  onSwapSameType: () => void;
}

const QuizProblemItem: React.FC<ProblemCardProps> = ({
  problem,
  index,
  total,
  sourceMode,
  progress,
  onUpdateProgress,
  onSwapSameType,
}) => {
  const { showHint, revealedSteps, showAnswer } = progress;

  const totalSteps = problem.steps.length;
  const allStepsRevealed = revealedSteps >= totalSteps;

  const handleRevealNextStep = () => {
    if (revealedSteps < totalSteps) {
      const next = revealedSteps + 1;
      onUpdateProgress({
        revealedSteps: next,
        ...(next >= totalSteps ? { showAnswer: true } : {}),
      });
    }
  };

  return (
    <section
      id={problem.id}
      className="scroll-mt-24 py-9 first:pt-2 last:pb-4"
    >
      {/* Top Meta Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono font-semibold text-m3-primary">
            {total > 1 ? `Q${String(index + 1).padStart(2, '0')}` : '隨機練習題'}
          </span>
          <span className="text-m3-outline-variant">·</span>
          <span className="text-m3-on-surface-variant">{problem.topicTag}</span>
        </div>

        <span className="font-mono text-[11px] text-m3-muted">
          ({problem.sourceStyle})
        </span>
      </div>

      {/* Prompt Instruction */}
      <p className="mt-3 text-[15.5px] leading-relaxed text-m3-on-surface">
        <MathText text={problem.promptText} />
      </p>

      {/* Pure Clean Tonal Problem Surface */}
      <div className="formula-card-math mt-4 rounded-[20px] bg-m3-surface-low px-5 py-7 text-center sm:px-8">
        <MathFormula latex={problem.promptLatex} display />
      </div>

      {/* Progressive Controls Bar (Zero Spoilers Until Clicked) */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onUpdateProgress({ showHint: !showHint })}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              showHint
                ? 'bg-m3-secondary-container text-m3-on-secondary-container'
                : 'm3-btn-outlined'
            }`}
          >
            <Lightbulb className="h-3.5 w-3.5" />
            {showHint ? '隱藏提示' : '解題提示'}
          </button>

          <button
            onClick={handleRevealNextStep}
            disabled={allStepsRevealed}
            className="m3-btn-tonal inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-medium disabled:opacity-40"
          >
            <span>
              {revealedSteps === 0
                ? '逐步看詳解'
                : allStepsRevealed
                  ? `已展開全部 ${totalSteps} 步`
                  : `下一步 (${revealedSteps}/${totalSteps})`}
            </span>
            {!allStepsRevealed && <ChevronRight className="h-3.5 w-3.5" />}
          </button>

          <button
            onClick={() => onUpdateProgress({ showAnswer: !showAnswer })}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              showAnswer
                ? 'bg-m3-primary text-m3-on-primary'
                : 'm3-btn-outlined'
            }`}
          >
            {showAnswer ? (
              <>
                <EyeOff className="h-3.5 w-3.5" />
                隱藏答案
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" />
                直接對答案
              </>
            )}
          </button>
        </div>

        <button
          onClick={onSwapSameType}
          className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium text-m3-muted transition hover:bg-m3-surface-low hover:text-m3-primary"
          title={
            sourceMode === 'procedural' || sourceMode === 'fb-homework'
              ? '同題型換一組新數字'
              : '換抽另一題原題'
          }
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>
            {sourceMode === 'procedural' || sourceMode === 'fb-homework'
              ? '換同型新數字'
              : '換另一題'}
          </span>
        </button>
      </div>

      {/* Optional Hint Line */}
      {showHint && (
        <p className="mt-4 border-l-2 border-m3-primary/60 pl-3.5 text-sm leading-7 text-m3-on-surface-variant">
          <span className="mr-1.5 font-medium text-m3-primary">思路</span>
          <MathText text={problem.hint} />
        </p>
      )}

      {/* Optional Progressive Step-by-Step Walkthrough */}
      {revealedSteps > 0 && (
        <ol className="mt-5 space-y-4 border-l-2 border-m3-outline-variant/70 pl-5">
          {problem.steps.slice(0, revealedSteps).map((step, idx) => (
            <li key={idx}>
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-xs font-medium text-m3-primary">
                  STEP {String(idx + 1).padStart(2, '0')}
                </span>
                <h4 className="text-[14.5px] font-medium text-m3-on-surface">
                  {step.title}
                </h4>
              </div>
              <p className="mt-1 text-sm leading-7 text-m3-on-surface-variant">
                <MathText text={step.explanation} />
              </p>
              {step.latex && (
                <div className="mt-2 overflow-x-auto rounded-2xl bg-m3-surface-low px-4 py-3">
                  <MathFormula latex={step.latex} display />
                </div>
              )}
            </li>
          ))}
        </ol>
      )}

      {/* Optional Final Answer Reveal */}
      {showAnswer && (
        <div className="mt-5 rounded-2xl bg-m3-secondary-container/50 px-5 py-4">
          <div className="mb-1 font-mono text-[11px] font-medium text-m3-primary">
            參考答案
          </div>
          <MathFormula latex={problem.answerLatex} display />
        </div>
      )}
    </section>
  );
};

export const RandomQuizView: React.FC<RandomQuizViewProps> = ({
  edition,
  chapters,
  onOpenCheatSheet,
}) => {
  const storageKey = `eng-math-quiz-session-v1-${edition}`;

  const availableChapterOptions = useMemo(
    () => deriveAvailableChapterOptions(chapters),
    [chapters]
  );
  const availableKeys = useMemo(
    () => availableChapterOptions.map((opt) => opt.key),
    [availableChapterOptions]
  );
  const availableKeySignature = availableKeys.join(',');

  // Load persisted quiz session once on mount so navigating away or refreshing keeps active problems
  const initialSession = useMemo(
    () => loadPersistedSession(storageKey, availableKeys),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [storageKey]
  );

  const [sourceMode, setSourceMode] = useState<QuizSourceMode>(
    () => initialSession?.sourceMode ?? 'procedural'
  );
  const [batchCount, setBatchCount] = useState<BatchCount>(
    () => initialSession?.batchCount ?? 3
  );
  const [selectedChapters, setSelectedChapters] = useState<QuizChapterKey[]>(
    () => initialSession?.selectedChapters ?? availableKeys
  );
  const [onlyExamStyle, setOnlyExamStyle] = useState<boolean>(
    () => initialSession?.onlyExamStyle ?? false
  );
  const [itemProgress, setItemProgress] = useState<Record<string, QuizItemProgress>>(
    () => initialSession?.itemProgress ?? {}
  );

  const originalPool = useMemo(() => buildOriginalNotePool(chapters), [chapters]);

  const drawProblems = useCallback(
    (
      mode: QuizSourceMode,
      chKeys: QuizChapterKey[],
      examOnly: boolean,
      count: BatchCount
    ): QuizProblem[] => {
      const scopedKeys = chKeys.filter((k) => availableKeys.includes(k));
      const effectiveKeys = scopedKeys.length > 0 ? scopedKeys : availableKeys;
      if (mode === 'procedural') {
        return generateProceduralBatch(effectiveKeys, examOnly, count);
      }
      if (mode === 'fb-homework') {
        return generateFbHomeworkBatch(effectiveKeys, count);
      }
      let filtered = originalPool.filter((p) => effectiveKeys.includes(p.chapterKey));
      if (examOnly) {
        const examSet = filtered.filter((p) => p.isExamStyle);
        if (examSet.length > 0) filtered = examSet;
      }
      if (filtered.length === 0) {
        filtered = originalPool.filter((p) => availableKeys.includes(p.chapterKey));
      }
      return pickDistinct(filtered, Math.min(count, filtered.length));
    },
    [availableKeys, originalPool]
  );

  const [problems, setProblems] = useState<QuizProblem[]>(
    () => initialSession?.problems ?? generateProceduralBatch(availableKeys, false, 3)
  );

  // Persist active quiz session into sessionStorage on every state update
  useEffect(() => {
    try {
      const payload: PersistedQuizSession = {
        sourceMode,
        batchCount,
        selectedChapters,
        onlyExamStyle,
        problems,
        itemProgress,
      };
      sessionStorage.setItem(storageKey, JSON.stringify(payload));
    } catch {
      // ignore storage quota / private mode errors
    }
  }, [storageKey, sourceMode, batchCount, selectedChapters, onlyExamStyle, problems, itemProgress]);

  useEffect(() => {
    setSelectedChapters((prev) => {
      const valid = prev.filter((k) => availableKeys.includes(k));
      if (valid.length === prev.length && valid.length > 0) return prev;
      const next = valid.length > 0 ? valid : availableKeys;
      setProblems(drawProblems(sourceMode, next, onlyExamStyle, batchCount));
      setItemProgress({});
      return next;
    });
  }, [availableKeySignature, availableKeys, drawProblems, sourceMode, onlyExamStyle, batchCount]);

  const updateItemProgress = useCallback(
    (problemId: string, patch: Partial<QuizItemProgress>) => {
      setItemProgress((prev) => ({
        ...prev,
        [problemId]: {
          ...(prev[problemId] ?? DEFAULT_PROGRESS),
          ...patch,
        },
      }));
    },
    []
  );

  const regenerateAll = useCallback(
    (
      nextMode = sourceMode,
      nextChapters = selectedChapters,
      nextExamOnly = onlyExamStyle,
      nextCount = batchCount
    ) => {
      setProblems(drawProblems(nextMode, nextChapters, nextExamOnly, nextCount));
      setItemProgress({});
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [sourceMode, selectedChapters, onlyExamStyle, batchCount, drawProblems]
  );

  const toggleChapter = (key: QuizChapterKey) => {
    const exists = selectedChapters.includes(key);
    let next: QuizChapterKey[];
    if (exists) {
      if (selectedChapters.length === 1) return; // keep at least 1 chapter active
      next = selectedChapters.filter((k) => k !== key);
    } else {
      next = [...selectedChapters, key];
    }
    setSelectedChapters(next);
    setProblems(drawProblems(sourceMode, next, onlyExamStyle, batchCount));
    setItemProgress({});
  };

  const handleModeChange = (mode: QuizSourceMode) => {
    setSourceMode(mode);
    setProblems(drawProblems(mode, selectedChapters, onlyExamStyle, batchCount));
    setItemProgress({});
  };

  const handleCountChange = (count: BatchCount) => {
    setBatchCount(count);
    setProblems(drawProblems(sourceMode, selectedChapters, onlyExamStyle, count));
    setItemProgress({});
  };

  const handleToggleExamStyle = () => {
    const next = !onlyExamStyle;
    setOnlyExamStyle(next);
    setProblems(drawProblems(sourceMode, selectedChapters, next, batchCount));
    setItemProgress({});
  };

  const handleSwapSingle = (idx: number) => {
    const target = problems[idx];
    if (!target) return;
    if (sourceMode === 'procedural' || sourceMode === 'fb-homework') {
      const replacement = regenerateSameTemplate(target.templateId, originalPool);
      if (replacement) {
        setProblems((prev) => prev.map((p, i) => (i === idx ? replacement : p)));
        setItemProgress((prev) => {
          const copy = { ...prev };
          delete copy[target.id];
          return copy;
        });
      }
    } else {
      const existingIds = new Set(problems.map((p) => p.id));
      let candidates = originalPool.filter(
        (p) =>
          selectedChapters.includes(p.chapterKey) &&
          (!onlyExamStyle || p.isExamStyle) &&
          !existingIds.has(p.id)
      );
      if (candidates.length === 0) {
        candidates = originalPool.filter(
          (p) => availableKeys.includes(p.chapterKey) && p.id !== target.id
        );
      }
      if (candidates.length > 0) {
        const nextItem = candidates[Math.floor(Math.random() * candidates.length)];
        setProblems((prev) => prev.map((p, i) => (i === idx ? nextItem : p)));
        setItemProgress((prev) => {
          const copy = { ...prev };
          delete copy[target.id];
          return copy;
        });
      }
    }
  };

  const tocItems: TocItem[] = useMemo(
    () =>
      problems.map((p, idx) => ({
        id: p.id,
        label: `${problems.length > 1 ? `Q${idx + 1} ` : ''}${p.topicTag}`,
      })),
    [problems]
  );

  return (
    <div>
      {/* Top Centered 3-Segment Mode Bar */}
      <div className="sticky top-12 z-20 -mx-5 mb-9 bg-m3-surface/92 px-5 py-3 backdrop-blur-md sm:-mx-10 sm:px-10 lg:top-0 lg:-mx-12 lg:px-12 lg:py-4">
        <div
          role="tablist"
          aria-label="出題模式切換"
          className="mx-auto grid w-full max-w-xl grid-cols-3 rounded-full border border-m3-outline-variant bg-m3-surface-low p-1"
        >
          <button
            role="tab"
            aria-selected={sourceMode === 'procedural'}
            onClick={() => handleModeChange('procedural')}
            className={`rounded-full px-3 py-2 text-xs font-medium transition sm:px-4 sm:text-sm ${
              sourceMode === 'procedural'
                ? 'bg-m3-secondary-container text-m3-on-secondary-container'
                : 'text-m3-on-surface-variant hover:text-m3-on-surface'
            }`}
          >
            無限隨機變題
          </button>
          <button
            role="tab"
            aria-selected={sourceMode === 'fb-homework'}
            onClick={() => handleModeChange('fb-homework')}
            className={`rounded-full px-3 py-2 text-xs font-medium transition sm:px-4 sm:text-sm ${
              sourceMode === 'fb-homework'
                ? 'bg-m3-secondary-container text-m3-on-secondary-container'
                : 'text-m3-on-surface-variant hover:text-m3-on-surface'
            }`}
          >
            FB 習題無限練
          </button>
          <button
            role="tab"
            aria-selected={sourceMode === 'original'}
            onClick={() => handleModeChange('original')}
            className={`rounded-full px-3 py-2 text-xs font-medium transition sm:px-4 sm:text-sm ${
              sourceMode === 'original'
                ? 'bg-m3-secondary-container text-m3-on-secondary-container'
                : 'text-m3-on-surface-variant hover:text-m3-on-surface'
            }`}
          >
            筆記原題抽考 ({originalPool.length})
          </button>
        </div>
      </div>

      {/* Main Column + Right On-This-Page TOC */}
      <div className="flex items-start justify-between gap-12">
        <div className="min-w-0 max-w-3xl flex-1">
          {/* Clean Editorial Header */}
          <header className="border-b border-m3-outline-variant/60 pb-6">
            <div className="font-mono text-xs text-m3-primary">
              PRACTICE GENERATOR ・ 隨機出題器
            </div>
            <h1 className="mt-2 text-3xl font-medium tracking-tight text-m3-on-surface sm:text-[2.6rem] sm:leading-tight">
              {sourceMode === 'fb-homework'
                ? 'FB 習題無限變題練習區'
                : sourceMode === 'procedural'
                  ? '隨機變題練習卷'
                  : '課堂原題隨機抽考'}
            </h1>
            <p className="mt-2 text-[15px] leading-relaxed text-m3-on-surface-variant">
              {sourceMode === 'fb-homework'
                ? '嚴格只收錄 FB 社團期中考後全部 9 份「習題」（11/11–12/23，不含課堂練習），自動換數字無限刷題，每題附完整解題步驟。'
                : sourceMode === 'procedural'
                  ? '依照筆記 EX、12-9.pdf p.8 與 IMG_3908.jpg 題型自動換數字出題，保證乾淨整數與分數解；先自己在紙上寫完再展開步驟核對。'
                  : '從全站課堂筆記 EX、12-9.pdf p.8 與 IMG_3908.jpg 原題中隨機抽考，考前快速刷熟老師寫過的經典題。'}
            </p>
          </header>

          {/* Compact Filter & Draw Controls */}
          <div className="mt-6 space-y-3 border-b border-m3-outline-variant/60 pb-6">
            {/* Row 1: Chapter Pills + Exam-Style Preset */}
            <div className="flex flex-wrap items-center gap-1.5">
              {(sourceMode === 'fb-homework'
                ? availableChapterOptions.filter((opt) => opt.key === 'ch4' || opt.key === 'ch5')
                : availableChapterOptions
              ).map((opt) => {
                const active = selectedChapters.includes(opt.key);
                return (
                  <button
                    key={opt.key}
                    onClick={() => toggleChapter(opt.key)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                      active
                        ? 'bg-m3-secondary-container text-m3-on-secondary-container'
                        : 'text-m3-muted hover:bg-m3-surface-low hover:text-m3-on-surface'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}

              {sourceMode === 'fb-homework' ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-m3-outline-variant px-3.5 py-1.5 text-xs text-m3-muted">
                  11/11–12/23 共 9 份 FB 習題（{FB_HOMEWORK_TEMPLATE_COUNT} 題型・不含課堂練習）
                </span>
              ) : (
                <button
                  onClick={handleToggleExamStyle}
                  className={`inline-flex items-center gap-1 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                    onlyExamStyle
                      ? 'border-m3-primary bg-m3-primary-container text-m3-on-primary-container'
                      : 'border-m3-outline-variant text-m3-on-surface-variant hover:bg-m3-surface-low'
                  }`}
                >
                  <Sparkles className="h-3 w-3" />
                  <span>只出 12-9 P.8 / IMG_3908 高頻考型</span>
                </button>
              )}
            </div>

            {/* Row 2: Batch Count + Primary Reroll Button */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="inline-flex rounded-full border border-m3-outline-variant bg-m3-surface-low p-0.5">
                {([1, 3, 5] as BatchCount[]).map((c) => (
                  <button
                    key={c}
                    onClick={() => handleCountChange(c)}
                    className={`rounded-full px-3.5 py-1 text-xs font-medium transition ${
                      batchCount === c
                        ? 'bg-m3-secondary-container text-m3-on-secondary-container'
                        : 'text-m3-muted hover:text-m3-on-surface'
                    }`}
                  >
                    {c === 1 ? '單題練' : `${c} 題小考`}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={onOpenCheatSheet}
                  className="m3-btn-outlined inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium sm:text-sm"
                >
                  <BookMarked className="h-4 w-4 text-m3-primary" />
                  <span>公式速查</span>
                </button>
                <button
                  onClick={() => regenerateAll()}
                  className="m3-btn-filled inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-medium sm:text-sm"
                >
                  <Dices className="h-4 w-4" />
                  <span>重新隨機出題</span>
                </button>
              </div>
            </div>
          </div>

          {/* Problems List */}
          <div className="divide-y divide-m3-outline-variant/60">
            {problems.map((problem, idx) => (
              <QuizProblemItem
                key={problem.id}
                problem={problem}
                index={idx}
                total={problems.length}
                sourceMode={sourceMode}
                progress={itemProgress[problem.id] ?? DEFAULT_PROGRESS}
                onUpdateProgress={(patch) => updateItemProgress(problem.id, patch)}
                onSwapSameType={() => handleSwapSingle(idx)}
              />
            ))}
          </div>

          {/* Bottom Reroll Action */}
          <div className="mt-10 flex justify-center border-t border-m3-outline-variant/60 pt-8">
            <button
              onClick={() => regenerateAll()}
              className="m3-btn-tonal inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-medium"
            >
              <Dices className="h-4 w-4" />
              <span>再出一組全新題目</span>
            </button>
          </div>
        </div>

        {/* Right "On this page" TOC */}
        <OnThisPageToc
          heading={problems.length > 1 ? `本卷題目 (${problems.length})` : '目前題目'}
          items={tocItems}
          footer={
            <button
              type="button"
              onClick={onOpenCheatSheet}
              className="m3-btn-outlined inline-flex w-full items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition"
            >
              <BookMarked className="h-3.5 w-3.5 text-m3-primary" />
              <span>公式速查</span>
            </button>
          }
        />
      </div>

      {/* Mobile / narrow-screen floating formula cheat-sheet shortcut */}
      <button
        type="button"
        onClick={onOpenCheatSheet}
        aria-label="開啟公式速查"
        className="m3-btn-outlined fixed bottom-5 right-5 z-30 inline-flex items-center gap-1.5 rounded-full bg-m3-surface/95 px-3.5 py-2 text-xs font-medium shadow-md backdrop-blur-md xl:hidden"
      >
        <BookMarked className="h-3.5 w-3.5 text-m3-primary" />
        <span>公式速查</span>
      </button>
    </div>
  );
};
