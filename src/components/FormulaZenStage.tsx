import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { ChapterModule, TopicModule } from '../types/curriculum';
import { MathFormula, MathText } from './MathBlock';
import { ZenMemoryContent } from './ZenMemoryVisuals';

function isInsideHorizontallyScrollable(
  target: EventTarget | null,
  boundary: HTMLElement | null
): boolean {
  let el = target instanceof HTMLElement ? target : null;
  while (el && el !== boundary) {
    if (el.scrollWidth > el.clientWidth + 4) {
      const ox = window.getComputedStyle(el).overflowX;
      if (ox === 'auto' || ox === 'scroll') {
        return true;
      }
    }
    el = el.parentElement;
  }
  return false;
}

interface AdjacentNode {
  chapter: ChapterModule;
  topic: TopicModule;
}

interface FormulaZenStageProps {
  chapter: ChapterModule;
  topic: TopicModule;
  focusFormulaId?: string;
  /** Disables Space / Arrow keyboard shortcuts while any overlay drawer/modal is open */
  modalOpen?: boolean;
  onOpenExamples?: () => void;
  prevNode?: AdjacentNode | null;
  nextNode?: AdjacentNode | null;
  onSelectNode?: (chapterId: string, topicId: string) => void;
}

function formatCitation(badge?: string): string | null {
  if (!badge) return null;
  const normalized = badge.trim().replace(/\bP\./g, 'p.');
  return normalized.startsWith('(') && normalized.endsWith(')')
    ? normalized
    : `(${normalized})`;
}

/**
 * Approved Zen × Tufte Single-Formula Stage:
 * - Collapsed: pure isolated equation centered in vast #FFFFF8 negative space.
 * - Space / click formula: slides left while enlarged Tufte right sidenotes appear
 *   with hairline section dividers (直覺 | 記憶 | 防呆 | 範例題目).
 */
