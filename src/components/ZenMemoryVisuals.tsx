import React, { useState } from 'react';
import { MinimalFormula } from '../types/curriculum';
import { MathFormula, MathText } from './MathBlock';

interface FlowStep {
  node: string;
  edgeLabel?: string;
}

interface SpotlightArrowProps {
  label: string;
  width?: number;
  lit: boolean;
  active: boolean;
  isDimmedMode: boolean;
  milestone: number;
  delayMs?: number;
  onEnter: () => void;
}

const SpotlightArrow: React.FC<SpotlightArrowProps> = ({
  label,
  width = 58,
  lit,
  active,
  isDimmedMode,
  milestone,
  delayMs = 0,
  onEnter,
}) => {
  const strokeColor = isDimmedMode && lit ? 'var(--m3-on-surface)' : 'var(--m3-muted)';
  const strokeWidth = active ? 1.6 : 1.15;

  return (
    <div
      onMouseEnter={onEnter}
      onFocus={onEnter}
      tabIndex={0}
      data-milestone={milestone}
      className="zen-flow-step shrink-0 cursor-default px-0.5 py-1 outline-none"
      style={{ animationDelay: `${delayMs}ms` }}
    >
      <div
        className="flex flex-col items-center gap-0.5 transition-opacity duration-150"
        style={{ opacity: lit ? 1 : 0.22 }}
      >
        <span
          className="whitespace-nowrap text-[11px] leading-none transition-colors duration-150"
          style={{
            color: isDimmedMode && lit ? 'var(--m3-on-surface)' : 'var(--m3-muted)',
            fontWeight: active ? 600 : 400,
            textDecoration: active ? 'underline' : 'none',
            textUnderlineOffset: '2px',
          }}
        >
          {label}
        </span>
        <svg width={width} height="10" viewBox={`0 0 ${width} 10`} aria-hidden="true">
          <line
            x1="1"
            y1="5"
            x2={width - 4}
            y2="5"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            className="transition-colors duration-150"
          />
          <path
            d={`M ${width - 7} 2 L ${width - 2} 5 L ${width - 7} 8`}
            fill="none"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-colors duration-150"
          />
        </svg>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Primitive 1: Vertical Staggered Flow with Cumulative Hover Spotlight       */
/* -------------------------------------------------------------------------- */

const CumulativeFlowList: React.FC<{ heading: string; steps: FlowStep[] }> = ({
  heading,
  steps,
}) => {
  const [replayKey, setReplayKey] = useState(0);
  const [hoveredStep, setHoveredStep] = useState<number | null>(null);

  const isLit = (milestoneIdx: number) => hoveredStep === null || milestoneIdx <= hoveredStep;
  const isCurrent = (milestoneIdx: number) => hoveredStep === milestoneIdx;

  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[13.5px] text-m3-on-surface-variant">{heading}</span>
        <div className="flex items-baseline gap-3">
          <span className="text-[11.5px] text-m3-muted">移入步驟逐段點亮</span>
          <button
            type="button"
            onClick={() => {
              setHoveredStep(null);
              setReplayKey((k) => k + 1);
            }}
            className="text-[12px] text-m3-muted transition hover:text-m3-on-surface"
            title="重播一次流程動畫"
          >
            ↻ 重播
          </button>
        </div>
      </div>

      <div key={replayKey} onMouseLeave={() => setHoveredStep(null)} className="py-1 pl-1">
        {steps.map((step, idx) => {
          const nodeMilestone = idx * 2;
          const arrowMilestone = idx * 2 + 1;
          const nodeLit = isLit(nodeMilestone);
          const arrowLit = isLit(arrowMilestone);

          return (
            <div key={step.node}>
              <div
                onMouseEnter={() => setHoveredStep(nodeMilestone)}
                onFocus={() => setHoveredStep(nodeMilestone)}
                tabIndex={0}
                data-milestone={nodeMilestone}
                className="zen-flow-step cursor-default rounded-sm py-0.5 outline-none"
                style={{ animationDelay: `${idx * 190}ms` }}
              >
                <div
                  className="flex items-center gap-3 transition-opacity duration-150"
                  style={{ opacity: nodeLit ? 1 : 0.22 }}
                >
                  <span
                    className="font-mono text-[11px]"
                    style={{
                      color: isCurrent(nodeMilestone) ? 'var(--m3-on-surface)' : 'var(--m3-muted)',
                    }}
                  >
                    0{idx + 1}
                  </span>
                  <span
                    className="text-[15.5px] leading-snug transition-colors duration-150"
                    style={{
                      color:
                        hoveredStep !== null && nodeLit
                          ? 'var(--m3-on-surface)'
                          : idx === 0 || idx === steps.length - 1
                            ? 'var(--m3-on-surface)'
                            : 'var(--m3-on-surface-variant)',
                      fontWeight:
                        isCurrent(nodeMilestone) || idx === steps.length - 1 ? 600 : 400,
                    }}
                  >
                    {step.node}
                  </span>
                </div>
              </div>

              {step.edgeLabel && (
                <div
                  onMouseEnter={() => setHoveredStep(arrowMilestone)}
                  onFocus={() => setHoveredStep(arrowMilestone)}
                  tabIndex={0}
                  data-milestone={arrowMilestone}
                  className="zen-flow-step my-0.5 ml-[7px] cursor-default outline-none"
                  style={{ animationDelay: `${idx * 190 + 95}ms` }}
                >
                  <div
                    className="flex items-center gap-3 py-0.5 transition-opacity duration-150"
                    style={{ opacity: arrowLit ? 1 : 0.22 }}
                  >
                    <svg
                      width="12"
                      height="18"
                      viewBox="0 0 12 20"
                      aria-hidden="true"
                      className="shrink-0"
                    >
                      <line
                        x1="6"
                        y1="0"
                        x2="6"
                        y2="16"
                        stroke={
                          hoveredStep !== null && arrowLit
                            ? 'var(--m3-on-surface)'
                            : 'var(--m3-muted)'
                        }
                        strokeWidth={isCurrent(arrowMilestone) ? '1.6' : '1.2'}
                        strokeDasharray="18"
                        className="zen-flow-line transition-colors duration-150"
                        style={{ animationDelay: `${idx * 190 + 95}ms` }}
                      />
                      <path
                        d="M 2.5 13 L 6 18 L 9.5 13"
                        fill="none"
                        stroke={
                          hoveredStep !== null && arrowLit
                            ? 'var(--m3-on-surface)'
                            : 'var(--m3-muted)'
                        }
                        strokeWidth={isCurrent(arrowMilestone) ? '1.6' : '1.2'}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="transition-colors duration-150"
                      />
                    </svg>
                    <span
                      className="text-[12.5px] transition-colors duration-150"
                      style={{
                        color:
                          hoveredStep !== null && arrowLit
                            ? 'var(--m3-on-surface)'
                            : 'var(--m3-muted)',
                        fontWeight: isCurrent(arrowMilestone) ? 500 : 400,
                        textDecoration: isCurrent(arrowMilestone) ? 'underline' : 'none',
                        textUnderlineOffset: '3px',
                      }}
                    >
                      {step.edgeLabel}
                    </span>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Primitive 2: Horizontal Transform Tracks (Zero Line Between Sibling Tracks)*/
/* -------------------------------------------------------------------------- */

interface TransformTrack {
  label: string;
  /** Alternating node/arrow items: even indices render formulas, odd indices render arrows */
  items: (
    | { kind: 'formula'; latex: string; linkedSplit?: { prefix: string; target: string; suffix: string } }
    | { kind: 'arrow'; label: string; width?: number }
  )[];
  /** If true, hovering milestone >= 1 underlines the linked target inside item 0 */
  linkHighlightFrom?: number;
}

const SingleTransformTrack: React.FC<{
  track: TransformTrack;
  baseDelay: number;
}> = ({ track, baseDelay }) => {
  const [hovered, setHovered] = useState<number | null>(null);
  const isLit = (idx: number) => hovered === null || idx <= hovered;
  const linkActive =
    track.linkHighlightFrom !== undefined && hovered !== null && hovered >= track.linkHighlightFrom;

  return (
    <div className="space-y-1.5">
      <div className="text-[13.5px] text-m3-on-surface-variant">{track.label}</div>
      <div
        onMouseLeave={() => setHovered(null)}
        className="flex items-center gap-1.5 overflow-x-auto overflow-y-hidden py-1"
      >
        {track.items.map((part, idx) => {
          const delay = baseDelay + idx * 95;
          if (part.kind === 'arrow') {
            return (
              <SpotlightArrow
                key={idx}
                label={part.label}
                width={part.width ?? 56}
                lit={isLit(idx)}
                active={hovered === idx}
                isDimmedMode={hovered !== null}
                milestone={idx}
                delayMs={delay}
                onEnter={() => setHovered(idx)}
              />
            );
          }

          return (
            <div
              key={idx}
              onMouseEnter={() => setHovered(idx)}
              onFocus={() => setHovered(idx)}
              tabIndex={0}
              data-milestone={idx}
              className="zen-flow-step shrink-0 cursor-default py-1 outline-none"
              style={{ animationDelay: `${delay}ms` }}
            >
              <div
                className="zen-math-pair whitespace-nowrap transition-opacity duration-150"
                style={{ opacity: isLit(idx) ? 1 : 0.22 }}
              >
                {part.linkedSplit ? (
                  <>
                    <MathFormula latex={part.linkedSplit.prefix} />
                    <span
                      className="transition-all duration-150"
                      style={{
                        borderBottom: linkActive
                          ? '1.5px solid var(--m3-on-surface)'
                          : '1.5px solid transparent',
                        paddingBottom: '1px',
                      }}
                    >
                      <MathFormula latex={part.linkedSplit.target} />
                    </span>
                    <MathFormula latex={part.linkedSplit.suffix} />
                  </>
                ) : (
                  <MathFormula latex={part.latex} />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const CumulativeTransformTracks: React.FC<{ tracks: TransformTrack[] }> = ({ tracks }) => {
  const [replayKey, setReplayKey] = useState(0);

  return (
    <div key={replayKey} className="space-y-4">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[11.5px] text-m3-muted">移入箭頭或公式逐段點亮</span>
        <button
          type="button"
          onClick={() => setReplayKey((k) => k + 1)}
          className="text-[12px] text-m3-muted transition hover:text-m3-on-surface"
          title="重播一次進場動畫"
        >
          ↻ 重播
        </button>
      </div>

      {/* Sibling tracks breathe via whitespace only — zero horizontal divider between them */}
      <div className="space-y-5">
        {tracks.map((track, tIdx) => (
          <SingleTransformTrack key={track.label} track={track} baseDelay={tIdx * 200} />
        ))}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Primitive 3: Paired Short Equations Separated by Hairline Only             */
/* -------------------------------------------------------------------------- */

const PairedHairlineFormulas: React.FC<{
  lead: string;
  leftLatex: string;
  rightLatex: string;
  leftLabel?: string;
  rightLabel?: string;
}> = ({ lead, leftLatex, rightLatex, leftLabel, rightLabel }) => (
  <div className="space-y-3">
    <p className="text-[15.5px] leading-relaxed text-m3-on-surface-variant">{lead}</p>
    <div className="grid grid-cols-1 divide-y divide-m3-outline-variant sm:grid-cols-2 sm:divide-x sm:divide-y-0">
      <div className="zen-math-pair overflow-x-auto py-3 text-center sm:pr-4">
        {leftLabel && (
          <div className="mb-1 text-[11.5px] text-m3-muted">{leftLabel}</div>
        )}
        <MathFormula latex={leftLatex} display />
      </div>
      <div className="zen-math-pair overflow-x-auto py-3 text-center sm:pl-4">
        {rightLabel && (
          <div className="mb-1 text-[11.5px] text-m3-muted">{rightLabel}</div>
        )}
        <MathFormula latex={rightLatex} display />
      </div>
    </div>
  </div>
);

/* -------------------------------------------------------------------------- */
/* Public Resolver: Maps Key Formulas to Clean Boxless Visual Explanations    */
/* -------------------------------------------------------------------------- */

export const ZenMemoryContent: React.FC<{ formula: MinimalFormula }> = ({ formula }) => {
  switch (formula.id) {
    case 'f4-1-exp':
      return (
        <PairedHairlineFormulas
          lead="積分一定要收斂，正負指數對照："
          leftLatex="\mathcal{L}\{e^{6t}\} = \frac{1}{s-6}\;\;(s>6)"
          rightLatex="\mathcal{L}\{e^{-3t}\} = \frac{1}{s+3}\;\;(s>-3)"
        />
      );

    case 'f4-2-deriv':
      return (
        <CumulativeFlowList
          heading="流程口訣（11/11 p.5 & 11/18 p.1）"
          steps={[
            { node: 't-space 微分方程（含初值）', edgeLabel: 'ℒ 正轉換' },
            { node: 's-space 代數方程式', edgeLabel: '國中四則運算' },
            { node: 'Y(s)', edgeLabel: 'ℒ⁻¹ 反轉換' },
            { node: 't-space 數學解' },
          ]}
        />
      );

    case 'f4-2-ilt':
      return (
        <PairedHairlineFormulas
          lead="分子缺什麼就乘進來、外面除出去："
          leftLatex="\mathcal{L}^{-1}\!\left\{\frac{1}{s^5}\right\} = \frac{t^4}{4!} = \frac{t^4}{24}"
          rightLatex="\mathcal{L}^{-1}\!\left\{\frac{1}{s^2+7}\right\} = \frac{1}{\sqrt{7}}\sin\sqrt{7}t"
        />
      );

    case 'f4-3-shift1':
      return (
        <CumulativeTransformTracks
          tracks={[
            {
              label: '正轉換・看到指數就平移 s',
              linkHighlightFrom: 1,
              items: [
                {
                  kind: 'formula',
                  latex: '\\mathcal{L}\\{e^{5t} t^3\\}',
                  linkedSplit: { prefix: '\\mathcal{L}\\{', target: 'e^{5t}', suffix: '\\,t^3\\}' },
                },
                { kind: 'arrow', label: '蓋住 e⁵ᵗ', width: 58 },
                { kind: 'formula', latex: '\\frac{6}{s^4}' },
                { kind: 'arrow', label: 's → s−5', width: 58 },
                { kind: 'formula', latex: '\\frac{6}{(s-5)^4}' },
              ],
            },
            {
              label: '反轉換・遇不可約二次分母立刻配方',
              items: [
                { kind: 'formula', latex: 's^2 + 4s + 6' },
                { kind: 'arrow', label: '配方', width: 64 },
                { kind: 'formula', latex: '(s + 2)^2 + 2' },
              ],
            },
          ]}
        />
      );

    case 'f4-4-shift2':
      return (
        <CumulativeTransformTracks
          tracks={[
            {
              label: '反轉換・看到 e⁻ᵃˢ 延遲平移',
              linkHighlightFrom: 1,
              items: [
                {
                  kind: 'formula',
                  latex: 'e^{-as}F(s)',
                  linkedSplit: { prefix: '', target: 'e^{-as}', suffix: 'F(s)' },
                },
                { kind: 'arrow', label: '抓出 a', width: 52 },
                { kind: 'formula', latex: 'f(t)' },
                { kind: 'arrow', label: 't→t−a', width: 52 },
                { kind: 'formula', latex: 'f(t-a)u(t-a)' },
              ],
            },
          ]}
        />
      );

    case 'f4-5-mult-t':
      return (
        <CumulativeTransformTracks
          tracks={[
            {
              label: '課堂特例・S.H.M 受迫共振必用',
              items: [
                { kind: 'formula', latex: '\\mathcal{L}\\{t\\sin kt\\}' },
                { kind: 'arrow', label: '−d/ds', width: 52 },
                { kind: 'formula', latex: '-\\frac{d}{ds}\\frac{k}{s^2+k^2}' },
                { kind: 'arrow', label: '化簡', width: 46 },
                { kind: 'formula', latex: '\\frac{2ks}{(s^2+k^2)^2}' },
              ],
            },
          ]}
        />
      );

    case 'f4-5-div-t':
      return (
        <PairedHairlineFormulas
          lead="看長相選左路或右路速算反轉換："
          leftLabel="左路積分降次"
          leftLatex="\frac{2s}{(s^2+4)^2}"
          rightLabel="右路微分消 ln"
          rightLatex="\ln\!\frac{s+1}{s+2}"
        />
      );

    case 'f5-4-complex-fs':
      return (
        <PairedHairlineFormulas
          lead="正負號方向記清楚，係數是整週期倒數："
          leftLabel="展開式（正號）"
          leftLatex="e^{+i\frac{n\pi}{p}x}"
          rightLabel="求 cₙ（負號）"
          rightLatex="\frac{1}{2p}\!\int_{-p}^{p}\! f(x)e^{-i\frac{n\pi}{p}x}\,dx"
        />
      );

    case 'f5-5-fi':
      return (
        <CumulativeTransformTracks
          tracks={[
            {
              label: 'F.S 推到 F.I・令半週期 p → ∞',
              items: [
                { kind: 'formula', latex: '\\sum_{n=1}^{\\infty}' },
                { kind: 'arrow', label: 'p → ∞', width: 64 },
                { kind: 'formula', latex: '\\frac{1}{\\pi}\\int_0^{\\infty} d\\alpha' },
              ],
            },
            {
              label: '離散頻率轉成連續頻率',
              items: [
                { kind: 'formula', latex: '\\frac{n\\pi}{p}' },
                { kind: 'arrow', label: 'Δα → 0', width: 64 },
                { kind: 'formula', latex: '\\alpha' },
              ],
            },
          ]}
        />
      );

    case 'f5-6-time-shift':
      return (
        <CumulativeTransformTracks
          tracks={[
            {
              label: '左移範例・抓出 x₀ = -3 負負得正',
              linkHighlightFrom: 1,
              items: [
                {
                  kind: 'formula',
                  latex: 'e^{-5|x+3|}',
                  linkedSplit: { prefix: 'e^{-5|', target: 'x+3', suffix: '|}' },
                },
                { kind: 'arrow', label: '抓 x₀=−3', width: 62 },
                { kind: 'formula', latex: '\\frac{10}{25+\\omega^2}' },
                { kind: 'arrow', label: '×e^(−iωx₀)', width: 68 },
                { kind: 'formula', latex: '\\frac{10}{25+\\omega^2}e^{i3\\omega}' },
              ],
            },
          ]}
        />
      );

    case 'f5-6-modulation':
      return (
        <CumulativeTransformTracks
          tracks={[
            {
              label: '正轉換・蓋住複指數平移 ω',
              linkHighlightFrom: 1,
              items: [
                {
                  kind: 'formula',
                  latex: 'e^{i3x}e^{-2x}H(x)',
                  linkedSplit: { prefix: '', target: 'e^{i3x}', suffix: 'e^{-2x}H(x)' },
                },
                { kind: 'arrow', label: '蓋住 eⁱ³ˣ', width: 58 },
                { kind: 'formula', latex: '\\frac{1}{2+i\\omega}' },
                { kind: 'arrow', label: 'ω → ω−3', width: 58 },
                { kind: 'formula', latex: '\\frac{1}{2+i(\\omega-3)}' },
              ],
            },
            {
              label: '反轉換・遇二次分母立刻配方',
              items: [
                { kind: 'formula', latex: '\\omega^2 - 4\\omega + 13' },
                { kind: 'arrow', label: '配方', width: 54 },
                { kind: 'formula', latex: '(\\omega - 2)^2 + 3^2' },
                { kind: 'arrow', label: '反查', width: 54 },
                { kind: 'formula', latex: '\\frac{1}{6}e^{-3|x|}e^{i2x}' },
              ],
            },
          ]}
        />
      );

    case 'f5-6-duality':
      return (
        <CumulativeTransformTracks
          tracks={[
            {
              label: '先寫已知基底轉換',
              items: [
                { kind: 'formula', latex: 'e^{-2x}H(x)' },
                { kind: 'arrow', label: 'ℱ 轉換', width: 58 },
                { kind: 'formula', latex: '\\frac{1}{2+i\\omega}' },
              ],
            },
            {
              label: '套對偶：ω → x，x → −ω，外乘 2π',
              items: [
                { kind: 'formula', latex: '\\frac{1}{2+ix}' },
                { kind: 'arrow', label: '對偶 ×2π', width: 66 },
                { kind: 'formula', latex: '2\\pi e^{2\\omega}H(-\\omega)' },
              ],
            },
          ]}
        />
      );

    default:
      return (
        <p>
          <MathText text={formula.cue} />
        </p>
      );
  }
};
