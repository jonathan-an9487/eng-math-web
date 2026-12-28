export type FormulaVisualKind =
  | 'ode-vs-pde'
  | 'ivp-vs-bvp'
  | 'first-shift'
  | 'orthogonal-waves'
  | 'even-odd-symmetry'
  | 'fs-to-fi';

export interface FormulaExamCue {
  tag: '#背' | '必考提示' | '加分提示' | '老師注意';
  /** Concise verified quote/summary from lecture recording with date & timestamp */
  note: string;
}

export interface MinimalFormula {
  id: string;
  label: string;
  badge?: string;
  /** Optional professor exam/memorize cue verified from class YouTube recording */
  examCue?: FormulaExamCue;
  /** One-sentence plain-language intuition explaining what this formula/definition feels like */
  intuition?: string;
  /** Optional minimalist Claude-styled SVG / micro-interactive visual diagram */
  visualKind?: FormulaVisualKind;
  /** Shown on the FRONT of pure formula flashcards: when/where to use this formula */
  frontPrompt: string;
  /** Optional equation appearance shown on the FRONT (never leaking the answer formula) */
  frontConditionLatex?: string;
  /** The core distilled formula shown on the BACK of flashcards and in formula cards */
  latex: string;
  /** Ultra-short exam memory cue / condition */
  cue: string;
  /** Optional watch-out pitfall in graduate exams */
  pitfall?: string;
  /** Optional pure problem statement from class notes (no solution steps) shown as 4th block */
  exampleLatex?: string;
  /** Optional short label for the example prompt (e.g., "課堂原題" / "常見範例") */
  exampleLabel?: string;
}

export interface DerivationStep {
  title: string;
  /** Supports inline $...$ and display $$...$$ LaTeX */
  explanation: string;
  latex?: string;
  tip?: string;
}

export interface DerivationUnit {
  id: string;
  title: string;
  subtitle: string;
  kind: 'derivation' | 'worked-example';
  promptLatex?: string;
  steps: DerivationStep[];
  finalLatex: string;
}

export interface CheatSheetSection {
  title: string;
  entries: {
    name: string;
    latex: string;
    note?: string;
  }[];
}

export type NodeRole = '核心起點' | '主要方法' | '進階延伸' | '實戰整合';

export interface ClassNoteMeta {
  /** Source file in notes-inbox/ (e.g., "工數前.pdf") */
  sourceFile: string;
  /** Optional date or page label written on the handwritten page (e.g., "11/25 P.3") */
  pageTag?: string;
  /** Exact original * heading from the handwritten page */
  heading: string;
}

export interface TopicModule {
  id: string;
  code: string;
  title: string;
  englishTitle: string;
  examWeight: '必考核心' | '高頻考點' | '經典延伸';
  nodeRole: NodeRole;
  /** Present when this node was parsed directly from a user handwritten class note page */
  classNote?: ClassNoteMeta;
  /** Upstream prerequisite node IDs in the same chapter (empty = attaches directly to chapter root) */
  parentIds: string[];
  /** Optional cross-chapter prerequisite node IDs (rendered as dashed conceptual bridges in full-map mode) */
  crossChapterParentIds?: string[];
  /** Short causal transition label rendered on the incoming tree edge */
  edgeLabel?: string;
  /** One-line core takeaway shown inside the tree node card */
  treeBlurb: string;
  summary: string;
  /** True when the topic is a syllabus placeholder awaiting handwritten class notes */
  pendingNotes?: boolean;
  /** Optional syllabus reference (e.g., "課程大綱 p.60") */
  syllabusRef?: string;
  /** Optional rich visual diagram rendered at the top of the node page */
  diagramKind?: 'modeling-cycle';
  minimalFormulas: MinimalFormula[];
  /** Optional extra/extended formulas shown in a separate collapsible supplement block */
  supplementFormulas?: MinimalFormula[];
  derivations: DerivationUnit[];
}

export interface ChapterModule {
  id: string;
  number: string;
  title: string;
  englishTitle: string;
  tagline: string;
  examOverview: string;
  accentColor: string;
  /** True for conceptual intro chapters (e.g. Ch.01): excluded from flashcards & chapter formula summary */
  isConceptOnly?: boolean;
  /** True for syllabus placeholder chapters awaiting handwritten class notes */
  pendingNotes?: boolean;
  /** Optional source note batch tag (e.g., "課堂筆記 Ch.01") */
  sourceLabel?: string;
  cheatSheet: CheatSheetSection[];
  topics: TopicModule[];
}

export interface StudyProgressState {
  completedNodeIds: string[];
  masteredFormulaIds: string[];
  reviewFormulaIds: string[];
}
