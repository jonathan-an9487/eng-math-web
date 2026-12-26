import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookMarked, Search, X } from 'lucide-react';
import { ChapterModule } from '../types/curriculum';
import { MathFormula, MathText } from './MathBlock';

interface CheatSheetDrawerProps {
  open: boolean;
  onClose: () => void;
  chapters: ChapterModule[];
  initialChapterId?: string;
}

/**
 * Material Design 3 slide-over Formula Cheat-Sheet Drawer.
 * Automatically adapts to Light/Dark mode and Full (Lavender) / Final (Indigo) editions.
 * Displays 1-equation-per-line `topic.minimalFormulas` scoped to the active edition.
 */
export const CheatSheetDrawer: React.FC<CheatSheetDrawerProps> = ({
  open,
  onClose,
  chapters,
  initialChapterId,
}) => {
  const [selectedChapterId, setSelectedChapterId] = useState<string>(
    initialChapterId ?? 'all'
  );
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const formulaChapters = useMemo(
    () => chapters.filter((ch) => !ch.isConceptOnly && !ch.pendingNotes),
    [chapters]
  );

  // Reset chapter filter if current selection is no longer valid for this edition
  useEffect(() => {
    if (
      selectedChapterId !== 'all' &&
      !formulaChapters.some((ch) => ch.id === selectedChapterId)
    ) {
      setSelectedChapterId('all');
    }
  }, [formulaChapters, selectedChapterId]);

  // Close cleanly on Escape and focus search input when opened
  useEffect(() => {
    if (!open) return;

    const frame = requestAnimationFrame(() => inputRef.current?.focus());

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [open, onClose]);

  const filteredChapters = useMemo(() => {
    const q = query.trim().toLowerCase();
    const tokens = q ? q.split(/\s+/).filter(Boolean) : [];

    return formulaChapters
      .filter((ch) => selectedChapterId === 'all' || ch.id === selectedChapterId)
      .map((ch) => ({
        ...ch,
        topics: ch.topics
          .filter((topic) => !topic.pendingNotes && topic.minimalFormulas.length > 0)
          .map((topic) => ({
            ...topic,
            minimalFormulas: topic.minimalFormulas.filter((f) => {
              if (tokens.length === 0) return true;
              const blob =
                `${ch.number} ${ch.title} ${topic.code} ${topic.title} ${f.label} ${f.cue} ${f.latex} ${f.badge ?? ''}`.toLowerCase();
              return tokens.every((tok) => blob.includes(tok));
            }),
          }))
          .filter((topic) => topic.minimalFormulas.length > 0),
      }))
      .filter((ch) => ch.topics.length > 0);
  }, [formulaChapters, selectedChapterId, query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="公式速查抽屜"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/35 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Opaque M3 Drawer Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-m3-outline-variant bg-m3-surface shadow-m3-modal">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-m3-outline-variant/70 bg-m3-surface-low px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-m3-primary-container text-m3-on-primary-container">
              <BookMarked className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-medium text-m3-on-surface">
                公式速查表
              </h2>
              <p className="text-xs text-m3-muted">
                不離開題目即時查閱・按 Esc 關閉
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-m3-muted transition hover:bg-m3-surface-high hover:text-m3-on-surface"
            aria-label="關閉公式速查表"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Search & Chapter Filters */}
        <div className="space-y-3 border-b border-m3-outline-variant/70 bg-m3-surface px-5 py-3.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-2.5 h-4 w-4 text-m3-muted" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜尋公式關鍵字（如 平移、Laplace、正交、Bernoulli…）"
              className="w-full rounded-full border border-m3-outline-variant bg-m3-surface-low py-2 pl-10 pr-9 text-sm text-m3-on-surface placeholder:text-m3-muted focus:border-m3-primary focus:outline-none"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1.5 rounded-full p-1 text-m3-muted transition hover:bg-m3-surface-high hover:text-m3-on-surface"
                aria-label="清除搜尋"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setSelectedChapterId('all')}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                selectedChapterId === 'all'
                  ? 'bg-m3-secondary-container text-m3-on-secondary-container'
                  : 'text-m3-on-surface-variant hover:bg-m3-surface-container hover:text-m3-on-surface'
              }`}
            >
              全部章節
            </button>
            {formulaChapters.map((ch) => (
              <button
                key={ch.id}
                onClick={() => setSelectedChapterId(ch.id)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  selectedChapterId === ch.id
                    ? 'bg-m3-secondary-container text-m3-on-secondary-container'
                    : 'text-m3-on-surface-variant hover:bg-m3-surface-container hover:text-m3-on-surface'
                }`}
              >
                Ch.{ch.number} {ch.title}
              </button>
            ))}
          </div>
        </div>

        {/* Formula Stream */}
        <div className="flex-1 space-y-8 overflow-y-auto px-5 py-5">
          {filteredChapters.length === 0 ? (
            <div className="rounded-[20px] bg-m3-surface-low p-8 text-center text-sm text-m3-muted">
              找不到符合「{query}」的公式條目。
            </div>
          ) : (
            filteredChapters.map((ch) => (
              <section key={ch.id} className="space-y-5">
                <div className="flex items-baseline gap-2 border-b border-m3-outline-variant pb-2">
                  <span className="font-mono text-xs font-semibold text-m3-primary">
                    CH.{ch.number}
                  </span>
                  <h3 className="text-base font-medium text-m3-on-surface">
                    {ch.title}
                  </h3>
                </div>

                <div className="space-y-6">
                  {ch.topics.map((topic) => (
                    <div key={topic.id} className="space-y-3">
                      <h4 className="font-mono text-xs font-medium text-m3-primary">
                        {topic.code} {topic.title}
                      </h4>

                      <div className="space-y-4">
                        {topic.minimalFormulas.map((f) => (
                          <div
                            key={f.id}
                            className="space-y-2 border-b border-m3-outline-variant/50 pb-4 last:border-b-0 last:pb-0"
                          >
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="text-sm font-medium text-m3-on-surface">
                                {f.label}
                              </span>
                              {f.badge && (
                                <span className="shrink-0 font-mono text-[10px] text-m3-muted">
                                  ({f.badge.replace(/\bP\./g, 'p.')})
                                </span>
                              )}
                            </div>

                            <div className="overflow-x-auto rounded-2xl bg-m3-surface-low px-4 py-3 text-center">
                              <MathFormula latex={f.latex} display />
                            </div>

                            {f.cue && (
                              <p className="text-xs leading-6 text-m3-on-surface-variant">
                                <span className="mr-1.5 font-medium text-m3-primary">
                                  記憶
                                </span>
                                <MathText text={f.cue} />
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))
          )}
        </div>
      </aside>
    </div>
  );
};
