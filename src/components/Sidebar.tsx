import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Sparkles,
  X,
} from 'lucide-react';
import { ChapterModule } from '../types/curriculum';
import type { AppEdition } from '../content/registry';

export type TopicTab = 'overview' | 'formulas' | 'examples';

export type ActiveView =
  | { kind: 'tree' }
  | { kind: 'quiz' }
  | { kind: 'chapter-formulas'; chapterId: string }
  | {
      kind: 'topic';
      chapterId: string;
      topicId: string;
      tab: TopicTab;
      focusId?: string;
    };

interface SidebarProps {
  edition?: AppEdition;
  chapters: ChapterModule[];
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  open: boolean;
  onClose: () => void;
}

/**
 * Quiet slide-out chapter & unit directory drawer (starts collapsed so 95%+ of the viewport
 * stays pure Tufte #FFFFF8 paper for the active formula or note).
 */
export const Sidebar: React.FC<SidebarProps> = ({
  edition = 'full',
  chapters,
  activeView,
  onNavigate,
  open,
  onClose,
}) => {
  const [collapsedChapters, setCollapsedChapters] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [open, onClose]);

  if (!open) return null;

  const toggleChapter = (chapterId: string) => {
    setCollapsedChapters((prev) => ({
      ...prev,
      [chapterId]: !prev[chapterId],
    }));
  };

  const handleSelect = (view: ActiveView) => {
    onNavigate(view);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex"
      role="dialog"
      aria-modal="true"
      aria-label="章節與單元目錄"
    >
      {/* Subtle Backdrop */}
      <div
        className="fixed inset-0 bg-black/25 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Archival Paper Directory Drawer */}
      <aside className="relative z-10 flex h-full w-[300px] max-w-[86vw] flex-col border-r border-m3-outline-variant bg-m3-surface-low shadow-m3-modal">
        {/* Header */}
        <div className="space-y-3 border-b border-m3-outline-variant/80 px-5 pb-4 pt-5">
          <div className="flex items-center justify-between gap-2">
            <button
              onClick={() => handleSelect({ kind: 'tree' })}
              className="text-left text-sm font-medium tracking-wide text-m3-on-surface transition hover:text-m3-primary"
            >
              {edition === 'final' ? '期中考後・目錄' : '工程數學目錄'}
            </button>
            <button
              onClick={onClose}
              className="rounded-full p-1.5 text-m3-muted transition hover:bg-m3-surface-high hover:text-m3-on-surface"
              aria-label="關閉目錄"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <a
            href={edition === 'final' ? './' : './final.html'}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-m3-outline-variant bg-m3-surface px-3 py-1.5 text-xs font-medium text-m3-on-surface-variant transition hover:border-m3-primary/50 hover:text-m3-on-surface"
          >
            {edition === 'final' ? (
              <>
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>切換回整學期完整版</span>
              </>
            ) : (
              <>
                <span>前往期末考專版（期中後）</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </>
            )}
          </a>
        </div>

        {/* Collapsible Chapter & Topic List (Zero Checkpoints) */}
        <nav
          aria-label="章節與單元"
          className="flex-1 space-y-2 overflow-y-auto px-3 py-4"
        >
          {chapters.map((chapter) => {
            const isCollapsed = Boolean(collapsedChapters[chapter.id]);
            const isChapterSummaryActive =
              activeView.kind === 'chapter-formulas' && activeView.chapterId === chapter.id;

            return (
              <div key={chapter.id}>
                <button
                  onClick={() => toggleChapter(chapter.id)}
                  aria-expanded={!isCollapsed}
                  className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-[13px] font-medium text-m3-on-surface transition hover:bg-m3-surface-high/70"
                >
                  <span className="truncate">
                    Ch.{chapter.number} {chapter.title}
                  </span>
                  {isCollapsed ? (
                    <ChevronDown className="h-3.5 w-3.5 shrink-0 text-m3-muted" />
                  ) : (
                    <ChevronUp className="h-3.5 w-3.5 shrink-0 text-m3-muted" />
                  )}
                </button>

                {!isCollapsed && (
                  <ul className="mt-0.5 space-y-0.5 pl-2">
                    {chapter.topics.map((topic) => {
                      const isActive =
                        activeView.kind === 'topic' && activeView.topicId === topic.id;
                      const defaultTab: TopicTab =
                        topic.diagramKind === 'modeling-cycle' ||
                        topic.pendingNotes ||
                        topic.minimalFormulas.length === 0
                          ? 'overview'
                          : 'formulas';

                      return (
                        <li key={topic.id}>
                          <button
                            onClick={() =>
                              handleSelect({
                                kind: 'topic',
                                chapterId: chapter.id,
                                topicId: topic.id,
                                tab: defaultTab,
                              })
                            }
                            className={`flex w-full items-center gap-2 rounded-md px-3 py-1.5 text-left text-[13px] transition ${
                              isActive
                                ? 'bg-m3-secondary-container font-medium text-m3-on-secondary-container'
                                : 'text-m3-on-surface-variant hover:bg-m3-surface-high/60 hover:text-m3-on-surface'
                            }`}
                          >
                            <span className="font-mono text-[11px] opacity-65">
                              {topic.code}
                            </span>
                            <span className="min-w-0 flex-1 truncate">{topic.title}</span>
                            {topic.pendingNotes && (
                              <span className="shrink-0 rounded border border-dashed border-m3-outline-variant px-1.5 py-0.5 text-[10px] font-medium text-m3-muted">
                                待補
                              </span>
                            )}
                          </button>
                        </li>
                      );
                    })}

                    {!chapter.isConceptOnly && !chapter.pendingNotes && (
                      <li>
                        <button
                          onClick={() =>
                            handleSelect({
                              kind: 'chapter-formulas',
                              chapterId: chapter.id,
                            })
                          }
                          className={`flex w-full items-center gap-2 rounded-md px-3 py-1.5 text-left text-[12px] transition ${
                            isChapterSummaryActive
                              ? 'bg-m3-secondary-container font-medium text-m3-on-secondary-container'
                              : 'text-m3-muted hover:bg-m3-surface-high/60 hover:text-m3-on-surface'
                          }`}
                        >
                          <Sparkles className="h-3 w-3 shrink-0" />
                          <span className="truncate">本章公式總覽</span>
                        </button>
                      </li>
                    )}
                  </ul>
                )}
              </div>
            );
          })}
        </nav>

        {/* Quiet Footer Hint */}
        <div className="border-t border-m3-outline-variant/60 px-5 py-2.5 font-mono text-[11px] text-m3-muted">
          Esc 關閉目錄 · Ctrl+K 搜尋
        </div>
      </aside>
    </div>
  );
};
