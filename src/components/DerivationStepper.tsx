import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Eye, RotateCcw } from 'lucide-react';
import { DerivationUnit } from '../types/curriculum';
import { MathFormula, MathText } from './MathBlock';

interface DerivationStepperProps {
  units: DerivationUnit[];
}

export function cleanExampleTitle(title: string): string {
  return title.replace(
    /^(課堂經典母題\s*\d*|課堂母題\s*\d*|課堂原題\s*\d*|課堂例題|課堂習題|課堂範例實戰|課堂範例判別|課堂練習)\s*(?:（[^）]*）)?\s*[:：]\s*/,
    ''
  );
}

function extractNoteRef(subtitle: string): { desc: string; noteRef?: string } {
  const m = subtitle.match(/^對應(?:課堂)?筆記?\s*([^：:]+)[：:]\s*(.*)$/);
  if (m) {
    return {
      noteRef: m[1].trim().replace(/\bP\./g, 'p.'),
      desc: m[2].trim(),
    };
  }
  const m2 = subtitle.match(/^對應(?:課堂)?筆記?\s*(.+)$/);
  if (m2) {
    return {
      noteRef: m2[1].trim().replace(/\bP\./g, 'p.'),
      desc: '',
    };
  }
  return { desc: subtitle };
}

const SingleExampleItem: React.FC<{ unit: DerivationUnit; index: number }> = ({
  unit,
  index,
}) => {
  const [visibleCount, setVisibleCount] = useState(1);

  useEffect(() => {
    setVisibleCount(1);
  }, [unit.id]);

  const totalSteps = unit.steps.length;
  const allRevealed = visibleCount >= totalSteps;
  const { desc, noteRef } = extractNoteRef(unit.subtitle);

  return (
    <section
      id={unit.id}
      className="scroll-mt-24 py-9 first:pt-2 last:pb-4"
    >
      {/* Header + Minimal Step Controls */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div className="min-w-0">
          <div className="font-mono text-[11px] font-medium text-m3-primary">
            例題 {String(index + 1).padStart(2, '0')}
          </div>
          <h3 className="mt-1 text-[1.25rem] font-medium tracking-tight text-m3-on-surface">
            {cleanExampleTitle(unit.title)}
          </h3>
          {desc && (
            <p className="mt-1 text-[14.5px] leading-relaxed text-m3-on-surface-variant">
              {desc}
            </p>
          )}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
          <button
            onClick={() => setVisibleCount((c) => Math.max(1, c - 1))}
            disabled={visibleCount <= 1}
            className="m3-btn-outlined inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium disabled:opacity-35"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            上一步
          </button>
          <button
            onClick={() => setVisibleCount((c) => Math.min(totalSteps, c + 1))}
            disabled={allRevealed}
            className="m3-btn-tonal inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-medium disabled:opacity-35"
          >
            下一步 ({visibleCount}/{totalSteps})
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => setVisibleCount(allRevealed ? 1 : totalSteps)}
            className="m3-btn-outlined inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium"
          >
            {allRevealed ? (
              <>
                <RotateCcw className="h-3.5 w-3.5" />
                重來
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5" />
                全展開
              </>
            )}
          </button>
        </div>
      </div>

      {/* Problem Statement */}
      {unit.promptLatex && (
        <div className="mt-4 rounded-[20px] bg-m3-surface-low px-5 py-4 text-center">
          <MathFormula latex={unit.promptLatex} display />
        </div>
      )}

      {/* Clean Progressive Steps */}
      <ol className="mt-5 space-y-5 border-l-2 border-m3-outline-variant/70 pl-5">
        {unit.steps.slice(0, visibleCount).map((step, idx) => (
          <li key={idx}>
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-xs font-medium text-m3-primary">
                STEP {String(idx + 1).padStart(2, '0')}
              </span>
              <h4 className="text-[15px] font-medium text-m3-on-surface">
                {step.title}
              </h4>
            </div>
            <p className="mt-1 text-[14.5px] leading-7 text-m3-on-surface-variant">
              <MathText text={step.explanation} />
            </p>
            {step.latex && (
              <div className="mt-2.5 overflow-x-auto rounded-2xl bg-m3-surface-low px-4 py-3">
                <MathFormula latex={step.latex} display />
              </div>
            )}
            {step.tip && (
              <p className="mt-2 text-[13.5px] leading-relaxed text-m3-muted">
                <span className="mr-1.5 font-medium text-m3-tertiary">提示</span>
                <MathText text={step.tip} />
              </p>
            )}
          </li>
        ))}
      </ol>

      {!allRevealed && (
        <button
          onClick={() => setVisibleCount((c) => Math.min(totalSteps, c + 1))}
          className="mt-5 flex w-full items-center justify-center rounded-full border border-dashed border-m3-outline-variant bg-m3-surface-low/60 py-2.5 text-xs font-medium text-m3-primary transition hover:border-m3-primary hover:bg-m3-secondary-container/40 sm:text-sm"
        >
          點擊展開 STEP {String(visibleCount + 1).padStart(2, '0')} →
        </button>
      )}

      {/* Final Answer */}
      {allRevealed && (
        <div className="mt-6 rounded-2xl bg-m3-secondary-container/50 px-5 py-4">
          <div className="mb-1 font-mono text-[11px] font-medium text-m3-primary">
            最終解答
          </div>
          <MathFormula latex={unit.finalLatex} display />
        </div>
      )}

      {noteRef && (
        <div className="mt-3 text-right font-mono text-[11px] text-m3-muted">
          ({noteRef})
        </div>
      )}
    </section>
  );
};

export const DerivationStepper: React.FC<DerivationStepperProps> = ({ units }) => {
  if (units.length === 0) return null;

  return (
    <div className="divide-y divide-m3-outline-variant/60">
      {units.map((unit, idx) => (
        <SingleExampleItem key={unit.id} unit={unit} index={idx} />
      ))}
    </div>
  );
};
