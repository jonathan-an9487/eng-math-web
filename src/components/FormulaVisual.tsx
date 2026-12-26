import React from 'react';
import { FormulaVisualKind } from '../types/curriculum';

interface FormulaVisualProps {
  kind: FormulaVisualKind;
}

export const FormulaVisual: React.FC<FormulaVisualProps> = ({ kind }) => {
  return (
    <div className="rounded-[24px] bg-m3-surface-low p-5">

      {kind === 'ode-vs-pde' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl bg-m3-surface p-4 text-center">
            <div className="mb-1 text-xs font-medium text-m3-on-surface">ODE：單一自變數（單行道）</div>
            <svg viewBox="0 0 180 76" className="mx-auto h-16 w-44">
              <line x1="16" y1="62" x2="164" y2="62" stroke="var(--m3-muted)" strokeWidth="1.2" />
              <path d="M 22 52 Q 80 14, 156 30" fill="none" stroke="var(--m3-primary)" strokeWidth="2.2" />
              <line x1="58" y1="35" x2="112" y2="23" stroke="var(--m3-on-surface)" strokeWidth="1.5" strokeDasharray="3 2" />
              <circle cx="84" cy="29" r="3.5" fill="var(--m3-primary)" />
              <text x="116" y="21" fontSize="9.5" fill="var(--m3-on-surface)" fontFamily="monospace">dy/dx</text>
              <text x="158" y="72" fontSize="9" fill="var(--m3-muted)" fontFamily="monospace">x</text>
            </svg>
            <div className="text-[11px] text-m3-muted">只有 x 一個方向可變化</div>
          </div>
          <div className="rounded-2xl bg-m3-surface p-4 text-center">
            <div className="mb-1 text-xs font-medium text-m3-on-surface">PDE：多自變數（立體曲面）</div>
            <svg viewBox="0 0 180 76" className="mx-auto h-16 w-44">
              <path d="M 32 52 L 88 64 L 152 40 L 96 28 Z" fill="var(--m3-primary)" fillOpacity="0.14" stroke="var(--m3-primary)" strokeWidth="1.6" />
              <circle cx="92" cy="46" r="3.5" fill="var(--m3-primary)" />
              <line x1="92" y1="46" x2="132" y2="38" stroke="var(--m3-primary)" strokeWidth="1.8" />
              <line x1="92" y1="46" x2="64" y2="54" stroke="var(--m3-tertiary)" strokeWidth="1.8" />
              <text x="135" y="37" fontSize="9.5" fill="var(--m3-primary)" fontFamily="monospace">∂u/∂x</text>
              <text x="36" y="62" fontSize="9.5" fill="var(--m3-tertiary)" fontFamily="monospace">∂u/∂y</text>
            </svg>
            <div className="text-[11px] text-m3-muted">同時沿 x、y 多方向各自偏微</div>
          </div>
        </div>
      )}

      {kind === 'ivp-vs-bvp' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl bg-m3-surface p-4 text-center">
            <div className="mb-1 text-xs font-medium text-m3-primary">IVP：釘死「同一點」起跑</div>
            <svg viewBox="0 0 180 74" className="mx-auto h-16 w-44">
              <line x1="16" y1="60" x2="164" y2="60" stroke="var(--m3-muted)" strokeWidth="1.1" />
              <path d="M 36 46 C 72 16, 114 54, 156 20" fill="none" stroke="var(--m3-primary)" strokeWidth="2.2" />
              <circle cx="36" cy="46" r="4" fill="var(--m3-primary)" />
              <text x="36" y="70" textAnchor="middle" fontSize="9" fill="var(--m3-muted)" fontFamily="monospace">x₀</text>
              <text x="108" y="18" fontSize="9.5" fill="var(--m3-primary)" fontWeight="600">唯一軌跡</text>
            </svg>
            <div className="text-[11px] text-m3-muted">位置＋斜率鎖在同一點 → 必唯一</div>
          </div>
          <div className="rounded-2xl bg-m3-surface p-4 text-center">
            <div className="mb-1 text-xs font-medium text-m3-tertiary">BVP：釘住「兩端點」拉弦</div>
            <svg viewBox="0 0 180 74" className="mx-auto h-16 w-44">
              <line x1="16" y1="54" x2="164" y2="54" stroke="var(--m3-muted)" strokeWidth="1.1" />
              <path d="M 32 54 Q 90 12, 148 54" fill="none" stroke="var(--m3-primary)" strokeWidth="2" />
              <path d="M 32 54 Q 90 30, 148 54" fill="none" stroke="var(--m3-tertiary)" strokeWidth="1.5" strokeDasharray="3 2" />
              <path d="M 32 54 Q 90 42, 148 54" fill="none" stroke="var(--m3-muted)" strokeWidth="1.3" strokeDasharray="2 2" />
              <circle cx="32" cy="54" r="3.5" fill="var(--m3-on-surface)" />
              <circle cx="148" cy="54" r="3.5" fill="var(--m3-on-surface)" />
              <text x="32" y="68" textAnchor="middle" fontSize="9" fill="var(--m3-muted)" fontFamily="monospace">a</text>
              <text x="148" y="68" textAnchor="middle" fontSize="9" fill="var(--m3-muted)" fontFamily="monospace">b</text>
            </svg>
            <div className="text-[11px] text-m3-muted">可能多條弦通過（無限解）或無解</div>
          </div>
        </div>
      )}

      {kind === 'first-shift' && (
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <div className="flex-1 rounded-2xl bg-m3-surface p-3.5 text-center">
            <div className="mb-1 text-xs font-medium text-m3-on-surface">時域乘上阻尼 e^(at)</div>
            <svg viewBox="0 0 160 64" className="mx-auto h-14 w-36">
              <line x1="12" y1="36" x2="150" y2="36" stroke="var(--m3-muted)" strokeWidth="1" />
              <path d="M 16 12 Q 72 24, 148 33" fill="none" stroke="var(--m3-muted)" strokeWidth="1.1" strokeDasharray="3 2" />
              <path d="M 16 14 C 28 14, 34 54, 48 52 C 62 50, 68 22, 82 24 C 96 26, 104 44, 118 42 C 130 40, 138 34, 148 36" fill="none" stroke="var(--m3-primary)" strokeWidth="2" />
            </svg>
          </div>
          <div className="font-mono text-xs font-medium text-m3-primary">ℒ 轉換 ⟶</div>
          <div className="flex-1 rounded-2xl bg-m3-surface p-3.5 text-center">
            <div className="mb-1 text-xs font-medium text-m3-on-surface">s 域整體平移 s → s - a</div>
            <svg viewBox="0 0 160 64" className="mx-auto h-14 w-36">
              <line x1="12" y1="52" x2="150" y2="52" stroke="var(--m3-muted)" strokeWidth="1" />
              <path d="M 28 52 Q 56 12, 84 52" fill="none" stroke="var(--m3-outline-variant)" strokeWidth="1.6" strokeDasharray="3 2" />
              <path d="M 68 52 Q 96 12, 124 52" fill="none" stroke="var(--m3-primary)" strokeWidth="2.2" />
              <line x1="58" y1="26" x2="90" y2="26" stroke="var(--m3-tertiary)" strokeWidth="1.5" />
              <text x="74" y="21" textAnchor="middle" fontSize="9.5" fill="var(--m3-tertiary)" fontWeight="600">+a</text>
            </svg>
          </div>
        </div>
      )}

      {kind === 'orthogonal-waves' && (
        <div className="text-center">
          <div className="mb-1.5 text-xs font-medium text-m3-on-surface">
            直覺看「正交」：cos(x)·cos(2x) 在 [-π, π] 上正負面積精準抵消為 0
          </div>
          <svg viewBox="0 0 360 94" className="mx-auto w-full max-w-md" aria-label="正交波形面積抵消圖">
            <line x1="24" y1="48" x2="336" y2="48" stroke="var(--m3-muted)" strokeWidth="1.1" />
            <line x1="180" y1="10" x2="180" y2="86" stroke="var(--m3-outline-variant)" strokeWidth="1" strokeDasharray="3 3" />
            <path d="M 28 48 Q 52 80, 76 48 Z" fill="var(--m3-tertiary)" fillOpacity="0.24" />
            <path d="M 76 48 Q 104 20, 130 48 Z" fill="var(--m3-primary)" fillOpacity="0.24" />
            <path d="M 130 48 Q 155 74, 180 48 Z" fill="var(--m3-tertiary)" fillOpacity="0.24" />
            <path d="M 180 48 Q 205 22, 230 48 Z" fill="var(--m3-primary)" fillOpacity="0.24" />
            <path d="M 230 48 Q 256 76, 284 48 Z" fill="var(--m3-tertiary)" fillOpacity="0.24" />
            <path d="M 284 48 Q 308 18, 332 48 Z" fill="var(--m3-primary)" fillOpacity="0.24" />
            <path
              d="M 28 48 Q 52 80, 76 48 Q 104 20, 130 48 Q 155 74, 180 48 Q 205 22, 230 48 Q 256 76, 284 48 Q 308 18, 332 48"
              fill="none"
              stroke="var(--m3-on-surface)"
              strokeWidth="1.5"
            />
            <text x="104" y="42" textAnchor="middle" fontSize="10" fill="var(--m3-primary)" fontWeight="600">+</text>
            <text x="52" y="61" textAnchor="middle" fontSize="10" fill="var(--m3-tertiary)" fontWeight="600">-</text>
            <text x="205" y="42" textAnchor="middle" fontSize="10" fill="var(--m3-primary)" fontWeight="600">+</text>
            <text x="256" y="61" textAnchor="middle" fontSize="10" fill="var(--m3-tertiary)" fontWeight="600">-</text>
          </svg>
          <div className="text-[11px] text-m3-muted">
            正面積總和 ＝ 負面積總和 → 內積積分必為 0（像垂直向量互不干擾）
          </div>
        </div>
      )}

      {kind === 'even-odd-symmetry' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl bg-m3-surface p-4 text-center">
            <div className="mb-1 text-xs font-medium text-m3-primary">偶函數：左右鏡像（面積加倍）</div>
            <svg viewBox="0 0 180 72" className="mx-auto h-16 w-44">
              <line x1="16" y1="58" x2="164" y2="58" stroke="var(--m3-muted)" strokeWidth="1.1" />
              <line x1="90" y1="10" x2="90" y2="64" stroke="var(--m3-muted)" strokeWidth="1" strokeDasharray="3 2" />
              <path d="M 32 58 L 32 22 Q 90 56, 148 22 L 148 58 Z" fill="var(--m3-primary)" fillOpacity="0.18" />
              <path d="M 32 22 Q 90 56, 148 22" fill="none" stroke="var(--m3-primary)" strokeWidth="2.2" />
              <text x="58" y="49" fontSize="10" fill="var(--m3-primary)" fontWeight="600">+</text>
              <text x="118" y="49" fontSize="10" fill="var(--m3-primary)" fontWeight="600">+</text>
            </svg>
            <div className="text-[11px] text-m3-muted">只算右半 [0, a] 再乘 2 即可</div>
          </div>
          <div className="rounded-2xl bg-m3-surface p-4 text-center">
            <div className="mb-1 text-xs font-medium text-m3-tertiary">奇函數：原點對稱（正負抵消）</div>
            <svg viewBox="0 0 180 72" className="mx-auto h-16 w-44">
              <line x1="16" y1="38" x2="164" y2="38" stroke="var(--m3-muted)" strokeWidth="1.1" />
              <line x1="90" y1="8" x2="90" y2="66" stroke="var(--m3-muted)" strokeWidth="1" strokeDasharray="3 2" />
              <path d="M 32 38 L 32 60 L 90 38 Z" fill="var(--m3-tertiary)" fillOpacity="0.22" />
              <path d="M 90 38 L 148 16 L 148 38 Z" fill="var(--m3-primary)" fillOpacity="0.22" />
              <line x1="32" y1="60" x2="148" y2="16" stroke="var(--m3-on-surface)" strokeWidth="2" />
              <text x="52" y="49" fontSize="10" fill="var(--m3-tertiary)" fontWeight="600">-</text>
              <text x="128" y="34" fontSize="10" fill="var(--m3-primary)" fontWeight="600">+</text>
            </svg>
            <div className="text-[11px] text-m3-muted">左右一正一負剛好抵消 = 0</div>
          </div>
        </div>
      )}

      {kind === 'fs-to-fi' && (
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <div className="flex-1 rounded-2xl bg-m3-surface p-3.5 text-center">
            <div className="mb-1 text-xs font-medium text-m3-on-surface">傅立葉級數 F.S（離散頻率）</div>
            <svg viewBox="0 0 160 62" className="mx-auto h-14 w-36">
              <line x1="12" y1="52" x2="148" y2="52" stroke="var(--m3-muted)" strokeWidth="1.1" />
              {[24, 42, 60, 78, 96, 114, 132].map((x, idx) => {
                const h = [36, 30, 22, 16, 11, 8, 5][idx];
                return (
                  <g key={x}>
                    <line x1={x} y1="52" x2={x} y2={52 - h} stroke="var(--m3-tertiary)" strokeWidth="2.4" />
                    <circle cx={x} cy={52 - h} r="2.2" fill="var(--m3-tertiary)" />
                  </g>
                );
              })}
              <text x="51" y="60" textAnchor="middle" fontSize="8.5" fill="var(--m3-muted)" fontFamily="monospace">Δα = π/p</text>
            </svg>
          </div>
          <div className="text-center font-mono text-[11px] font-medium text-m3-primary">
            <div>p → ∞</div>
            <div>Δα → 0 ⟶</div>
          </div>
          <div className="flex-1 rounded-2xl bg-m3-surface p-3.5 text-center">
            <div className="mb-1 text-xs font-medium text-m3-on-surface">傅立葉積分 F.I（連續頻譜）</div>
            <svg viewBox="0 0 160 62" className="mx-auto h-14 w-36">
              <line x1="12" y1="52" x2="148" y2="52" stroke="var(--m3-muted)" strokeWidth="1.1" />
              <path d="M 18 52 L 18 16 Q 60 18, 100 42 T 144 50 L 144 52 Z" fill="var(--m3-primary)" fillOpacity="0.18" />
              <path d="M 18 16 Q 60 18, 100 42 T 144 50" fill="none" stroke="var(--m3-primary)" strokeWidth="2.2" />
              <text x="144" y="60" textAnchor="end" fontSize="8.5" fill="var(--m3-muted)" fontFamily="monospace">連續 α</text>
            </svg>
          </div>
        </div>
      )}
    </div>
  );
};
