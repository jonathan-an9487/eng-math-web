import React, { useMemo, useState } from 'react';
import {
  ArrowDownUp,
  ArrowLeftRight,
  RotateCcw,
  Star,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { ChapterModule, TopicModule } from '../types/curriculum';
import type { AppEdition } from '../content/registry';

interface KnowledgeTreeProps {
  edition?: AppEdition;
  chapters: ChapterModule[];
  onSelectTopic: (chapterId: string, topicId: string) => void;
  onOpenChapterFormulas: (chapterId: string) => void;
}

type Orientation = 'TB' | 'LR';

interface PositionedNode {
  id: string;
  kind: 'chapter-root' | 'topic';
  chapter: ChapterModule;
  topic?: TopicModule;
  x: number;
  y: number;
  width: number;
  height: number;
}

interface TreeEdge {
  id: string;
  fromId: string;
  toId: string;
  label?: string;
  isCrossChapter?: boolean;
}

function buildTreeLayout(
  chapters: ChapterModule[],
  orientation: Orientation
): {
  nodes: PositionedNode[];
  edges: TreeEdge[];
  canvasWidth: number;
  canvasHeight: number;
} {
  const nodes: PositionedNode[] = [];
  const edges: TreeEdge[] = [];

  const ROOT_W = orientation === 'TB' ? 244 : 210;
  const ROOT_H = orientation === 'TB' ? 84 : 92;
  const TOPIC_W = 244;
  const TOPIC_H = 84;

  const LEVEL_GAP = orientation === 'TB' ? 76 : 168;
  const SIBLING_GAP = orientation === 'TB' ? 24 : 16;
  const CHAPTER_GAP = orientation === 'TB' ? 56 : 44;
  const PAD_X = 36;
  const PAD_Y = 36;

  const chapterLayouts = chapters.map((chapter) => {
    const topicIds = new Set(chapter.topics.map((t) => t.id));
    const depthMap = new Map<string, number>();

    const getDepth = (t: TopicModule, visited = new Set<string>()): number => {
      if (depthMap.has(t.id)) return depthMap.get(t.id)!;
      if (visited.has(t.id)) return 1;
      visited.add(t.id);
      const localParents = t.parentIds.filter((pid) => topicIds.has(pid));
      if (localParents.length === 0) {
        depthMap.set(t.id, 1);
        return 1;
      }
      let maxParent = 0;
      for (const pid of localParents) {
        const parentTopic = chapter.topics.find((x) => x.id === pid);
        if (parentTopic) {
          maxParent = Math.max(maxParent, getDepth(parentTopic, visited));
        }
      }
      const d = maxParent + 1;
      depthMap.set(t.id, d);
      return d;
    };

    chapter.topics.forEach((t) => getDepth(t));

    const levels = new Map<number, TopicModule[]>();
    let maxLevel = 1;
    for (const t of chapter.topics) {
      const lv = depthMap.get(t.id) ?? 1;
      maxLevel = Math.max(maxLevel, lv);
      const arr = levels.get(lv) ?? [];
      arr.push(t);
      levels.set(lv, arr);
    }

    const maxBreadthCount = Math.max(
      1,
      ...Array.from(levels.values()).map((arr) => arr.length)
    );

    if (orientation === 'TB') {
      const subtreeWidth = Math.max(
        ROOT_W,
        maxBreadthCount * TOPIC_W + (maxBreadthCount - 1) * SIBLING_GAP
      );
      const subtreeHeight = ROOT_H + maxLevel * (LEVEL_GAP + TOPIC_H);
      return { chapter, levels, maxLevel, subtreeWidth, subtreeHeight, topicIds };
    } else {
      const subtreeWidth = ROOT_W + maxLevel * (LEVEL_GAP + TOPIC_W);
      const subtreeHeight = Math.max(
        ROOT_H,
        maxBreadthCount * TOPIC_H + (maxBreadthCount - 1) * SIBLING_GAP
      );
      return { chapter, levels, maxLevel, subtreeWidth, subtreeHeight, topicIds };
    }
  });

  let cursorX = PAD_X;
  let cursorY = PAD_Y;
  let maxX = 0;
  let maxY = 0;

  for (const cl of chapterLayouts) {
    const { chapter, levels, maxLevel, subtreeWidth, subtreeHeight, topicIds } = cl;
    const rootId = `root-${chapter.id}`;

    if (orientation === 'TB') {
      const rootX = cursorX + (subtreeWidth - ROOT_W) / 2;
      const rootY = PAD_Y;
      nodes.push({
        id: rootId,
        kind: 'chapter-root',
        chapter,
        x: rootX,
        y: rootY,
        width: ROOT_W,
        height: ROOT_H,
      });

      for (let lv = 1; lv <= maxLevel; lv++) {
        const rowTopics = levels.get(lv) ?? [];
        const rowW =
          rowTopics.length * TOPIC_W + Math.max(0, rowTopics.length - 1) * SIBLING_GAP;
        const rowStartX = cursorX + (subtreeWidth - rowW) / 2;
        const rowY = PAD_Y + ROOT_H + LEVEL_GAP + (lv - 1) * (TOPIC_H + LEVEL_GAP);

        rowTopics.forEach((topic, idx) => {
          const tx = rowStartX + idx * (TOPIC_W + SIBLING_GAP);
          nodes.push({
            id: topic.id,
            kind: 'topic',
            chapter,
            topic,
            x: tx,
            y: rowY,
            width: TOPIC_W,
            height: TOPIC_H,
          });
        });
      }

      maxX = Math.max(maxX, cursorX + subtreeWidth);
      maxY = Math.max(maxY, PAD_Y + subtreeHeight);
      cursorX += subtreeWidth + CHAPTER_GAP;
    } else {
      const rootX = PAD_X;
      const rootY = cursorY + (subtreeHeight - ROOT_H) / 2;
      nodes.push({
        id: rootId,
        kind: 'chapter-root',
        chapter,
        x: rootX,
        y: rootY,
        width: ROOT_W,
        height: ROOT_H,
      });

      for (let lv = 1; lv <= maxLevel; lv++) {
        const colTopics = levels.get(lv) ?? [];
        const colH =
          colTopics.length * TOPIC_H + Math.max(0, colTopics.length - 1) * SIBLING_GAP;
        const colStartY = cursorY + (subtreeHeight - colH) / 2;
        const colX = PAD_X + ROOT_W + LEVEL_GAP + (lv - 1) * (TOPIC_W + LEVEL_GAP);

        colTopics.forEach((topic, idx) => {
          const ty = colStartY + idx * (TOPIC_H + SIBLING_GAP);
          nodes.push({
            id: topic.id,
            kind: 'topic',
            chapter,
            topic,
            x: colX,
            y: ty,
            width: TOPIC_W,
            height: TOPIC_H,
          });
        });
      }

      maxX = Math.max(maxX, PAD_X + subtreeWidth);
      maxY = Math.max(maxY, cursorY + subtreeHeight);
      cursorY += subtreeHeight + CHAPTER_GAP;
    }

    for (const topic of chapter.topics) {
      const localParents = topic.parentIds.filter((pid) => topicIds.has(pid));
      if (localParents.length === 0) {
        edges.push({
          id: `${rootId}->${topic.id}`,
          fromId: rootId,
          toId: topic.id,
          label: topic.edgeLabel,
        });
      } else {
        localParents.forEach((pid, pIdx) => {
          edges.push({
            id: `${pid}->${topic.id}`,
            fromId: pid,
            toId: topic.id,
            label: pIdx === 0 ? topic.edgeLabel : undefined,
          });
        });
      }
    }
  }

  const allNodeIds = new Set(nodes.map((n) => n.id));
  if (chapters.length > 1) {
    for (const chapter of chapters) {
      for (const topic of chapter.topics) {
        if (!topic.crossChapterParentIds) continue;
        for (const crossPid of topic.crossChapterParentIds) {
          if (allNodeIds.has(crossPid)) {
            edges.push({
              id: `cross-${crossPid}->${topic.id}`,
              fromId: crossPid,
              toId: topic.id,
              isCrossChapter: true,
            });
          }
        }
      }
    }
  }

  return {
    nodes,
    edges,
    canvasWidth: Math.max(680, maxX + PAD_X),
    canvasHeight: Math.max(420, maxY + PAD_Y),
  };
}

export const KnowledgeTree: React.FC<KnowledgeTreeProps> = ({
  edition = 'full',
  chapters,
  onSelectTopic,
  onOpenChapterFormulas,
}) => {
  const [selectedChapterId, setSelectedChapterId] = useState<string>('all');
  const [onlyClassNotes, setOnlyClassNotes] = useState<boolean>(false);
  const [orientation, setOrientation] = useState<Orientation>('LR');
  const [zoom, setZoom] = useState<number>(1);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);

  const classNoteCount = useMemo(
    () =>
      chapters.reduce(
        (sum, ch) => sum + ch.topics.filter((t) => Boolean(t.classNote)).length,
        0
      ),
    [chapters]
  );

  const visibleChapters = useMemo(() => {
    const base =
      selectedChapterId === 'all'
        ? chapters
        : chapters.filter((c) => c.id === selectedChapterId);

    if (!onlyClassNotes) return base;

    return base
      .map((ch) => ({
        ...ch,
        topics: ch.topics.filter((t) => Boolean(t.classNote)),
      }))
      .filter((ch) => ch.topics.length > 0);
  }, [chapters, selectedChapterId, onlyClassNotes]);

  const layout = useMemo(
    () => buildTreeLayout(visibleChapters, orientation),
    [visibleChapters, orientation]
  );

  const nodeMap = useMemo(() => {
    const m = new Map<string, PositionedNode>();
    layout.nodes.forEach((n) => m.set(n.id, n));
    return m;
  }, [layout.nodes]);

  const relatedNodeIds = useMemo(() => {
    if (!hoveredNodeId) return null;
    const set = new Set<string>([hoveredNodeId]);
    for (const e of layout.edges) {
      if (e.fromId === hoveredNodeId) set.add(e.toId);
      if (e.toId === hoveredNodeId) set.add(e.fromId);
    }
    return set;
  }, [hoveredNodeId, layout.edges]);

  return (
    <div className="space-y-6">
      {/* Ultra-Clean Editorial Header (Zero Heavy Boxes) */}
      <div className="border-b border-m3-outline-variant/60 pb-6">
        <h1 className="text-3xl font-medium tracking-tight text-m3-on-surface sm:text-[2.5rem] sm:leading-tight">
          {edition === 'final' ? '工程數學・期中考後脈絡圖' : '工程數學脈絡樹狀圖'}
        </h1>
        <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-m3-on-surface-variant">
          {edition === 'final'
            ? '期中考後期末考完整範圍（Ch.04 Laplace 轉換 4.1–4.7 ＋ Ch.05 傅立葉分析 5.1–5.6）；點選任意節點進入公式禪模式與例題。'
            : '點選任意單元節點即可進入簡述、公式與題目筆記；實線代表章內推演順序，虛線代表跨章觀念銜接。'}
        </p>
      </div>

      {/* Minimal Pill Control Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setSelectedChapterId('all')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              selectedChapterId === 'all'
                ? 'bg-m3-secondary-container text-m3-on-secondary-container'
                : 'text-m3-on-surface-variant hover:bg-m3-surface-container hover:text-m3-on-surface'
            }`}
          >
            全部章節
          </button>
          {chapters.map((ch) => {
            const active = selectedChapterId === ch.id;
            return (
              <button
                key={ch.id}
                onClick={() => setSelectedChapterId(ch.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'bg-m3-secondary-container text-m3-on-secondary-container'
                    : 'text-m3-on-surface-variant hover:bg-m3-surface-container hover:text-m3-on-surface'
                }`}
              >
                <span className="font-mono text-[10px] opacity-70">Ch.{ch.number}</span>
                <span>{ch.title}</span>
              </button>
            );
          })}

          {classNoteCount > 0 && (
            <button
              onClick={() => setOnlyClassNotes((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                onlyClassNotes
                  ? 'border-m3-primary bg-m3-primary-container text-m3-on-primary-container'
                  : 'border-m3-outline-variant text-m3-on-surface-variant hover:bg-m3-surface-low'
              }`}
            >
              <Star className="h-3 w-3" />
              <span>課堂筆記 ({classNoteCount})</span>
            </button>
          )}
        </div>

        {/* Orientation & Zoom */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full border border-m3-outline-variant bg-m3-surface-low p-0.5">
            <button
              onClick={() => setOrientation('TB')}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium transition ${
                orientation === 'TB'
                  ? 'bg-m3-secondary-container text-m3-on-secondary-container'
                  : 'text-m3-muted hover:text-m3-on-surface'
              }`}
            >
              <ArrowDownUp className="h-3.5 w-3.5" />
              由上而下
            </button>
            <button
              onClick={() => setOrientation('LR')}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium transition ${
                orientation === 'LR'
                  ? 'bg-m3-secondary-container text-m3-on-secondary-container'
                  : 'text-m3-muted hover:text-m3-on-surface'
              }`}
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              由左而右
            </button>
          </div>

          <div className="inline-flex items-center gap-0.5 rounded-full border border-m3-outline-variant bg-m3-surface-low px-1.5 py-0.5">
            <button
              onClick={() => setZoom((z) => Math.max(0.65, Number((z - 0.1).toFixed(2))))}
              className="rounded-full p-1 text-m3-on-surface-variant transition hover:bg-m3-surface-high"
              aria-label="縮小"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[40px] text-center font-mono text-xs text-m3-on-surface-variant">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => setZoom((z) => Math.min(1.25, Number((z + 0.1).toFixed(2))))}
              className="rounded-full p-1 text-m3-on-surface-variant transition hover:bg-m3-surface-high"
              aria-label="放大"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            {zoom !== 1 && (
              <button
                onClick={() => setZoom(1)}
                className="rounded-full p-1 text-m3-muted transition hover:bg-m3-surface-high hover:text-m3-primary"
                aria-label="重設縮放"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Soft Tonal M3 Tree Canvas */}
      <div className="relative overflow-auto rounded-[24px] bg-m3-surface-low p-2 sm:p-4">
        <div
          style={{
            width: `${layout.canvasWidth * zoom}px`,
            height: `${layout.canvasHeight * zoom}px`,
            margin: '0 auto',
          }}
        >
          <div
            className="relative origin-top-left"
            style={{
              width: `${layout.canvasWidth}px`,
              height: `${layout.canvasHeight}px`,
              transform: `scale(${zoom})`,
            }}
          >
            {/* SVG Edges */}
            <svg
              width={layout.canvasWidth}
              height={layout.canvasHeight}
              className="pointer-events-none absolute inset-0"
            >
              <defs>
                <marker
                  id="m3-arrow-primary"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.4 L 8.8 5 L 0 8.6 z" fill="var(--m3-primary)" />
                </marker>
                <marker
                  id="m3-arrow-cross"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="5.5"
                  markerHeight="5.5"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="var(--m3-muted)" />
                </marker>
              </defs>

              {layout.edges.map((edge) => {
                const from = nodeMap.get(edge.fromId);
                const to = nodeMap.get(edge.toId);
                if (!from || !to) return null;

                let x1: number;
                let y1: number;
                let x2: number;
                let y2: number;
                let d: string;

                if (edge.isCrossChapter) {
                  if (orientation === 'TB') {
                    x1 = from.x + from.width;
                    y1 = from.y + from.height / 2;
                    x2 = to.x;
                    y2 = to.y + to.height / 2;
                    const dx = Math.max(50, Math.abs(x2 - x1) * 0.45);
                    d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2 - 4} ${y2}`;
                  } else {
                    x1 = from.x + from.width / 2;
                    y1 = from.y + from.height;
                    x2 = to.x + to.width / 2;
                    y2 = to.y;
                    const dy = Math.max(40, Math.abs(y2 - y1) * 0.45);
                    d = `M ${x1} ${y1} C ${x1} ${y1 + dy}, ${x2} ${y2 - dy}, ${x2} ${y2 - 4}`;
                  }
                } else if (orientation === 'TB') {
                  x1 = from.x + from.width / 2;
                  y1 = from.y + from.height;
                  x2 = to.x + to.width / 2;
                  y2 = to.y;
                  const midY = (y1 + y2) / 2;
                  d = `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2 - 4}`;
                } else {
                  x1 = from.x + from.width;
                  y1 = from.y + from.height / 2;
                  x2 = to.x;
                  y2 = to.y + to.height / 2;
                  const midX = (x1 + x2) / 2;
                  d = `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2 - 4} ${y2}`;
                }

                const isHighlighted =
                  !hoveredNodeId ||
                  edge.fromId === hoveredNodeId ||
                  edge.toId === hoveredNodeId;

                const lx = (x1 + x2) / 2;
                const ly = (y1 + y2) / 2;

                return (
                  <g
                    key={edge.id}
                    opacity={isHighlighted ? (edge.isCrossChapter ? 0.55 : 0.72) : 0.14}
                    className="transition-opacity duration-200"
                  >
                    <path
                      d={d}
                      fill="none"
                      stroke={edge.isCrossChapter ? 'var(--m3-muted)' : 'var(--m3-primary)'}
                      strokeWidth={edge.isCrossChapter ? 1.4 : 1.75}
                      strokeDasharray={edge.isCrossChapter ? '5 5' : undefined}
                      markerEnd={
                        edge.isCrossChapter
                          ? 'url(#m3-arrow-cross)'
                          : 'url(#m3-arrow-primary)'
                      }
                    />
                    {edge.label && !edge.isCrossChapter && (
                      <foreignObject
                        x={lx - 78}
                        y={ly - 13}
                        width={156}
                        height={26}
                      >
                        <div className="flex h-full items-center justify-center">
                          <span className="max-w-full truncate rounded-full border border-m3-outline-variant bg-m3-surface px-2.5 py-0.5 text-[10px] font-medium text-m3-on-surface-variant">
                            {edge.label}
                          </span>
                        </div>
                      </foreignObject>
                    )}
                  </g>
                );
              })}
            </svg>

            {/* Interactive Nodes */}
            {layout.nodes.map((node) => {
              const dimmed = relatedNodeIds && !relatedNodeIds.has(node.id);

              if (node.kind === 'chapter-root') {
                const { chapter } = node;
                return (
                  <button
                    key={node.id}
                    onClick={() =>
                      setSelectedChapterId((prev) =>
                        prev === chapter.id ? 'all' : chapter.id
                      )
                    }
                    onMouseEnter={() => setHoveredNodeId(node.id)}
                    onMouseLeave={() => setHoveredNodeId(null)}
                    style={{
                      left: node.x,
                      top: node.y,
                      width: node.width,
                      height: node.height,
                    }}
                    className={`absolute flex flex-col justify-center rounded-2xl px-4 py-3 text-left transition-all hover:-translate-y-0.5 hover:brightness-[0.97] dark:hover:brightness-110 ${
                      chapter.pendingNotes
                        ? 'border border-dashed border-m3-outline-variant bg-m3-surface-container/70'
                        : 'bg-m3-secondary-container'
                    } ${dimmed ? 'opacity-30' : 'opacity-100'}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-m3-primary">
                        CH.{chapter.number}
                      </span>
                      {chapter.pendingNotes ? (
                        <span className="shrink-0 rounded-full border border-dashed border-m3-outline-variant bg-m3-surface/80 px-2 py-0.5 text-[10px] font-medium text-m3-muted">
                          待補筆記
                        </span>
                      ) : !chapter.isConceptOnly ? (
                        <span
                          role="link"
                          tabIndex={0}
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenChapterFormulas(chapter.id);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.stopPropagation();
                              onOpenChapterFormulas(chapter.id);
                            }
                          }}
                          className="shrink-0 rounded-full bg-m3-surface/85 px-2 py-0.5 text-[10px] font-medium text-m3-primary transition hover:bg-m3-primary hover:text-m3-on-primary"
                        >
                          重點公式 →
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-1 text-base font-medium text-m3-on-secondary-container">
                      {chapter.title}
                    </div>
                    <div className="mt-0.5 truncate font-mono text-[10px] text-m3-on-secondary-container/65">
                      {chapter.englishTitle}
                    </div>
                  </button>
                );
              }

              const { chapter, topic } = node;
              if (!topic) return null;

              return (
                <button
                  key={node.id}
                  onClick={() => onSelectTopic(chapter.id, topic.id)}
                  onMouseEnter={() => setHoveredNodeId(node.id)}
                  onMouseLeave={() => setHoveredNodeId(null)}
                  style={{
                    left: node.x,
                    top: node.y,
                    width: node.width,
                    height: node.height,
                  }}
                  className={`group absolute flex flex-col justify-center rounded-2xl border px-4 py-3 text-left transition-all hover:-translate-y-0.5 hover:border-m3-primary/60 ${
                    topic.pendingNotes
                      ? 'border-dashed border-m3-outline-variant bg-m3-surface/75'
                      : 'border-m3-outline-variant/80 bg-m3-surface hover:bg-m3-surface'
                  } ${dimmed ? 'opacity-30' : 'opacity-100'}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono text-[11px] font-medium ${
                        topic.pendingNotes ? 'text-m3-muted' : 'text-m3-primary'
                      }`}
                    >
                      {topic.code}
                    </span>
                    {topic.pendingNotes && (
                      <span className="rounded-full border border-dashed border-m3-outline-variant px-1.5 py-0.5 text-[10px] font-medium text-m3-muted">
                        待補
                      </span>
                    )}
                  </div>
                  <h3
                    className={`mt-1 line-clamp-2 text-sm font-medium leading-snug transition group-hover:text-m3-primary ${
                      topic.pendingNotes ? 'text-m3-on-surface-variant' : 'text-m3-on-surface'
                    }`}
                  >
                    {topic.title}
                  </h3>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Minimal Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-m3-muted">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-5 bg-m3-primary" />
            章內前後因果
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-5 border-t-2 border-dashed border-m3-muted" />
            跨章觀念銜接
          </span>
        </div>
        <span>滑鼠懸停節點可高亮相關脈絡；點擊章節卡可單獨篩選</span>
      </div>
    </div>
  );
};
