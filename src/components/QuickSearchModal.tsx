import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Calculator, FileText, Search, X } from 'lucide-react';
import { ChapterModule } from '../types/curriculum';
import { MathFormula } from './MathBlock';
import { ActiveView } from './Sidebar';

interface QuickSearchModalProps {
  open: boolean;
  onClose: () => void;
  chapters: ChapterModule[];
  onNavigate: (view: ActiveView) => void;
}

interface SearchHit {
  id: string;
  kind: 'topic' | 'formula' | 'example';
  title: string;
  subtitle: string;
  latex?: string;
  badge?: string;
  searchBlob: string;
  target: ActiveView;
}

function getPreviewLatex(raw: string): string {
  if (/\\begin\{(array|bmatrix|vmatrix|pmatrix|cases|matrix)\}/.test(raw)) {
    return raw;
  }
  const cleaned = raw
    .replace(/\\begin\{(gathered|aligned)\}/g, '')
    .replace(/\\end\{(gathered|aligned)\}/g, '')
    .trim();
  const firstLine = cleaned.split(/\\\\(?:\[[^\]]*\])?/)[0]?.replace(/&/g, ' ').trim();
  if (!firstLine || firstLine.includes('\\begin{') || firstLine.includes('\\end{')) {
    return raw;
  }
  const openBraces = (firstLine.match(/\{/g) ?? []).length;
  const closeBraces = (firstLine.match(/\}/g) ?? []).length;
  if (openBraces !== closeBraces || (firstLine.includes('\\left') && !firstLine.includes('\\right'))) {
    return raw;
  }
  return firstLine;
}

