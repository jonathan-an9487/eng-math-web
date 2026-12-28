import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { ChapterModule, MinimalFormula, TopicModule } from '../types/curriculum';
import { MathFormula, MathText } from './MathBlock';
import { ZenMemoryContent } from './ZenMemoryVisuals';

interface FormulaCardsProps {
  formulas: MinimalFormula[];
  variant?: 'core' | 'supplement' | 'concept';
  /** Callback to jump directly to this topic's Examples tab */
  onOpenExamples?: () => void;
}

interface ChapterFormulaSpotlightProps {
  chapter: ChapterModule;
  topics: TopicModule[];
  onOpenZen: (topicId: string, focusId?: string) => void;
  onOpenExamples: (topicId: string) => void;
}

function formatFooterBadge(badge: string): string {
  const normalized = badge.trim().replace(/\bP\./g, 'p.');
  return normalized.startsWith('(') && normalized.endsWith(')')
    ? normalized
    : `(${normalized})`;
}

function buildExpandLabel(item: MinimalFormula, isConcept: boolean): string {
  const parts: string[] = [];
  if (item.intuition) parts.push('直覺');
  parts.push(isConcept ? '重點' : '記憶');
  if (item.examCue) parts.push('考點');
  if (item.pitfall) parts.push('防呆');
  if (item.exampleLatex) parts.push('範例');
  return `展開${parts.join(' · ')}`;
}

interface SpotlightFormulaRowProps {
  item: MinimalFormula;
  isFocused: boolean;
  isExpanded: boolean;
  isConcept: boolean;
  isFirst?: boolean;
  onFocus: () => void;
  onToggleExpand: () => void;
  onOpenExamples?: () => void;
}

