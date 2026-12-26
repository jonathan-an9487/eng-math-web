import React from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import { MathFormula } from './MathBlock';

/**
 * Ultra-minimal Material 3 reproduction of the Modeling Cycle & S.H.M. diagram
 * from handwritten note IMG_3827 (9/16 p.1).
 */
export const ModelingCycleDiagram: React.FC = () => {
  return (
    <div className="divide-y divide-m3-outline-variant/60">
      {/* Diagram 1: General Engineering Math Modeling Cycle */}
      <section id="modeling-cycle" className="scroll-mt-24 py-8 first:pt-2">
        <h2 className="text-[1.35rem] font-medium tracking-tight text-m3-on-surface">
          工程數學建模與修正循環表
        </h2>

        <div className="mt-5 rounded-[24px] bg-m3-surface-low p-5 sm:p-7">
          <div className="mx-auto grid max-w-2xl grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-5">
            {/* STEP 2 */}
            <div className="rounded-2xl bg-m3-surface px-4 py-3.5 text-center shadow-m3-soft">
              <div className="font-mono text-[10px] font-medium text-m3-primary">STEP 2</div>
              <div className="mt-0.5 text-base font-medium text-m3-on-surface sm:text-lg">
                數學模型
              </div>
              <div className="mt-0.5 text-[11px] text-m3-muted">列出微分方程</div>
            </div>

            {/* Top Arrow */}
            <div className="flex flex-col items-center justify-center text-m3-primary">
              <span className="mb-1 whitespace-nowrap rounded-full bg-m3-secondary-container px-2.5 py-0.5 text-xs font-medium text-m3-on-secondary-container">
                工程數學
              </span>
              <ArrowRight className="h-5 w-5" />
            </div>

            {/* STEP 3 */}
            <div className="rounded-2xl bg-m3-surface px-4 py-3.5 text-center shadow-m3-soft">
              <div className="font-mono text-[10px] font-medium text-m3-primary">STEP 3</div>
              <div className="mt-0.5 text-base font-medium text-m3-on-surface sm:text-lg">
                數學解
              </div>
              <div className="mt-0.5 text-[11px] text-m3-muted">求出解析解</div>
            </div>

            {/* Left Up Arrow */}
            <div className="flex items-center justify-center gap-1.5 py-2 text-m3-primary">
              <ArrowUp className="h-4 w-4" />
              <span className="rounded-full bg-m3-surface-container px-2.5 py-0.5 text-xs font-medium text-m3-on-surface-variant">
                建立／修正
              </span>
            </div>

            <div />

            {/* Right Down Arrow */}
            <div className="flex items-center justify-center gap-1.5 py-2 text-m3-muted">
              <ArrowDown className="h-4 w-4" />
              <span className="rounded-full bg-m3-surface-container px-2.5 py-0.5 text-xs font-medium text-m3-on-surface-variant">
                電腦模擬
              </span>
            </div>

            {/* STEP 1 */}
            <div className="rounded-2xl border border-m3-primary/35 bg-m3-surface px-4 py-3.5 text-center shadow-m3-soft">
              <div className="font-mono text-[10px] font-medium text-m3-muted">STEP 1</div>
              <div className="mt-0.5 text-base font-medium text-m3-on-surface sm:text-lg">
                實際現象
              </div>
              <div className="mt-0.5 text-[11px] text-m3-muted">真實物理／工程系統</div>
            </div>

            {/* Bottom Arrow */}
            <div className="flex flex-col items-center justify-center text-m3-error">
              <ArrowLeft className="h-5 w-5" />
              <span className="mt-1 whitespace-nowrap rounded-full bg-m3-error-container px-2.5 py-0.5 text-xs font-medium text-m3-error">
                有誤差 → 回頭修正
              </span>
            </div>

            {/* STEP 4 */}
            <div className="rounded-2xl bg-m3-surface px-4 py-3.5 text-center shadow-m3-soft">
              <div className="font-mono text-[10px] font-medium text-m3-muted">STEP 4</div>
              <div className="mt-0.5 text-base font-medium text-m3-on-surface sm:text-lg">
                模擬結果
              </div>
              <div className="mt-0.5 text-[11px] text-m3-muted">比對實驗數據</div>
            </div>
          </div>
        </div>

        <div className="mt-3 text-right font-mono text-[11px] text-m3-muted">(9/16 p.1)</div>
      </section>

      {/* Diagram 2: S.H.M. Cycle */}
      <section id="shm-cycle" className="scroll-mt-24 py-8 last:pb-4">
        <h2 className="text-[1.35rem] font-medium tracking-tight text-m3-on-surface">
          S.H.M（簡諧振盪）建模循環實例
        </h2>

        <div className="mt-5 rounded-[24px] bg-m3-surface-low p-5 sm:p-7">
          <div className="mx-auto grid max-w-2xl grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-5">
            <div className="rounded-2xl bg-m3-surface px-3 py-3 text-center shadow-m3-soft">
              <MathFormula latex="F = ma = -kx" display />
              <MathFormula latex="m\frac{d^2 x}{dt^2} + kx = 0" display />
            </div>

            <div className="flex flex-col items-center text-center text-m3-primary">
              <span className="text-[11px] font-medium">二階常微分方程式</span>
              <span className="text-[10px] text-m3-muted">（猜解）</span>
              <ArrowRight className="mt-1 h-5 w-5" />
            </div>

            <div className="rounded-2xl bg-m3-surface px-3 py-3 text-center shadow-m3-soft">
              <MathFormula latex="x(t) = A\cos\omega t" display />
              <MathFormula latex="\omega = \sqrt{\frac{k}{m}}" display />
            </div>

            <div className="flex justify-center py-1 text-m3-primary">
              <ArrowUp className="h-4 w-4" />
            </div>
            <div />
            <div className="flex justify-center py-1 text-m3-muted">
              <ArrowDown className="h-4 w-4" />
            </div>

            <div className="rounded-2xl border border-m3-primary/30 bg-m3-surface px-4 py-4 text-center shadow-m3-soft">
              <div className="text-base font-medium text-m3-on-surface">S.H.M 振盪問題</div>
              <div className="mt-1 text-[11px] text-m3-muted">彈簧質量系統</div>
            </div>

            <div className="flex flex-col items-center text-center text-[11px]">
              <span className="font-medium text-m3-primary">完全正確：不修正</span>
              <ArrowLeft className="my-0.5 h-4 w-4 text-m3-muted" />
              <span className="font-medium text-m3-error">有誤差：回頭修正</span>
            </div>

            <div className="rounded-2xl bg-m3-surface px-3 py-2.5 text-center shadow-m3-soft">
              <svg viewBox="0 0 160 64" className="mx-auto h-14 w-36" aria-label="簡諧振盪模擬波形">
                <line x1="12" y1="34" x2="150" y2="34" stroke="var(--m3-muted)" strokeWidth="1.2" />
                <line x1="16" y1="8" x2="16" y2="58" stroke="var(--m3-muted)" strokeWidth="1.2" />
                <path
                  d="M 16 14 C 30 14, 38 54, 54 54 C 70 54, 78 14, 94 14 C 110 14, 118 54, 134 54 C 140 54, 145 46, 148 38"
                  fill="none"
                  stroke="var(--m3-primary)"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
              <div className="font-mono text-[10px] font-medium text-m3-muted">模擬波形 x(t)</div>
            </div>
          </div>
        </div>

        <div className="mt-3 text-right font-mono text-[11px] text-m3-muted">(9/16 p.1)</div>
      </section>
    </div>
  );
};
