import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Moon,
  PanelLeft,
  Search,
  Sun,
} from 'lucide-react';
import {
  AppEdition,
  findNodeRelations,
  findTopic,
  getAllNodes,
  getChaptersByEdition,
} from './content/registry';
import { CheatSheetDrawer } from './components/CheatSheetDrawer';
import {
  cleanDerivationTitle,
  DerivationStaticView,
} from './components/DerivationStaticView';
import { cleanExampleTitle, DerivationStepper } from './components/DerivationStepper';
import { ChapterFormulaSpotlight, FormulaCards } from './components/FormulaCards';
import { FormulaVisual } from './components/FormulaVisual';
import { FormulaZenStage } from './components/FormulaZenStage';
import { KnowledgeTree } from './components/KnowledgeTree';
import { MathText } from './components/MathBlock';
import { ModelingCycleDiagram } from './components/ModelingCycleDiagram';
import { OnThisPageToc, TocItem } from './components/OnThisPageToc';
import { QuickSearchModal } from './components/QuickSearchModal';
import { RandomQuizView } from './components/RandomQuizView';
import { ActiveView, Sidebar, TopicTab } from './components/Sidebar';

interface AppProps {
  edition?: AppEdition;
}

export function App({ edition = 'full' }: AppProps) {
  const chapters = useMemo(() => getChaptersByEdition(edition), [edition]);
  const [activeView, setActiveView] = useState<ActiveView>({ kind: 'tree' });
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [cheatSheetOpen, setCheatSheetOpen] = useState(false);
  const [supplementOpen, setSupplementOpen] = useState(false);
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('eng-math-theme') === 'dark';
    } catch {
      return false;
    }
  });

  const allNodes = useMemo(() => getAllNodes(chapters), [chapters]);

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem('eng-math-theme', isDark ? 'dark' : 'light');
    } catch {
      // ignore storage quota / private browsing errors
    }
  }, [isDark]);

  // Global Ctrl+K / Cmd+K Quick Search shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Smooth scroll to focusId when jumping from Search / Examples
  useEffect(() => {
    if (activeView.kind === 'topic' && activeView.focusId && activeView.tab !== 'formulas') {
      const targetId = activeView.focusId;
      const frame = requestAnimationFrame(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
      return () => cancelAnimationFrame(frame);
    }
  }, [activeView]);

  const navigateTo = (view: ActiveView) => {
    setActiveView(view);
    setSupplementOpen(false);
    if (!(view.kind === 'topic' && view.focusId)) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const formulaChapters = useMemo(
    () => chapters.filter((ch) => !ch.isConceptOnly && !ch.pendingNotes),
    [chapters]
  );

  const openDefaultNote = () => {
    if (activeView.kind === 'topic') {
      setDirectoryOpen(true);
      return;
    }
    const ch = formulaChapters[0] ?? chapters[0];
    const topic = ch?.topics.find((t) => !t.pendingNotes && t.minimalFormulas.length > 0) ?? ch?.topics[0];
    if (ch && topic) {
      navigateTo({
        kind: 'topic',
        chapterId: ch.id,
        topicId: topic.id,
        tab: topic.minimalFormulas.length > 0 && !topic.pendingNotes ? 'formulas' : 'overview',
      });
    }
  };

  const openChapterFormulas = () => {
    const candidateId =
      activeView.kind === 'topic' || activeView.kind === 'chapter-formulas'
        ? activeView.chapterId
        : undefined;
    const matched = formulaChapters.find((c) => c.id === candidateId) ?? formulaChapters[0];
    if (matched) {
      navigateTo({ kind: 'chapter-formulas', chapterId: matched.id });
    }
  };

  const getDefaultTopicTab = (chapterId: string, topicId: string): TopicTab => {
    const { topic } = findTopic(chapterId, topicId, chapters);
    if (!topic) return 'overview';
    return topic.diagramKind === 'modeling-cycle' ||
      topic.pendingNotes ||
      topic.minimalFormulas.length === 0
      ? 'overview'
      : 'formulas';
  };

  const topNavItems = [
    {
      id: 'tree',
      label: '脈絡圖',
      active: activeView.kind === 'tree',
      onClick: () => navigateTo({ kind: 'tree' }),
    },
    {
      id: 'topic',
      label: '筆記',
      active: activeView.kind === 'topic',
      onClick: openDefaultNote,
    },
    {
      id: 'chapter-formulas',
      label: '章公式',
      active: activeView.kind === 'chapter-formulas',
      onClick: openChapterFormulas,
    },
    {
      id: 'quiz',
      label: '隨機出題',
      active: activeView.kind === 'quiz',
      onClick: () => navigateTo({ kind: 'quiz' }),
    },
  ];

  const anyOverlayOpen = directoryOpen || searchOpen || cheatSheetOpen;

  return (
    <div className="flex min-h-screen flex-col bg-m3-surface text-m3-on-surface">
      {/* Unified Razor-Thin Monochrome Top Navigation Bar (Desktop & Mobile) */}
      <header className="sticky top-0 z-30 flex h-12 items-center justify-between gap-3 border-b border-m3-outline-variant bg-m3-surface/94 px-4 backdrop-blur-md sm:px-6">
        {/* Left: Collapsible Directory Trigger + Quiet Edition Label */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={() => setDirectoryOpen(true)}
            className="inline-flex items-center gap-1.5 text-[13px] text-m3-on-surface-variant transition hover:text-m3-on-surface"
            aria-label="開啟章節目錄"
          >
            <PanelLeft className="h-4 w-4" />
            <span>目錄</span>
          </button>

          <span className="hidden h-3.5 w-px bg-m3-outline-variant sm:inline-block" />

          <button
            type="button"
            onClick={() => navigateTo({ kind: 'tree' })}
            className="hidden text-[13px] font-medium text-m3-on-surface transition hover:text-m3-primary sm:inline"
          >
            {edition === 'final' ? '期中考後筆記' : '工數筆記'}
          </button>
        </div>

        {/* Center: Minimalist Underline View Switcher */}
        <nav
          aria-label="主導覽"
          className="flex min-w-0 items-center gap-1 overflow-x-auto sm:gap-5"
        >
          {topNavItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              aria-current={item.active ? 'page' : undefined}
              className={`relative shrink-0 whitespace-nowrap px-2 py-3 text-[13px] transition sm:px-1 ${
                item.active
                  ? 'font-semibold text-m3-primary'
                  : 'text-m3-muted hover:text-m3-on-surface'
              }`}
            >
              {item.label}
              {item.active && (
                <span className="absolute bottom-0 left-1 right-1 h-[1.5px] bg-m3-primary" />
              )}
            </button>
          ))}
        </nav>

        {/* Right: Quiet Search, Theme Toggle, and Edition Switch */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="rounded-full p-1.5 text-m3-muted transition hover:bg-m3-surface-container hover:text-m3-on-surface"
            title="快速搜尋 (Ctrl+K)"
            aria-label="快速搜尋"
          >
            <Search className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setIsDark((d) => !d)}
            className="rounded-full p-1.5 text-m3-muted transition hover:bg-m3-surface-container hover:text-m3-on-surface"
            title={isDark ? '切換為紙白淺色模式' : '切換為深色模式'}
            aria-label={isDark ? '切換為淺色模式' : '切換為深色模式'}
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <a
            href={edition === 'final' ? './' : './final.html'}
            className="hidden items-center gap-0.5 whitespace-nowrap text-[12.5px] text-m3-muted transition hover:text-m3-primary md:inline-flex"
          >
            {edition === 'final' ? (
              <>
                <ArrowLeft className="h-3 w-3" />
                <span>整學期版</span>
              </>
            ) : (
              <>
                <span>期末考版</span>
                <ArrowUpRight className="h-3 w-3" />
              </>
            )}
          </a>
        </div>
      </header>

      {/* Main Reading Canvas */}
      <main
        className={
          activeView.kind === 'topic' && activeView.tab === 'formulas'
            ? 'w-full flex-1'
            : 'mx-auto w-full max-w-[1260px] flex-1 px-5 py-8 sm:px-10 lg:px-12 lg:py-10'
        }
      >
        {/* 1. Interactive Knowledge Tree (Default Home) */}
        {activeView.kind === 'tree' && (
          <KnowledgeTree
            edition={edition}
            chapters={chapters}
            onSelectTopic={(chapterId, topicId) =>
              navigateTo({
                kind: 'topic',
                chapterId,
                topicId,
                tab: getDefaultTopicTab(chapterId, topicId),
              })
            }
            onOpenChapterFormulas={(chapterId) =>
              navigateTo({ kind: 'chapter-formulas', chapterId })
            }
          />
        )}

        {/* 2. Procedural & Class-Note Random Quiz Generator */}
        {activeView.kind === 'quiz' && (
          <RandomQuizView
            edition={edition}
            chapters={chapters}
            onOpenCheatSheet={() => setCheatSheetOpen(true)}
          />
        )}

        {/* 3. Chapter Key Formulas Summary (Tufte Sidenote Layout) */}
        {activeView.kind === 'chapter-formulas' &&
          (() => {
            const chapter =
              formulaChapters.find((c) => c.id === activeView.chapterId) ??
              formulaChapters[0];
            if (!chapter) return null;

            const readyTopics = chapter.topics.filter((t) => !t.pendingNotes);

            return (
              <div className="mx-auto max-w-[780px]">
                {/* Quiet Chapter Underline Switcher */}
                <div className="mb-8 flex flex-wrap items-center gap-5 border-b border-m3-outline-variant/80">
                  {formulaChapters.map((ch) => {
                    const isActive = ch.id === chapter.id;
                    return (
                      <button
                        key={ch.id}
                        onClick={() =>
                          navigateTo({ kind: 'chapter-formulas', chapterId: ch.id })
                        }
                        className={`relative pb-2.5 text-[13px] transition ${
                          isActive
                            ? 'font-semibold text-m3-primary'
                            : 'text-m3-muted hover:text-m3-on-surface'
                        }`}
                      >
                        Ch.{ch.number} {ch.title}
                        {isActive && (
                          <span className="absolute bottom-[-1px] left-0 right-0 h-[1.5px] bg-m3-primary" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <header className="border-b border-m3-outline-variant/70 pb-6">
                  <div className="font-mono text-xs text-m3-muted">
                    Ch.{chapter.number} ・ 本章重點公式總覽
                  </div>
                  <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight text-m3-on-surface sm:text-[2.4rem] sm:leading-tight">
                    {chapter.title}
                  </h1>
                  <p className="mt-2 text-[15px] leading-relaxed text-m3-on-surface-variant">
                    {chapter.tagline}
                  </p>
                </header>

                <ChapterFormulaSpotlight
                  chapter={chapter}
                  topics={readyTopics}
                  onOpenZen={(topicId, focusId) =>
                    navigateTo({
                      kind: 'topic',
                      chapterId: chapter.id,
                      topicId,
                      tab: 'formulas',
                      focusId,
                    })
                  }
                  onOpenExamples={(topicId) =>
                    navigateTo({
                      kind: 'topic',
                      chapterId: chapter.id,
                      topicId,
                      tab: 'examples',
                    })
                  }
                />
              </div>
            );
          })()}

        {/* 4. Topic Note View: Zen Formula Stage (default) + Quiet Sub-Tabs */}
        {activeView.kind === 'topic' &&
          (() => {
            const { chapter, topic } = findTopic(
              activeView.chapterId,
              activeView.topicId,
              chapters
            );
            if (!chapter || !topic) return null;

            const { parents, children } = findNodeRelations(topic.id, chapters);
            const flatIdx = allNodes.findIndex((n) => n.topic.id === topic.id);
            const prevNode = flatIdx > 0 ? allNodes[flatIdx - 1] : null;
            const nextNode =
              flatIdx >= 0 && flatIdx < allNodes.length - 1
                ? allNodes[flatIdx + 1]
                : null;

            const pureDerivations = topic.derivations.filter(
              (u) => u.kind === 'derivation'
            );
            const workedExamples = topic.derivations.filter(
              (u) => u.kind !== 'derivation'
            );
            const formulasWithVisuals = topic.minimalFormulas.filter(
              (f) => Boolean(f.visualKind)
            );

            const tabs: { id: TopicTab; label: string }[] = [
              { id: 'formulas', label: chapter.isConceptOnly ? '核心定義' : '公式' },
              { id: 'overview', label: '單元簡述' },
              { id: 'examples', label: '題目' },
            ];

            const switchTab = (tab: TopicTab, focusId?: string) => {
              navigateTo({
                kind: 'topic',
                chapterId: chapter.id,
                topicId: topic.id,
                tab,
                focusId,
              });
            };

            const isZenFormulaView =
              activeView.tab === 'formulas' &&
              !topic.pendingNotes &&
              topic.minimalFormulas.length > 0;

            // Quiet centered hairline sub-tab bar (replaces heavy 3-segment pill bar)
            const subTabBar = (
              <div className="flex h-10 items-center justify-center gap-7 border-b border-m3-outline-variant/60 bg-m3-surface px-4">
                {tabs.map((tab) => {
                  const isActive = activeView.tab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => switchTab(tab.id)}
                      className={`relative h-full text-[12.5px] transition ${
                        isActive
                          ? 'font-medium text-m3-on-surface'
                          : 'text-m3-muted hover:text-m3-on-surface'
                      }`}
                    >
                      {tab.label}
                      {isActive && (
                        <span className="absolute bottom-[-1px] left-0 right-0 h-[1.5px] bg-m3-primary" />
                      )}
                    </button>
                  );
                })}
              </div>
            );

            // ZEN × TUFTE SINGLE-FORMULA STAGE (Default Reading Experience)
            if (isZenFormulaView) {
              return (
                <div>
                  {subTabBar}
                  <FormulaZenStage
                    chapter={chapter}
                    topic={topic}
                    focusFormulaId={activeView.focusId}
                    modalOpen={anyOverlayOpen}
                    onOpenExamples={
                      topic.derivations.length > 0 ? () => switchTab('examples') : undefined
                    }
                    prevNode={prevNode}
                    nextNode={nextNode}
                    onSelectNode={(cId, tId) =>
                      navigateTo({
                        kind: 'topic',
                        chapterId: cId,
                        topicId: tId,
                        tab: getDefaultTopicTab(cId, tId),
                      })
                    }
                  />
                </div>
              );
            }

            // Build right-side "On this page" TOC for overview & examples tabs
            let tocItems: TocItem[] = [];
            if (activeView.tab === 'overview') {
              tocItems = [
                { id: 'overview-intro', label: '單元概覽' },
                ...(topic.diagramKind === 'modeling-cycle'
                  ? [
                      { id: 'modeling-cycle', label: '建模與修正循環表' },
                      { id: 'shm-cycle', label: 'S.H.M 建模循環實例' },
                    ]
                  : []),
                ...formulasWithVisuals.map((f) => ({
                  id: `visual-${f.id}`,
                  label: f.label,
                })),
                ...(topic.minimalFormulas.length > 0
                  ? [{ id: 'overview-index', label: '本節重點條目' }]
                  : []),
                ...(parents.length > 0 || children.length > 0
                  ? [{ id: 'overview-links', label: '前後脈絡銜接' }]
                  : []),
              ];
            } else if (activeView.tab === 'examples') {
              tocItems = [
                ...pureDerivations.map((u) => ({
                  id: u.id,
                  label: cleanDerivationTitle(u.title),
                })),
                ...workedExamples.map((u) => ({
                  id: u.id,
                  label: cleanExampleTitle(u.title),
                })),
              ];
            }

            return (
              <div>
                <div
                  className={
                    activeView.tab === 'formulas'
                      ? ''
                      : '-mx-5 -mt-8 mb-8 sm:-mx-10 lg:-mx-12 lg:-mt-10'
                  }
                >
                  {subTabBar}
                </div>

                <div
                  className={
                    activeView.tab === 'formulas'
                      ? 'mx-auto max-w-3xl px-5 py-10'
                      : 'flex items-start justify-between gap-12'
                  }
                >
                  <article className="min-w-0 max-w-3xl flex-1">
                    {/* TAB: 單元簡述 */}
                    {activeView.tab === 'overview' && (
                      <div className="space-y-10">
                        <header id="overview-intro" className="scroll-mt-20">
                          <div className="font-mono text-xs text-m3-muted">
                            Ch.{chapter.number} {chapter.title} ・ {topic.code}
                          </div>
                          <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight text-m3-on-surface sm:text-[2.5rem] sm:leading-[1.18]">
                            {topic.title}
                          </h1>
                          <p className="mt-4 text-[16px] leading-8 text-m3-on-surface-variant">
                            <MathText text={topic.summary} />
                          </p>
                          {topic.classNote && (
                            <div className="mt-3 font-mono text-[11px] text-m3-muted">
                              ({topic.classNote.sourceFile}
                              {topic.classNote.pageTag
                                ? ` ${topic.classNote.pageTag.replace(/\bP\./g, 'p.')}`
                                : ''}
                              )
                            </div>
                          )}
                        </header>

                        {topic.pendingNotes && (
                          <section className="rounded-xl border border-dashed border-m3-outline-variant bg-m3-surface-low p-7 sm:p-8">
                            <div className="font-mono text-[11px] font-medium text-m3-primary">
                              待補筆記・課程大綱預留位
                              {topic.syllabusRef ? `（${topic.syllabusRef}）` : ''}
                            </div>
                            <div className="mt-2 text-lg font-medium text-m3-on-surface">
                              {topic.englishTitle}
                            </div>
                            <p className="mt-2 text-sm leading-7 text-m3-on-surface-variant">
                              本單元目前尚未上傳手寫課堂筆記，為了嚴格維持「純手寫筆記」內容，這裡暫不放入自行編寫的公式或例題。等之後把對應筆記放入{' '}
                              <code className="rounded bg-m3-surface-container px-1.5 py-0.5 font-mono text-xs text-m3-on-surface">
                                notes-inbox/
                              </code>{' '}
                              解析完成後，就會自動補齊公式、推導與例題！
                            </p>
                          </section>
                        )}

                        {topic.diagramKind === 'modeling-cycle' && <ModelingCycleDiagram />}

                        {formulasWithVisuals.length > 0 && (
                          <div className="divide-y divide-m3-outline-variant/60 border-t border-m3-outline-variant/60">
                            {formulasWithVisuals.map((f) => (
                              <section
                                key={f.id}
                                id={`visual-${f.id}`}
                                className="scroll-mt-20 py-8"
                              >
                                <h2 className="font-serif text-[1.25rem] font-medium text-m3-on-surface">
                                  {f.label}
                                </h2>
                                <div className="mt-4 grid grid-cols-1 items-center gap-6 md:grid-cols-[1fr_1.15fr]">
                                  <div className="space-y-3 text-[15px] leading-7 text-m3-on-surface-variant">
                                    {f.intuition && (
                                      <p>
                                        <MathText text={f.intuition} />
                                      </p>
                                    )}
                                    <p className="text-sm text-m3-muted">
                                      <MathText text={f.cue} />
                                    </p>
                                    <button
                                      onClick={() => switchTab('formulas', f.id)}
                                      className="inline-flex items-center gap-1 text-xs font-medium text-m3-primary hover:underline"
                                    >
                                      進入公式禪模式
                                      <ArrowRight className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                  <div>
                                    <FormulaVisual kind={f.visualKind!} />
                                  </div>
                                </div>
                              </section>
                            ))}
                          </div>
                        )}

                        {topic.minimalFormulas.length > 0 && (
                          <section
                            id="overview-index"
                            className="scroll-mt-20 border-t border-m3-outline-variant/60 pt-8"
                          >
                            <div className="flex items-baseline justify-between gap-4">
                              <h2 className="text-lg font-medium text-m3-on-surface">
                                本單元核心重點 ({topic.minimalFormulas.length})
                              </h2>
                              <button
                                onClick={() => switchTab('formulas')}
                                className="inline-flex items-center gap-1 text-xs font-medium text-m3-primary hover:underline"
                              >
                                進入{chapter.isConceptOnly ? '核心定義' : '公式'}禪模式
                                <ArrowRight className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <ul className="mt-4 divide-y divide-m3-outline-variant/50">
                              {topic.minimalFormulas.map((f) => (
                                <li key={f.id}>
                                  <button
                                    onClick={() => switchTab('formulas', f.id)}
                                    className="group flex w-full items-baseline justify-between gap-4 py-3 text-left transition hover:text-m3-primary"
                                  >
                                    <div className="min-w-0">
                                      <div className="text-[15px] font-medium text-m3-on-surface group-hover:text-m3-primary">
                                        {f.label}
                                      </div>
                                      {f.intuition && (
                                        <p className="mt-0.5 line-clamp-1 text-xs text-m3-muted">
                                          <MathText text={f.intuition} />
                                        </p>
                                      )}
                                    </div>
                                    <ArrowRight className="h-4 w-4 shrink-0 text-m3-muted transition group-hover:translate-x-0.5 group-hover:text-m3-primary" />
                                  </button>
                                </li>
                              ))}
                            </ul>
                          </section>
                        )}

                        {(parents.length > 0 || children.length > 0) && (
                          <section
                            id="overview-links"
                            className="scroll-mt-20 space-y-4 border-t border-m3-outline-variant/60 pt-8"
                          >
                            <h2 className="text-lg font-medium text-m3-on-surface">
                              前後脈絡銜接
                            </h2>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                              {parents.length > 0 && (
                                <div>
                                  <div className="mb-2 text-xs font-medium text-m3-muted">
                                    前置單元
                                  </div>
                                  <div className="flex flex-wrap gap-2">
                                    {parents.map((p) => (
                                      <button
                                        key={p.topic.id}
                                        onClick={() =>
                                          navigateTo({
                                            kind: 'topic',
                                            chapterId: p.chapter.id,
                                            topicId: p.topic.id,
                                            tab: getDefaultTopicTab(p.chapter.id, p.topic.id),
                                          })
                                        }
                                        className="m3-btn-outlined inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium"
                                      >
                                        <ArrowLeft className="h-3 w-3" />
                                        {p.topic.code} {p.topic.title}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              )}
                              {children.length > 0 && (
                                <div>
                                  <div className="mb-2 text-xs font-medium text-m3-muted">
                                    延伸後續
                                  </div>
                                  <div className="flex flex-wrap gap-2">
                                    {children.map((c) => (
                                      <button
                                        key={c.topic.id}
                                        onClick={() =>
                                          navigateTo({
                                            kind: 'topic',
                                            chapterId: c.chapter.id,
                                            topicId: c.topic.id,
                                            tab: getDefaultTopicTab(c.chapter.id, c.topic.id),
                                          })
                                        }
                                        className="m3-btn-tonal inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium"
                                      >
                                        {c.topic.code} {c.topic.title}
                                        <ArrowRight className="h-3 w-3" />
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          </section>
                        )}
                      </div>
                    )}

                    {/* TAB: 公式 fallback (for pendingNotes or concept-diagram-only topics) */}
                    {activeView.tab === 'formulas' && (
                      <div>
                        <header className="mb-6 border-b border-m3-outline-variant/60 pb-6">
                          <div className="font-mono text-xs text-m3-muted">
                            {topic.code} ・ {chapter.isConceptOnly ? '核心定義' : '公式整理'}
                          </div>
                          <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight text-m3-on-surface">
                            {topic.title}
                          </h1>
                        </header>

                        {topic.pendingNotes ? (
                          <div className="rounded-xl border border-dashed border-m3-outline-variant bg-m3-surface-low p-8 text-center">
                            <div className="font-mono text-[11px] font-medium text-m3-primary">
                              待補筆記・課程大綱預留位
                              {topic.syllabusRef ? `（${topic.syllabusRef}）` : ''}
                            </div>
                            <div className="mt-2 text-base font-medium text-m3-on-surface">
                              {topic.englishTitle}
                            </div>
                            <p className="mx-auto mt-2 max-w-lg text-sm leading-7 text-m3-on-surface-variant">
                              上傳本單元的手寫課堂筆記至{' '}
                              <code className="rounded bg-m3-surface-container px-1.5 py-0.5 font-mono text-xs text-m3-on-surface">
                                notes-inbox/
                              </code>{' '}
                              後，公式與記憶重點會補齊至此頁；目前暫不納入隨機出題。
                            </p>
                          </div>
                        ) : (
                          <div className="rounded-xl bg-m3-surface-low p-8 text-center text-sm text-m3-muted">
                            本單元以圖解建模觀念為主，請切換至「單元簡述」瀏覽循環表。
                          </div>
                        )}

                        {topic.supplementFormulas && topic.supplementFormulas.length > 0 && (
                          <div className="mt-8 border-t border-m3-outline-variant/60 pt-6">
                            <button
                              onClick={() => setSupplementOpen((o) => !o)}
                              className="flex w-full items-center justify-between rounded-lg bg-m3-surface-low px-5 py-3.5 text-left transition hover:bg-m3-surface-container"
                            >
                              <span className="text-sm font-medium text-m3-on-surface">
                                額外補充公式 ({topic.supplementFormulas.length})
                              </span>
                              {supplementOpen ? (
                                <ChevronUp className="h-4 w-4 text-m3-muted" />
                              ) : (
                                <ChevronDown className="h-4 w-4 text-m3-muted" />
                              )}
                            </button>
                            {supplementOpen && (
                              <div className="mt-4">
                                <FormulaCards
                                  formulas={topic.supplementFormulas}
                                  variant="supplement"
                                />
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* TAB: 題目 */}
                    {activeView.tab === 'examples' && (
                      <div>
                        <header className="mb-6 border-b border-m3-outline-variant/60 pb-6">
                          <div className="font-mono text-xs text-m3-muted">
                            {topic.code} ・ 推導與經典題目
                          </div>
                          <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight text-m3-on-surface sm:text-[2.4rem] sm:leading-tight">
                            {topic.title}
                          </h1>
                        </header>

                        {topic.derivations.length === 0 ? (
                          <div
                            className={`rounded-xl bg-m3-surface-low p-10 text-center ${
                              topic.pendingNotes
                                ? 'border border-dashed border-m3-outline-variant'
                                : ''
                            }`}
                          >
                            {topic.pendingNotes ? (
                              <>
                                <div className="font-mono text-[11px] font-medium text-m3-primary">
                                  待補筆記・課程大綱預留位
                                  {topic.syllabusRef ? `（${topic.syllabusRef}）` : ''}
                                </div>
                                <div className="mt-2 text-base font-medium text-m3-on-surface">
                                  {topic.englishTitle}
                                </div>
                                <p className="mx-auto mt-2 max-w-lg text-sm leading-7 text-m3-on-surface-variant">
                                  本單元尚未上傳手寫筆記，目前無課堂推導或例題；補齊筆記後將自動同步至此並納入隨機出題。
                                </p>
                              </>
                            ) : (
                              <p className="text-sm text-m3-on-surface-variant">
                                本節屬於建立整體架構的觀念導論，課堂筆記未安排計算例題。
                              </p>
                            )}
                            <button
                              onClick={() => switchTab('overview')}
                              className="m3-btn-tonal mt-4 rounded-full px-5 py-2 text-xs font-medium"
                            >
                              返回單元簡述
                            </button>
                          </div>
                        ) : (
                          <div className="space-y-10">
                            {pureDerivations.length > 0 && (
                              <div>
                                <div className="mb-2 text-xs font-medium tracking-wide text-m3-muted">
                                  公式推導（直接展開）
                                </div>
                                <DerivationStaticView units={pureDerivations} />
                              </div>
                            )}

                            {workedExamples.length > 0 && (
                              <div
                                className={
                                  pureDerivations.length > 0
                                    ? 'border-t border-m3-outline-variant/60 pt-8'
                                    : ''
                                }
                              >
                                <div className="mb-2 text-xs font-medium tracking-wide text-m3-muted">
                                  課堂經典例題（逐步核對）
                                </div>
                                <DerivationStepper units={workedExamples} />
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Quiet Bottom Prev / Next Unit Navigation */}
                    <footer className="mt-14 flex items-center justify-between gap-4 border-t border-m3-outline-variant/60 pt-6">
                      {prevNode ? (
                        <button
                          onClick={() =>
                            navigateTo({
                              kind: 'topic',
                              chapterId: prevNode.chapter.id,
                              topicId: prevNode.topic.id,
                              tab: getDefaultTopicTab(prevNode.chapter.id, prevNode.topic.id),
                            })
                          }
                          className="group flex items-center gap-2 text-left text-sm text-m3-muted transition hover:text-m3-primary"
                        >
                          <ArrowLeft className="h-4 w-4 shrink-0 transition group-hover:-translate-x-0.5" />
                          <div>
                            <div className="text-[11px] text-m3-muted">上一單元</div>
                            <div className="font-medium text-m3-on-surface group-hover:text-m3-primary">
                              {prevNode.topic.code} {prevNode.topic.title}
                            </div>
                          </div>
                        </button>
                      ) : (
                        <div />
                      )}

                      {nextNode && (
                        <button
                          onClick={() =>
                            navigateTo({
                              kind: 'topic',
                              chapterId: nextNode.chapter.id,
                              topicId: nextNode.topic.id,
                              tab: getDefaultTopicTab(nextNode.chapter.id, nextNode.topic.id),
                            })
                          }
                          className="group flex items-center gap-2 text-right text-sm text-m3-muted transition hover:text-m3-primary"
                        >
                          <div>
                            <div className="text-[11px] text-m3-muted">下一單元</div>
                            <div className="font-medium text-m3-on-surface group-hover:text-m3-primary">
                              {nextNode.topic.code} {nextNode.topic.title}
                            </div>
                          </div>
                          <ArrowRight className="h-4 w-4 shrink-0 transition group-hover:translate-x-0.5" />
                        </button>
                      )}
                    </footer>
                  </article>

                  {activeView.tab !== 'formulas' && (
                    <OnThisPageToc
                      heading={activeView.tab === 'overview' ? `${topic.code} 簡述` : '本節題目'}
                      items={tocItems}
                    />
                  )}
                </div>
              </div>
            );
          })()}
      </main>

      {/* Collapsible Slide-Out Chapter & Topic Directory Drawer */}
      <Sidebar
        edition={edition}
        chapters={chapters}
        activeView={activeView}
        onNavigate={navigateTo}
        open={directoryOpen}
        onClose={() => setDirectoryOpen(false)}
      />

      {/* Global Ctrl+K / Cmd+K Quick Search Modal */}
      <QuickSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        chapters={chapters}
        onNavigate={navigateTo}
      />

      {/* In-Page Slide-Over Formula Cheat-Sheet Drawer */}
      <CheatSheetDrawer
        open={cheatSheetOpen}
        onClose={() => setCheatSheetOpen(false)}
        chapters={chapters}
      />
    </div>
  );
}

export default App;
