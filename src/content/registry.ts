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

/**
 * Post-Midterm / Final Exam Edition registry (Ch.04 4.1–4.7 & Ch.05 5.1–5.6).
 * Contains 100% taught course content up through the final 12/23 lecture.
 */
export const FINAL_CHAPTER_REGISTRY: ChapterModule[] = [
  ch3LaplaceTransform,
  ch5Fourier,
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
