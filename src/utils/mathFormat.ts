/**
 * Exact rational arithmetic and clean LaTeX formatting utilities
 * for procedural Engineering Mathematics problem generation.
 */

export interface Frac {
  n: number;
  d: number;
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0 ? 1 : x;
}

export function makeFrac(n: number, d: number = 1): Frac {
  if (d === 0) throw new Error('Division by zero in makeFrac');
  if (n === 0) return { n: 0, d: 1 };
  const sign = d < 0 ? -1 : 1;
  const g = gcd(n, d);
  return { n: (sign * n) / g, d: Math.abs(d) / g };
}

export function fracToLatex(f: Frac, options?: { showPlus?: boolean; omitOne?: boolean }): string {
  const { showPlus = false, omitOne = false } = options ?? {};
  if (f.n === 0) return '0';
  const isNeg = f.n < 0;
  const absN = Math.abs(f.n);
  const sign = isNeg ? '-' : showPlus ? '+' : '';
  if (f.d === 1) {
    if (omitOne && absN === 1) return sign;
    return `${sign}${absN}`;
  }
  return `${sign}\\frac{${absN}}{${f.d}}`;
}

export function factorial(n: number): number {
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

/** Formats a linear factor like (s - 2), (s + 3), or s */
export function linearFactor(varName: string, root: number): string {
  if (root === 0) return varName;
  if (root > 0) return `(${varName} - ${root})`;
  return `(${varName} + ${Math.abs(root)})`;
}

/** Formats s - a without outer parentheses, e.g., s - 2, s + 3, s */
export function shiftedVar(varName: string, shift: number): string {
  if (shift === 0) return varName;
  if (shift > 0) return `${varName} - ${shift}`;
  return `${varName} + ${Math.abs(shift)}`;
}

/** Formats a term inside a sum: { coef, body } where coef is integer or Frac */
export interface LatexTerm {
  coef: number | Frac;
  /** Variable/function part, e.g. 'e^{2t}', 't', '\\cos 3t', or '' for constant */
  body: string;
}

export function formatLinearCombination(terms: LatexTerm[]): string {
  const parts: string[] = [];

  for (const t of terms) {
    const f = typeof t.coef === 'number' ? makeFrac(t.coef, 1) : makeFrac(t.coef.n, t.coef.d);
    if (f.n === 0) continue;

    const isFirst = parts.length === 0;
    const isNeg = f.n < 0;
    const absF = { n: Math.abs(f.n), d: f.d };
    const signStr = isFirst ? (isNeg ? '-' : '') : isNeg ? ' - ' : ' + ';

    if (!t.body) {
      parts.push(`${signStr}${fracToLatex(absF)}`);
    } else if (absF.d === 1 && absF.n === 1) {
      parts.push(`${signStr}${t.body}`);
    } else {
      parts.push(`${signStr}${fracToLatex(absF)}${t.body}`);
    }
  }

  return parts.length === 0 ? '0' : parts.join('');
}

/** Formats exponential e^{at} cleanly */
export function expTerm(a: number, variable: string = 't'): string {
  if (a === 0) return '';
  if (a === 1) return `e^{${variable}}`;
  if (a === -1) return `e^{-${variable}}`;
  return `e^{${a}${variable}}`;
}

/** Formats trig \sin(kt) or \cos(kt) cleanly */
export function trigTerm(fn: 'sin' | 'cos' | 'sinh' | 'cosh', k: number, variable: string = 't'): string {
  if (k === 1) return `\\${fn} ${variable}`;
  return `\\${fn} ${k}${variable}`;
}

export function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function pickDistinct<T>(arr: readonly T[], count: number): T[] {
  const copy = [...arr];
  const out: T[] = [];
  while (out.length < count && copy.length > 0) {
    const idx = Math.floor(Math.random() * copy.length);
    out.push(copy.splice(idx, 1)[0]);
  }
  return out;
}