export const QuickSearchModal: React.FC<QuickSearchModalProps> = ({
  open,
  onClose,
  chapters,
  onNavigate,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const index = useMemo<SearchHit[]>(() => {
    const items: SearchHit[] = [];

    for (const ch of chapters) {
      for (const topic of ch.topics) {
        items.push({
          id: `topic-${topic.id}`,
          kind: 'topic',
          title: `${topic.code} ${topic.title}`,
          subtitle: `Ch.${ch.number} ${ch.title}・單元簡述${topic.pendingNotes ? '（待補筆記）' : ''}`,
          searchBlob:
            `${ch.number} ${ch.title} ${topic.code} ${topic.title} ${topic.englishTitle} ${topic.summary}`.toLowerCase(),
          target: {
            kind: 'topic',
            chapterId: ch.id,
            topicId: topic.id,
            tab: 'overview',
          },
        });

        for (const f of topic.minimalFormulas) {
          items.push({
            id: `formula-${f.id}`,
            kind: 'formula',
            title: f.label,
            subtitle: `${topic.code} ${topic.title}・${ch.isConceptOnly ? '核心定義' : '公式'}`,
            latex: f.latex,
            badge: f.badge,
            searchBlob:
              `${ch.number} ${ch.title} ${topic.code} ${topic.title} ${f.label} ${f.intuition ?? ''} ${f.cue} ${f.pitfall ?? ''} ${f.latex} ${f.badge ?? ''}`.toLowerCase(),
            target: {
              kind: 'topic',
              chapterId: ch.id,
              topicId: topic.id,
              tab: 'formulas',
              focusId: f.id,
            },
          });
        }

        for (const u of topic.derivations) {
          items.push({
            id: `example-${u.id}`,
            kind: 'example',
            title: u.title.replace(
              /^(課堂經典母題\s*\d*|課堂母題\s*\d*|課堂原題\s*\d*|課堂例題|課堂習題|課堂範例實戰|課堂範例判別|課堂練習|課堂推導|課堂證明|課堂解析|課堂脈絡|課堂對照|課堂統整|課堂觀念|課堂整理|課堂定型 SOP|課堂重點|課堂邏輯)\s*(?:（[^）]*）)?\s*[:：]\s*/,
              ''
            ),
            subtitle: `${topic.code} ${topic.title}・${u.kind === 'derivation' ? '公式推導' : '經典題目'}`,
            searchBlob:
              `${ch.number} ${ch.title} ${topic.code} ${topic.title} ${u.title} ${u.subtitle} ${u.promptLatex ?? ''}`.toLowerCase(),
            target: {
              kind: 'topic',
              chapterId: ch.id,
              topicId: topic.id,
              tab: 'examples',
              focusId: u.id,
            },
          });
        }
      }
    }

    return items;
  }, [chapters]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      // Show a clean curated overview: topics + key formulas
      return index.filter((item) => item.kind === 'formula').slice(0, 12);
    }
    const tokens = q.split(/\s+/).filter(Boolean);
    return index
      .filter((item) => tokens.every((tok) => item.searchBlob.includes(tok)))
      .slice(0, 24);
  }, [index, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIdx(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIdx((i) => Math.min(Math.max(0, results.length - 1), i + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIdx((i) => Math.max(0, i - 1));
      } else if (e.key === 'Enter' && results[selectedIdx]) {
        e.preventDefault();
        onNavigate(results[selectedIdx].target);
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose, onNavigate, results, selectedIdx]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/35 px-4 pt-[10vh] backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="快速搜尋公式與單元"
    >
      <div
        className="flex max-h-[75vh] w-full max-w-2xl flex-col overflow-hidden rounded-[28px] border border-m3-outline-variant bg-m3-surface shadow-m3-modal"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Row */}
        <div className="flex items-center gap-3 border-b border-m3-outline-variant/70 px-5 py-4">
          <Search className="h-5 w-5 shrink-0 text-m3-primary" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜尋公式、單元名稱、定理關鍵字（如 Laplace、Bernoulli、正交、Wronskian）…"
            className="w-full bg-transparent text-sm text-m3-on-surface placeholder-m3-muted focus:outline-none sm:text-[15px]"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="rounded-full p-1 text-m3-muted transition hover:bg-m3-surface-high hover:text-m3-on-surface"
              aria-label="清除搜尋字"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <kbd className="hidden rounded-lg border border-m3-outline-variant bg-m3-surface-low px-2 py-0.5 font-mono text-[11px] text-m3-muted sm:inline-block">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto px-3 py-3">
          {!query.trim() && (
            <div className="px-3 pb-2 text-[11px] font-medium tracking-wide text-m3-muted">
              常用公式快速跳轉（輸入關鍵字可搜全部 {index.length} 筆條目）
            </div>
          )}

          {results.length === 0 ? (
            <div className="py-12 text-center text-sm text-m3-muted">
              找不到符合「{query}」的單元、公式或例題。
            </div>
          ) : (
            <ul className="space-y-1">
              {results.map((hit, idx) => {
                const isSelected = idx === selectedIdx;
                const Icon =
                  hit.kind === 'topic'
                    ? BookOpen
                    : hit.kind === 'formula'
                      ? Calculator
                      : FileText;

                return (
                  <li key={hit.id}>
                    <button
                      onMouseEnter={() => setSelectedIdx(idx)}
                      onClick={() => {
                        onNavigate(hit.target);
                        onClose();
                      }}
                      className={`flex w-full items-start justify-between gap-3 rounded-2xl px-3.5 py-3 text-left transition ${
                        isSelected
                          ? 'bg-m3-secondary-container/75 text-m3-on-secondary-container'
                          : 'text-m3-on-surface hover:bg-m3-surface-low'
                      }`}
                    >
                      <div className="flex min-w-0 flex-1 items-start gap-3">
                        <span
                          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                            isSelected
                              ? 'bg-m3-primary text-m3-on-primary'
                              : 'bg-m3-surface-container text-m3-on-surface-variant'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-sm font-medium">
                              {hit.title}
                            </span>
                            {hit.badge && (
                              <span className="shrink-0 font-mono text-[10px] text-m3-muted">
                                ({hit.badge.replace(/\bP\./g, 'p.')})
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 text-xs text-m3-muted">
                            {hit.subtitle}
                          </div>
                          {hit.latex && (
                            <div className="mt-1.5 overflow-x-auto rounded-xl bg-m3-surface-low/90 px-3 py-1.5 text-xs">
                              <MathFormula latex={getPreviewLatex(hit.latex)} />
                            </div>
                          )}
                        </div>
                      </div>
                      <ArrowRight
                        className={`mt-1.5 h-4 w-4 shrink-0 transition ${
                          isSelected ? 'text-m3-primary opacity-100' : 'opacity-0'
                        }`}
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Minimal Footer Shortcut Hint */}
        <div className="flex items-center justify-between border-t border-m3-outline-variant/60 bg-m3-surface-low px-5 py-2.5 text-[11px] text-m3-muted">
          <div className="flex items-center gap-3 font-mono">
            <span>↑↓ 選擇</span>
            <span>Enter 跳轉</span>
            <span>Esc 關閉</span>
          </div>
          <span className="font-mono">Ctrl + K</span>
        </div>
      </div>
    </div>
  );
};
