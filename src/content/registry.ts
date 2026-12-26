import { ChapterModule, TopicModule } from '../types/curriculum';
import { ch1IntroDe } from './chapters/ch1-intro-de';
import { ch1FirstOrderOde } from './chapters/ch1-first-order-ode';
import { ch2HigherOrderOde } from './chapters/ch2-higher-order-ode';
import { ch3LaplaceTransform } from './chapters/ch3-laplace-transform';
import { ch5Fourier } from './chapters/ch5-fourier';

export type AppEdition = 'full' | 'final';

/**
 * Single source of truth for all chapters & parsed class notes (Full Semester Edition).
 *
 * 要新增上課紙本筆記解析結果：
 * 1. 將筆記照片放入 notes-inbox/（或在對話傳給 AI 解析）
 * 2. 在 src/content/chapters/<new-chapter>/ 建立 data.ts 與 index.ts
 * 3. 在此陣列加入新模組即可——脈絡樹狀圖、側欄目錄與搜尋會全部自動同步！
 */
export const CHAPTER_REGISTRY: ChapterModule[] = [
  ch1IntroDe,
  ch1FirstOrderOde,
  ch2HigherOrderOde,
  ch3LaplaceTransform,
  ch5Fourier,
];

/* -------------------------------------------------------------------------- */
/* Post-Midterm / Final Exam Syllabus Placeholders (Zero Fabricated Formulas) */
/* -------------------------------------------------------------------------- */

const topic48SystemDe: TopicModule = {
  id: 'ch4-system-de',
  code: '4.8',
  title: 'Laplace 解聯立微分方程組',
  englishTitle: 'System of Differential Equations',
  examWeight: '高頻考點',
  nodeRole: '實戰整合',
  parentIds: ['ch4-ivp'],
  edgeLabel: '推廣至聯立方程組',
  treeBlurb: '期中考後課綱預留位，待上傳手寫筆記後自動補齊公式與例題',
  summary:
    '對應課程大綱 p.60「System of Differential Equations」。目前尚未有對應的手寫課堂筆記，此節點先作為期末考範圍預留位，不填入未經課堂確認的公式或題目。',
  pendingNotes: true,
  syllabusRef: '課程大綱 p.60',
  minimalFormulas: [],
  derivations: [],
};

const topic56FourierTransform: TopicModule = {
  id: 'ch5-fourier-transform',
  code: '5.6',
  title: '傅立葉轉換',
  englishTitle: 'Fourier Transform',
  examWeight: '高頻考點',
  nodeRole: '進階延伸',
  parentIds: ['ch5-fourier-integral'],
  edgeLabel: '由 F.I 複數形式導出',
  treeBlurb: '期中考後課綱預留位，待上傳手寫筆記後自動補齊公式與例題',
  summary:
    '對應課程大綱 p.60「Fourier Transform and Fourier Integral」。目前已有 5.5 傅立葉積分（F.I）筆記，傅立葉轉換部分尚待上傳手寫課堂筆記後補齊。',
  pendingNotes: true,
  syllabusRef: '課程大綱 p.60',
  minimalFormulas: [],
  derivations: [],
};

const topic61PowerSeries: TopicModule = {
  id: 'ch6-power-series',
  code: '6.1',
  title: '線性微分方程之冪級數解',
  englishTitle: 'Series Solutions of Linear Equations',
  examWeight: '經典延伸',
  nodeRole: '核心起點',
  parentIds: [],
  edgeLabel: '課綱預留位',
  treeBlurb: '期中考後課綱預留位，待上傳手寫筆記後自動補齊公式與例題',
  summary:
    '對應課程大綱 p.60「Series Solutions of Linear Equations」。目前尚未有對應的手寫課堂筆記，此單元先作為期末考範圍預留位，上傳筆記後即可補齊核心定義、遞迴推導與例題。',
  pendingNotes: true,
  syllabusRef: '課程大綱 p.60',
  minimalFormulas: [],
  derivations: [],
};

const ch6SeriesSolutionsPlaceholder: ChapterModule = {
  id: 'ch6-series-solutions',
  number: '06',
  title: '線性方程級數解',
  englishTitle: 'Series Solutions of Linear Equations',
  tagline: '期中考後課程大綱預留章節，待補充手寫課堂筆記',
  examOverview:
    '依國立宜蘭大學工程數學課程大綱（p.60）列為期末考範圍，尚未解析手寫筆記，暫排除於隨機出題之外。',
  accentColor: '#2D5AA0',
  pendingNotes: true,
  sourceLabel: '課程大綱 p.60（待補筆記）',
  cheatSheet: [],
  topics: [topic61PowerSeries],
};

/**
 * Post-Midterm / Final Exam Edition registry (Ch.04 - Ch.06).
 * Shallow-copies Ch.04 and Ch.05 so original full-semester modules are never mutated.
 */
export const FINAL_CHAPTER_REGISTRY: ChapterModule[] = [
  {
    ...ch3LaplaceTransform,
    topics: [...ch3LaplaceTransform.topics, topic48SystemDe],
  },
  {
    ...ch5Fourier,
    topics: [...ch5Fourier.topics, topic56FourierTransform],
  },
  ch6SeriesSolutionsPlaceholder,
];

export function getChaptersByEdition(edition: AppEdition): ChapterModule[] {
  return edition === 'final' ? FINAL_CHAPTER_REGISTRY : CHAPTER_REGISTRY;
}

export interface IndexedNode {
  chapter: ChapterModule;
  topic: TopicModule;
}

export function getAllNodes(chapters: ChapterModule[] = CHAPTER_REGISTRY): IndexedNode[] {
  return chapters.flatMap((chapter) =>
    chapter.topics.map((topic) => ({ chapter, topic }))
  );
}

export function findTopic(
  chapterId: string,
  topicId: string,
  chapters: ChapterModule[] = CHAPTER_REGISTRY
) {
  const chapter = chapters.find((c) => c.id === chapterId);
  const topic = chapter?.topics.find((t) => t.id === topicId);
  return { chapter, topic };
}

/** Returns upstream prerequisite nodes and downstream follow-up nodes for any topic in the tree */
export function findNodeRelations(
  topicId: string,
  chapters: ChapterModule[] = CHAPTER_REGISTRY
): {
  parents: IndexedNode[];
  children: IndexedNode[];
} {
  const all = getAllNodes(chapters);
  const byId = new Map<string, IndexedNode>(all.map((item) => [item.topic.id, item]));
  const current = byId.get(topicId);
  if (!current) return { parents: [], children: [] };

  const parentIdList = [
    ...current.topic.parentIds,
    ...(current.topic.crossChapterParentIds ?? []),
  ];
  const parents = parentIdList
    .map((pid) => byId.get(pid))
    .filter((n): n is IndexedNode => Boolean(n));

  const children = all.filter(
    (item) =>
      item.topic.parentIds.includes(topicId) ||
      (item.topic.crossChapterParentIds?.includes(topicId) ?? false)
  );

  return { parents, children };
}
