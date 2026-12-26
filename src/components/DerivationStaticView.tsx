import React from 'react';
import { DerivationUnit } from '../types/curriculum';
import { MathFormula, MathText } from './MathBlock';

interface DerivationStaticViewProps {
  units: DerivationUnit[];
}

export function cleanDerivationTitle(title: string): string {
  return title.replace(
    /^(課堂推導|課堂證明|課堂解析|課堂脈絡|課堂對照|課堂統整|課堂觀念|課堂整理|課堂定型 SOP|課堂重點|課堂邏輯)[:：]\s*/,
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
  return { desc: subtitle };
}

/**
 * Clean boxless editorial derivation view (all steps shown directly).
 */
export const DerivationStaticView: React.FC<DerivationStaticViewProps> = ({ units }) => {
  if (units.length === 0) return null;

  return (
    <div className="divide-y divide-m3-outline-variant/60">
      {units.map((unit) => {
        const { desc, noteRef } = extractNoteRef(unit.subtitle);

        return (
          <section
            key={unit.id}
            id={unit.id}
            className="scroll-mt-24 py-8 first:pt-2 last:pb-4"
          >
            <h3 className="text-[1.25rem] font-medium tracking-tight text-m3-on-surface">
              {cleanDerivationTitle(unit.title)}
            </h3>
            {desc && (
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-m3-on-surface-variant">
                {desc}
              </p>
            )}

            {unit.promptLatex && (
              <div className="mt-4 rounded-2xl bg-m3-surface-low px-5 py-4 text-center">
                <div className="mb-1 text-left font-mono text-[11px] font-medium text-m3-primary">
                  出發式
                </div>
                <MathFormula latex={unit.promptLatex} display />
              </div>
            )}

            {/* Minimal vertical hairline step flow */}
            <ol className="mt-5 space-y-5 border-l-2 border-m3-outline-variant/70 pl-5">
              {unit.steps.map((step, idx) => (
                <li key={idx}>
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-xs font-medium text-m3-primary">
                      {String(idx + 1).padStart(2, '0')}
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

            {/* Clean Tonal Conclusion */}
            <div className="mt-6 rounded-2xl bg-m3-secondary-container/45 px-5 py-4">
              <div className="mb-1 font-mono text-[11px] font-medium text-m3-primary">
                推導結論
              </div>
              <MathFormula latex={unit.finalLatex} display />
            </div>

            {noteRef && (
              <div className="mt-3 text-right font-mono text-[11px] text-m3-muted">
                ({noteRef})
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
};