const SpotlightFormulaRow: React.FC<SpotlightFormulaRowProps> = ({
  item,
  isFocused,
  isExpanded,
  isConcept,
  isFirst = false,
  onFocus,
  onToggleExpand,
  onOpenExamples,
}) => {
  const citation = item.badge ? formatFooterBadge(item.badge) : null;

  return (
    <section
      id={item.id}
      onMouseEnter={onFocus}
      onFocus={onFocus}
      className={`scroll-mt-20 py-10 transition-opacity duration-200 ${
        isFirst ? '' : 'border-t border-m3-outline-variant/70'
      }`}
      style={{ opacity: isFocused ? 1 : 0.22 }}
    >
      {/* Quiet header row */}
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="text-[13.5px] font-medium text-m3-on-surface-variant">
          {item.label}
          {item.examCue && (
            <span className="ml-2 inline-block align-middle rounded border border-m3-primary/35 bg-m3-primary/10 px-1.5 py-0.5 font-mono text-[11px] font-medium text-m3-primary">
              {item.examCue.tag}
            </span>
          )}
        </h3>
        {citation && (
          <span className="shrink-0 font-mono text-[12px] text-m3-muted">
            {citation}
          </span>
        )}
      </div>

      {/* Focal isolated equation */}
      <div
        role="button"
        tabIndex={0}
        aria-expanded={isExpanded}
        aria-label={`${item.label}：點擊切換說明`}
        onClick={onToggleExpand}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggleExpand();
          }
        }}
        className="formula-spotlight-math my-7 cursor-pointer overflow-x-auto py-2 text-center focus:outline-none"
      >
        <MathFormula latex={item.latex} display />
      </div>

      {/* Single centered progressive-disclosure trigger */}
      <div className="text-center">
        <button
          type="button"
          onClick={onToggleExpand}
          aria-expanded={isExpanded}
          className={`text-[13px] underline underline-offset-4 transition ${
            isExpanded
              ? 'text-m3-on-surface decoration-m3-on-surface'
              : 'text-m3-muted decoration-m3-outline-variant hover:text-m3-on-surface'
          }`}
        >
          {isExpanded ? '收合說明' : buildExpandLabel(item, isConcept)}
        </button>
      </div>

      {/* Calm unboxed left-hairline explanation drawer */}
      {isExpanded && (
        <div className="mx-auto mt-7 max-w-[660px] border-l border-m3-outline-variant pl-6 text-[15px] leading-[1.75] text-m3-on-surface-variant">
          <div className="divide-y divide-m3-outline-variant/70">
            {item.intuition && (
              <div className="pb-3.5">
                <div className="mb-1 text-[11.5px] font-medium tracking-[0.06em] text-m3-muted">
                  直覺
                </div>
                <p>
                  <MathText text={item.intuition} />
                </p>
              </div>
            )}

            <div className={item.intuition ? 'py-3.5' : 'pb-3.5'}>
              <div className="mb-1.5 text-[11.5px] font-medium tracking-[0.06em] text-m3-muted">
                {isConcept ? '重點' : '記憶'}
              </div>
              <ZenMemoryContent formula={item} />
            </div>

            {item.examCue && (
              <div className="py-3.5">
                <div className="mb-1 flex items-center gap-2 text-[11.5px] font-medium tracking-[0.06em] text-m3-primary">
                  <span>課堂考點</span>
                  <span className="font-mono text-[11px] opacity-80">
                    {item.examCue.tag}
                  </span>
                </div>
                <p>
                  <MathText text={item.examCue.note} />
                </p>
              </div>
            )}

            {item.pitfall && (
              <div className="py-3.5">
                <div className="mb-1 text-[11.5px] font-medium tracking-[0.06em] text-m3-muted">
                  防呆
                </div>
                <p>
                  <MathText text={item.pitfall} />
                </p>
              </div>
            )}

            {item.exampleLatex && (
              <div className="pt-3.5">
                <div className="mb-1 flex items-baseline justify-between gap-2">
                  <span className="text-[11.5px] font-medium tracking-[0.06em] text-m3-muted">
                    {item.exampleLabel ?? '範例題目'}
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
                <div className="zen-math-pair overflow-x-auto py-1">
                  <MathFormula latex={item.exampleLatex} display />
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

/**
 * Spotlight Mode for Chapter Key Formulas Overview (`章公式`).
 * Hovering any equation dims sibling equations & non-active topic sections.
 */
export const ChapterFormulaSpotlight: React.FC<ChapterFormulaSpotlightProps> = ({
  chapter,
  topics,
  onOpenZen,
  onOpenExamples,
}) => {
  const [focusedKey, setFocusedKey] = useState<{
    topicId: string;
    formulaId: string;
  } | null>(null);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [onlyExamCues, setOnlyExamCues] = useState(false);

  React.useEffect(() => {
    setFocusedKey(null);
    setExpandedIds({});
    setOnlyExamCues(false);
  }, [chapter.id]);

  const examCueCount = React.useMemo(
    () =>
      topics.reduce(
        (sum, t) => sum + t.minimalFormulas.filter((f) => Boolean(f.examCue)).length,
        0
      ),
    [topics]
  );

  const visibleTopics = React.useMemo(() => {
    if (!onlyExamCues) return topics;
    return topics
      .map((t) => ({
        ...t,
        minimalFormulas: t.minimalFormulas.filter((f) => Boolean(f.examCue)),
      }))
      .filter((t) => t.minimalFormulas.length > 0);
  }, [topics, onlyExamCues]);

  const allFormulaIds = React.useMemo(
    () => visibleTopics.flatMap((t) => t.minimalFormulas.map((f) => f.id)),
    [visibleTopics]
  );

  const allExpanded =
    allFormulaIds.length > 0 && allFormulaIds.every((id) => Boolean(expandedIds[id]));

  const toggleAll = () => {
    if (allExpanded) {
      setExpandedIds({});
    } else {
      const next: Record<string, boolean> = {};
      for (const id of allFormulaIds) next[id] = true;
      setExpandedIds(next);
    }
  };

  const toggleOne = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="mt-6">
      {/* Quiet utility line */}
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <p className="text-[13px] text-m3-muted">
          滑鼠移至任意公式即啟動聚光燈；說明預設收合，點一下公式或下方連結展開。
        </p>
        <div className="flex shrink-0 items-baseline gap-4">
          {examCueCount > 0 && (
            <button
              type="button"
              onClick={() => setOnlyExamCues((v) => !v)}
              className={`shrink-0 text-xs transition ${
                onlyExamCues
                  ? 'font-medium text-m3-primary underline underline-offset-4'
                  : 'text-m3-muted hover:text-m3-on-surface'
              }`}
            >
              {onlyExamCues ? '顯示全部' : `只看 #背／考點 (${examCueCount})`}
            </button>
          )}
          {allFormulaIds.length > 0 && (
            <button
              type="button"
              onClick={toggleAll}
              className="shrink-0 text-xs text-m3-muted transition hover:text-m3-on-surface"
            >
              {allExpanded ? '全部收合' : '全部展開'}
            </button>
          )}
        </div>
      </div>

      {/* Unified hover spotlight container across all chapter topics */}
      <div onMouseLeave={() => setFocusedKey(null)} className="mt-6 space-y-10">
        {visibleTopics.map((topic) => {
          const isTopicDimmed =
            focusedKey !== null && focusedKey.topicId !== topic.id;

          return (
            <section
              key={topic.id}
              id={`ch-sec-${topic.id}`}
              className="scroll-mt-20"
            >
              <div
                className="flex items-baseline justify-between gap-4 border-b border-m3-outline-variant pb-2 transition-opacity duration-200"
                style={{ opacity: isTopicDimmed ? 0.28 : 1 }}
              >
                <h2 className="font-mono text-sm font-medium text-m3-primary">
                  {topic.code} {topic.title}
                </h2>
                <button
                  type="button"
                  onClick={() => onOpenZen(topic.id)}
                  className="inline-flex shrink-0 items-center gap-1 text-xs text-m3-muted transition hover:text-m3-primary"
                >
                  進入禪模式
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div>
                {topic.minimalFormulas.map((item, idx) => (
                  <SpotlightFormulaRow
                    key={item.id}
                    item={item}
                    isFirst={idx === 0}
                    isConcept={Boolean(chapter.isConceptOnly)}
                    isFocused={
                      focusedKey === null || focusedKey.formulaId === item.id
                    }
                    isExpanded={Boolean(expandedIds[item.id])}
                    onFocus={() =>
                      setFocusedKey({ topicId: topic.id, formulaId: item.id })
                    }
                    onToggleExpand={() => toggleOne(item.id)}
                    onOpenExamples={() => onOpenExamples(topic.id)}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};

/**
 * Self-contained Spotlight formula list (used for optional supplement formulas).
 */
export const FormulaCards: React.FC<FormulaCardsProps> = ({
  formulas,
  variant = 'core',
  onOpenExamples,
}) => {
  const isConcept = variant === 'concept';
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  return (
    <div onMouseLeave={() => setFocusedId(null)}>
      {formulas.map((item, idx) => (
        <SpotlightFormulaRow
          key={item.id}
          item={item}
          isFirst={idx === 0}
          isConcept={isConcept}
          isFocused={focusedId === null || focusedId === item.id}
          isExpanded={Boolean(expandedIds[item.id])}
          onFocus={() => setFocusedId(item.id)}
          onToggleExpand={() =>
            setExpandedIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
          }
          onOpenExamples={onOpenExamples}
        />
      ))}
    </div>
  );
};