export const FormulaZenStage: React.FC<FormulaZenStageProps> = ({
  chapter,
  topic,
  focusFormulaId,
  modalOpen = false,
  onOpenExamples,
  prevNode,
  nextNode,
  onSelectNode,
}) => {
  const formulas = topic.minimalFormulas;
  const [idx, setIdx] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const touchStartRef = useRef<{
    x: number;
    y: number;
    time: number;
    blocked: boolean;
  } | null>(null);

  // Sync active index when switching topic or jumping directly to a specific formula
  useEffect(() => {
    if (focusFormulaId) {
      const targetIdx = formulas.findIndex((f) => f.id === focusFormulaId);
      setIdx(targetIdx >= 0 ? targetIdx : 0);
    } else {
      setIdx(0);
    }
    setExpanded(false);
  }, [topic.id, focusFormulaId, formulas]);

  const safeIdx = Math.min(idx, Math.max(0, formulas.length - 1));
  const current = formulas[safeIdx];

  // Keyboard controls (paused when modals/drawers are open or typing in an input)
  useEffect(() => {
    if (modalOpen || formulas.length === 0) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'ArrowRight') {
        if (safeIdx < formulas.length - 1) {
          e.preventDefault();
          setIdx(safeIdx + 1);
          setExpanded(false);
        }
      } else if (e.key === 'ArrowLeft') {
        if (safeIdx > 0) {
          e.preventDefault();
          setIdx(safeIdx - 1);
          setExpanded(false);
        }
      } else if (e.code === 'Space') {
        e.preventDefault();
        setExpanded((v) => !v);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen, safeIdx, formulas.length]);

  if (!current) return null;

  const citation = formatCitation(current.badge);
  const isFirst = safeIdx === 0;
  const isLast = safeIdx === formulas.length - 1;

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (modalOpen || e.touches.length !== 1) {
      touchStartRef.current = null;
      return;
    }
    const t = e.touches[0];
    const nearScreenEdge = t.clientX < 24 || t.clientX > window.innerWidth - 24;
    const inScrollable = isInsideHorizontallyScrollable(e.target, stageRef.current);
    touchStartRef.current = {
      x: t.clientX,
      y: t.clientY,
      time: Date.now(),
      blocked: nearScreenEdge || inScrollable,
    };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || start.blocked || e.changedTouches.length === 0) return;

    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    const dt = Date.now() - start.time;

    if (dt > 700 || Math.abs(dx) < 52 || Math.abs(dx) <= Math.abs(dy) * 1.5) {
      return;
    }

    if (dx < 0 && safeIdx < formulas.length - 1) {
      setIdx(safeIdx + 1);
      setExpanded(false);
      if (window.scrollY > 40) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else if (dx > 0 && safeIdx > 0) {
      setIdx(safeIdx - 1);
      setExpanded(false);
      if (window.scrollY > 40) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  return (
    <div
      ref={stageRef}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="zen-stage-shell flex flex-col items-center justify-between px-4 pb-8 pt-6 sm:px-8"
    >
      {/* Quiet Header: Counter + Formula Label + Optional Minimal Index Dots */}
      <div className="w-full max-w-[820px] text-center">
        <div className="font-mono text-[12.5px] text-m3-muted">
          {String(safeIdx + 1).padStart(2, '0')} / {String(formulas.length).padStart(2, '0')} ·{' '}
          {topic.code} {chapter.isConceptOnly ? '核心定義' : ''}
        </div>
        <h1 className="mt-1.5 text-[16px] font-medium text-m3-on-surface-variant">
          {current.label}
          {current.examCue && (
            <span className="ml-2 inline-block align-middle rounded border border-m3-primary/35 bg-m3-primary/10 px-1.5 py-0.5 font-mono text-[11px] font-medium text-m3-primary">
              {current.examCue.tag}
            </span>
          )}
        </h1>
        {formulas.length > 1 && (
          <div className="mt-3 flex items-center justify-center gap-2" aria-label="切換本單元公式">
            {formulas.map((f, i) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setIdx(i);
                  setExpanded(false);
                }}
                title={f.label}
                aria-label={`跳至第 ${i + 1} 條：${f.label}`}
                className="h-1.5 rounded-full transition-all duration-200"
                style={{
                  width: i === safeIdx ? '20px' : '6px',
                  backgroundColor:
                    i === safeIdx ? 'var(--m3-primary)' : 'var(--m3-outline-variant)',
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Center Stage: Isolated Equation -> Asymmetric Zen × Tufte Split on Space */}
      <div
        className={`my-auto w-full py-6 transition-all duration-200 ${
          expanded
            ? 'grid max-w-[1220px] grid-cols-1 items-center gap-10 lg:grid-cols-[1.28fr_0.92fr] lg:gap-16'
            : 'flex max-w-[840px] flex-col items-center'
        }`}
      >
        {/* Left Focal Zone: Equation Always Wins Visual Hierarchy */}
        <div
          role="button"
          tabIndex={0}
          aria-label="點擊或按 Space 切換右側邊註"
          onClick={() => setExpanded((v) => !v)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              setExpanded((v) => !v);
            }
          }}
          className={`w-full cursor-pointer overflow-x-auto py-4 text-center focus:outline-none ${
            expanded ? 'zen-math-open' : 'zen-math'
          }`}
        >
          <MathFormula latex={current.latex} display />
        </div>

        {/* Right Tufte Sidenote Zone (Hairlines between 直覺 / 記憶 / 防呆 / 範例題目) */}
        {expanded && (
          <aside
            aria-label="公式右側邊註"
            className="border-t border-m3-outline-variant pt-6 text-[16px] leading-[1.78] text-m3-on-surface-variant lg:border-l lg:border-t-0 lg:pl-12 lg:pt-1"
          >
            <div className="divide-y divide-m3-outline-variant/80">
              {current.intuition && (
                <div className="pb-4">
                  <div className="mb-1.5 text-[12px] font-medium tracking-[0.06em] text-m3-muted">
                    直覺
                  </div>
                  <p>
                    <MathText text={current.intuition} />
                  </p>
                </div>
              )}

              <div className="py-4 first:pt-0">
                <div className="mb-2 text-[12px] font-medium tracking-[0.06em] text-m3-muted">
                  {chapter.isConceptOnly ? '重點' : '記憶'}
                </div>
                <ZenMemoryContent formula={current} />
              </div>

              {current.examCue && (
                <div className="py-4">
                  <div className="mb-1.5 flex items-center gap-2 text-[12px] font-medium tracking-[0.06em] text-m3-primary">
                    <span>課堂考點</span>
                    <span className="font-mono text-[11px] opacity-80">
                      {current.examCue.tag}
                    </span>
                  </div>
                  <p>
                    <MathText text={current.examCue.note} />
                  </p>
                </div>
              )}

              {current.pitfall && (
                <div className="py-4">
                  <div className="mb-1.5 text-[12px] font-medium tracking-[0.06em] text-m3-muted">
                    防呆
                  </div>
                  <p>
                    <MathText text={current.pitfall} />
                  </p>
                </div>
              )}

              {current.exampleLatex && (
                <div className="pt-4">
                  <div className="mb-1.5 flex items-baseline justify-between gap-2">
                    <span className="text-[12px] font-medium tracking-[0.06em] text-m3-muted">
                      {current.exampleLabel ?? '範例題目'}
                    </span>
                    {onOpenExamples && (
                      <button
                        type="button"
                        onClick={onOpenExamples}
                        className="inline-flex items-center gap-1 text-[12px] font-medium text-m3-primary transition hover:underline"
                      >
                        看步驟詳解
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                  <div className="zen-math-ex overflow-x-auto py-1">
                    <MathFormula latex={current.exampleLatex} display />
                  </div>
                </div>
              )}
            </div>

            {citation && (
              <div className="pt-3 text-right font-mono text-[12px] text-m3-muted">
                {citation}
              </div>
            )}
          </aside>
        )}
      </div>

      {/* Ultra-Quiet Bottom Navigation */}
      <footer className="flex w-full max-w-[720px] items-center justify-between gap-4 text-[13px]">
        {!isFirst ? (
          <button
            type="button"
            onClick={() => {
              setIdx(safeIdx - 1);
              setExpanded(false);
            }}
            className="shrink-0 py-1.5 text-m3-muted transition hover:text-m3-on-surface"
          >
            ← 上一條
          </button>
        ) : prevNode && onSelectNode ? (
          <button
            type="button"
            onClick={() => onSelectNode(prevNode.chapter.id, prevNode.topic.id)}
            className="truncate py-1.5 text-m3-muted transition hover:text-m3-on-surface"
          >
            ← {prevNode.topic.code} {prevNode.topic.title}
          </button>
        ) : (
          <span />
        )}

        <span className="shrink-0 font-mono text-[11px] text-m3-muted/80 sm:hidden">
          {expanded ? '左右滑換條 · 點公式收合' : '左右滑換條 · 點公式展開'}
        </span>

        <span className="hidden shrink-0 font-mono text-[12px] text-m3-muted/80 sm:inline">
          {expanded ? '← / → 切換 · Space 收合邊註' : '← / → 切換 · Space 展開邊註'}
        </span>

        {!isLast ? (
          <button
            type="button"
            onClick={() => {
              setIdx(safeIdx + 1);
              setExpanded(false);
            }}
            className="shrink-0 py-1.5 text-m3-muted transition hover:text-m3-on-surface"
          >
            下一條 →
          </button>
        ) : onOpenExamples ? (
          <button
            type="button"
            onClick={onOpenExamples}
            className="shrink-0 py-1.5 font-medium text-m3-primary transition hover:underline"
          >
            前往題目 →
          </button>
        ) : nextNode && onSelectNode ? (
          <button
            type="button"
            onClick={() => onSelectNode(nextNode.chapter.id, nextNode.topic.id)}
            className="truncate py-1.5 text-m3-muted transition hover:text-m3-on-surface"
          >
            {nextNode.topic.code} {nextNode.topic.title} →
          </button>
        ) : (
          <span />
        )}
      </footer>
    </div>
  );
};
