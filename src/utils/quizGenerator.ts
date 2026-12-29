import { ChapterModule } from '../types/curriculum';
import {
  expTerm,
  factorial,
  formatLinearCombination,
  fracToLatex,
  linearFactor,
  makeFrac,
  pick,
  pickDistinct,
  shiftedVar,
  trigTerm,
} from './mathFormat';

export type QuizChapterKey = 'ch2' | 'ch3' | 'ch4' | 'ch5';

export interface QuizStep {
  title: string;
  explanation: string;
  latex?: string;
}

export interface QuizProblem {
  id: string;
  templateId: string;
  chapterKey: QuizChapterKey;
  chapterLabel: string;
  topicTag: string;
  sourceStyle: string;
  isExamStyle?: boolean;
  promptText: string;
  promptLatex: string;
  hint: string;
  steps: QuizStep[];
  answerLatex: string;
}

export interface QuizTemplateMeta {
  id: string;
  chapterKey: QuizChapterKey;
  label: string;
  isExamStyle?: boolean;
  isFbHomework?: boolean;
  generate: () => QuizProblem;
}

let uidCounter = 1;
function nextUid(prefix: string): string {
  uidCounter += 1;
  return `${prefix}-${Date.now()}-${uidCounter}`;
}

/* ============================================================================
 * CH.04 — LAPLACE TRANSFORM & INVERSE & IVP (12-9.pdf P.8 & IMG_3908.jpg Style)
 * ========================================================================== */

function genLaplaceFirstShiftPoly(): QuizProblem {
  const n = pick([2, 3, 4, 5]);
  const a = pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]);
  const fact = factorial(n);
  const shifted = shiftedVar('s', a);

  return {
    id: nextUid('lap-shift-poly'),
    templateId: 'laplace-first-shift-poly',
    chapterKey: 'ch4',
    chapterLabel: 'Ch.04 Laplace 轉換',
    topicTag: '4.3 第一平移定理',
    sourceStyle: '仿 12-9.pdf p.8 Q1',
    isExamStyle: true,
    promptText: '求下列函數之 Laplace 轉換：',
    promptLatex: `\\mathcal{L}\\left\\{t^{${n}} ${expTerm(a)}\\right\\}`,
    hint: `先套用冪次公式 $\\mathcal{L}\\{t^n\\} = \\frac{n!}{s^{n+1}}$，再因乘上 $${expTerm(a)}$ 將所有的 $s$ 平移代換為 $${shifted}$。`,
    steps: [
      {
        title: '先求多項式基底轉換',
        explanation: `由基本轉換公式 $\\mathcal{L}\\{t^n\\} = \\frac{n!}{s^{n+1}}$，此處 $n = ${n}$：`,
        latex: `\\mathcal{L}\\{t^{${n}}\\} = \\frac{${n}!}{s^{${n + 1}}} = \\frac{${fact}}{s^{${n + 1}}}`,
      },
      {
        title: '套用第一平移定理',
        explanation: `時域乘上 $${expTerm(a)}$，對應 $s$ 域將 $s \\to ${shifted}$：`,
        latex: `\\mathcal{L}\\left\\{t^{${n}} ${expTerm(a)}\\right\\} = \\left.\\frac{${fact}}{s^{${n + 1}}}\\right|_{s \\to ${shifted}} = \\frac{${fact}}{(${shifted})^{${n + 1}}}`,
      },
    ],
    answerLatex: `\\frac{${fact}}{(${shifted})^{${n + 1}}}`,
  };
}

function genLaplaceFirstShiftTrig(): QuizProblem {
  const a = pick([-4, -3, -2, -1, 1, 2, 3, 4]);
  const k = pick([2, 3, 4, 5]);
  const fn = pick(['sin', 'cos'] as const);
  const shifted = shiftedVar('s', a);
  const baseNum = fn === 'sin' ? `${k}` : 's';
  const ansNum = fn === 'sin' ? `${k}` : shifted;

  return {
    id: nextUid('lap-shift-trig'),
    templateId: 'laplace-first-shift-trig',
    chapterKey: 'ch4',
    chapterLabel: 'Ch.04 Laplace 轉換',
    topicTag: '4.3 第一平移定理',
    sourceStyle: '仿課堂筆記 4.3 EX',
    isExamStyle: true,
    promptText: '求下列指數乘三角函數之 Laplace 轉換：',
    promptLatex: `\\mathcal{L}\\left\\{${expTerm(a)} ${trigTerm(fn, k)}\\right\\}`,
    hint: `先寫出 $\\mathcal{L}\\{${trigTerm(fn, k)}\\}$，再依第一平移定理把每個 $s$ 換成 $${shifted}$。`,
    steps: [
      {
        title: '先求三角函數基底轉換',
        explanation: `套用基本三角轉換公式（$k = ${k}$）：`,
        latex: `\\mathcal{L}\\{${trigTerm(fn, k)}\\} = \\frac{${baseNum}}{s^2 + ${k * k}}`,
      },
      {
        title: '執行第一平移代換',
        explanation: `因時域乘上 $${expTerm(a)}$，將分子與分母中所有 $s$ 改寫為 $${shifted}$：`,
        latex: `\\mathcal{L}\\left\\{${expTerm(a)} ${trigTerm(fn, k)}\\right\\} = \\frac{${ansNum}}{(${shifted})^2 + ${k * k}}`,
      },
    ],
    answerLatex: `\\frac{${ansNum}}{(${shifted})^2 + ${k * k}}`,
  };
}

function genLaplaceTTimesTrig(): QuizProblem {
  const k = pick([2, 3, 4, 5, 6]);
  const fn = pick(['sin', 'cos'] as const);
  const k2 = k * k;
  const isSin = fn === 'sin';
  const baseLatex = isSin ? `\\frac{${k}}{s^2 + ${k2}}` : `\\frac{s}{s^2 + ${k2}}`;
  const ansLatex = isSin
    ? `\\frac{${2 * k}s}{(s^2 + ${k2})^2}`
    : `\\frac{s^2 - ${k2}}{(s^2 + ${k2})^2}`;

  return {
    id: nextUid('lap-t-trig'),
    templateId: 'laplace-t-times-trig',
    chapterKey: 'ch4',
    chapterLabel: 'Ch.04 Laplace 轉換',
    topicTag: '4.5 轉換之微分（乘 t 性質）',
    sourceStyle: '仿 12-9.pdf p.8 Q2',
    isExamStyle: true,
    promptText: '利用乘 $t$ 微分性質求下列 Laplace 轉換：',
    promptLatex: `\\mathcal{L}\\left\\{t ${trigTerm(fn, k)}\\right\\}`,
    hint: '使用公式 $\\mathcal{L}\\{t f(t)\\} = -\\frac{d}{ds}F(s)$，微分完務必記得乘上最前面的負號！',
    steps: [
      {
        title: '套用乘 t 微分公式',
        explanation: `令 $f(t) = ${trigTerm(fn, k)}$，則 $F(s) = ${baseLatex}$，套用 $\\mathcal{L}\\{t f(t)\\} = -\\frac{d}{ds}F(s)$：`,
        latex: `\\mathcal{L}\\left\\{t ${trigTerm(fn, k)}\\right\\} = -\\frac{d}{ds}\\left(${baseLatex}\\right)`,
      },
      {
        title: '對 s 微分並處理外層負號',
        explanation: isSin
          ? `利用商的微分法則（或鏈鎖律），分子微分為 $0$，負負得正：`
          : `利用商的微分法則 $\\frac{1\\cdot(s^2+${k2}) - s(2s)}{(s^2+${k2})^2} = \\frac{${k2}-s^2}{(s^2+${k2})^2}$，再乘上外層負號翻轉符號：`,
        latex: isSin
          ? `-\\left(\\frac{-${k}\\cdot 2s}{(s^2 + ${k2})^2}\\right) = ${ansLatex}`
          : `-\\left(\\frac{${k2} - s^2}{(s^2 + ${k2})^2}\\right) = ${ansLatex}`,
      },
    ],
    answerLatex: ansLatex,
  };
}

function genIltPowerLinear(): QuizProblem {
  const m = pick([1, 2]);
  const n = pick([3, 4, 5]);
  const c1 = pick([1, 2, 3, 4]);
  const c2 = pick([-3, -2, -1, 1, 2, 3]);
  const num1 = c1 * factorial(m);
  const num2 = Math.abs(c2) * factorial(n);
  const sign2 = c2 < 0 ? '-' : '+';

  const promptFrac = `\\frac{${num1}}{s^{${m + 1}}} ${sign2} \\frac{${num2}}{s^{${n + 1}}}`;
  const ans = formatLinearCombination([
    { coef: c1, body: m === 1 ? 't' : `t^{${m}}` },
    { coef: c2, body: `t^{${n}}` },
  ]);

  return {
    id: nextUid('ilt-pow'),
    templateId: 'ilt-power-linear',
    chapterKey: 'ch4',
    chapterLabel: 'Ch.04 Laplace 轉換',
    topicTag: '4.2 反轉換配階乘',
    sourceStyle: '仿 IMG_3908.jpg 1a',
    isExamStyle: true,
    promptText: '求下列反 Laplace 轉換：',
    promptLatex: `\\mathcal{L}^{-1}\\left\\{${promptFrac}\\right\\}`,
    hint: '反查 $\\mathcal{L}^{-1}\\{\\frac{n!}{s^{n+1}}\\} = t^n$，先把分子拆成「常數 $\\times\\, n!$」。',
    steps: [
      {
        title: '將分子配成對應階乘',
        explanation: `分母分別是 $s^{${m + 1}}$（對應 $${m}! = ${factorial(m)}$）與 $s^{${n + 1}}$（對應 $${n}! = ${factorial(n)}$）：`,
        latex: `${promptFrac} = ${c1}\\cdot\\frac{${m}!}{s^{${m + 1}}} ${sign2} ${Math.abs(c2)}\\cdot\\frac{${n}!}{s^{${n + 1}}}`,
      },
      {
        title: '逐項取反轉換',
        explanation: '利用線性性質直接寫出對應的冪次多項式：',
        latex: `\\mathcal{L}^{-1}\\left\\{${promptFrac}\\right\\} = ${ans}`,
      },
    ],
    answerLatex: ans,
  };
}

function genIltCompleteSquare(): QuizProblem {
  const a = pick([-3, -2, -1, 1, 2, 3]);
  const k = pick([1, 2, 3, 4]);
  const r = pick([-3, -2, -1, 1, 2, 3]);
  const d = a + r * k;

  const numStr = formatLinearCombination([
    { coef: 1, body: 's' },
    { coef: d, body: '' },
  ]);
  const denomStr = formatLinearCombination([
    { coef: 1, body: 's^2' },
    { coef: 2 * a, body: 's' },
    { coef: a * a + k * k, body: '' },
  ]);
  const sPlusA = shiftedVar('s', -a); // (s + a) when a > 0
  const rk = r * k;
  const rkSign = rk >= 0 ? '+' : '-';
  const trigPart = formatLinearCombination([
    { coef: 1, body: trigTerm('cos', k) },
    { coef: r, body: trigTerm('sin', k) },
  ]);
  const ans = `${expTerm(-a)}\\left(${trigPart}\\right)`;

  return {
    id: nextUid('ilt-sq'),
    templateId: 'ilt-complete-square',
    chapterKey: 'ch4',
    chapterLabel: 'Ch.04 Laplace 轉換',
    topicTag: '4.3 配方法反轉換',
    sourceStyle: '仿 12-9.pdf p.8 Q3',
    isExamStyle: true,
    promptText: '利用配方法與第一平移定理，求下列反 Laplace 轉換：',
    promptLatex: `\\mathcal{L}^{-1}\\left\\{\\frac{${numStr}}{${denomStr}}\\right\\}`,
    hint: `先把分母配方成 $(${sPlusA})^2 + ${k * k}$，再強迫分子的 $s$ 湊出 $(${sPlusA})$，剩餘常數配成 $\\sin$ 的係數！`,
    steps: [
      {
        title: '分母配方',
        explanation: `將二次分母配成完全平方加平方項：`,
        latex: `${denomStr} = (${sPlusA})^2 + ${k}^2`,
      },
      {
        title: '分子湊項拆成 cos 與 sin',
        explanation: `將分子 $${numStr}$ 改寫為 $(${sPlusA}) ${rkSign} ${Math.abs(rk)}$，拆成兩項：`,
        latex: `\\frac{${numStr}}{(${sPlusA})^2 + ${k}^2} = \\frac{${sPlusA}}{(${sPlusA})^2 + ${k}^2} ${r >= 0 ? '+' : '-'} ${Math.abs(r) === 1 ? '' : Math.abs(r)}\\frac{${k}}{(${sPlusA})^2 + ${k}^2}`,
      },
      {
        title: '套用第一平移反轉換',
        explanation: `提出指數平移因子 $${expTerm(-a)}$，直接寫出結果：`,
        latex: `\\mathcal{L}^{-1}\\left\\{\\frac{${numStr}}{${denomStr}}\\right\\} = ${ans}`,
      },
    ],
    answerLatex: ans,
  };
}

function genIltPartialFractions3(): QuizProblem {
  const roots = pickDistinct([-3, -2, -1, 1, 2, 3, 4, 5, 6], 3).sort((x, y) => x - y);
  const [r1, r2, r3] = roots;
  const p = pick([1, 2]);
  const q = pick([-2, -1, 0, 1, 2]);

  const A = makeFrac(p * r1 + q, (r1 - r2) * (r1 - r3));
  const B = makeFrac(p * r2 + q, (r2 - r1) * (r2 - r3));
  const C = makeFrac(p * r3 + q, (r3 - r1) * (r3 - r2));

  const numStr = formatLinearCombination([
    { coef: p, body: 's' },
    { coef: q, body: '' },
  ]);
  const f1 = linearFactor('s', r1);
  const f2 = linearFactor('s', r2);
  const f3 = linearFactor('s', r3);

  const ans = formatLinearCombination([
    { coef: A, body: expTerm(r1) },
    { coef: B, body: expTerm(r2) },
    { coef: C, body: expTerm(r3) },
  ]);

  return {
    id: nextUid('ilt-pf3'),
    templateId: 'ilt-partial-fractions-3',
    chapterKey: 'ch4',
    chapterLabel: 'Ch.04 Laplace 轉換',
    topicTag: '4.2 三項部分分式（遮蓋法）',
    sourceStyle: '仿 IMG_3908.jpg 1b',
    isExamStyle: true,
    promptText: '利用部分分式展開求下列反 Laplace 轉換：',
    promptLatex: `\\mathcal{L}^{-1}\\left\\{\\frac{${numStr}}{${f1}${f2}${f3}}\\right\\}`,
    hint: `設為 $\\frac{A}{${f1}} + \\frac{B}{${f2}} + \\frac{C}{${f3}}$，用遮蓋法分別代入 $s = ${r1}, ${r2}, ${r3}$ 秒算係數！`,
    steps: [
      {
        title: '寫出部分分式結構',
        explanation: '三個分母皆為相異一次因式，展開為三項：',
        latex: `\\frac{${numStr}}{${f1}${f2}${f3}} = \\frac{A}{${f1}} + \\frac{B}{${f2}} + \\frac{C}{${f3}}`,
      },
      {
        title: '遮蓋法求 A, B, C',
        explanation: `分別令 $s = ${r1}$、$s = ${r2}$、$s = ${r3}$ 代入其餘因式：`,
        latex: `A = ${fracToLatex(A)}, \\quad B = ${fracToLatex(B)}, \\quad C = ${fracToLatex(C)}`,
      },
      {
        title: '逐項反轉換',
        explanation: '套用 $\\mathcal{L}^{-1}\\{\\frac{1}{s-a}\\} = e^{at}$ 得解：',
        latex: `\\mathcal{L}^{-1}\\left\\{\\frac{${numStr}}{${f1}${f2}${f3}}\\right\\} = ${ans}`,
      },
    ],
    answerLatex: ans,
  };
}

function genLaplaceIvpHomog(): QuizProblem {
  const isCoshVariant = Math.random() < 0.45;
  if (isCoshVariant) {
    const isHyp = Math.random() < 0.5;
    const useHalf = Math.random() < 0.4;
    const kStr = useHalf ? '\\frac{1}{2}' : String(pick([2, 3, 4]));
    const k2Str = useHalf ? '\\frac{1}{4}' : String(Number(kStr) * Number(kStr));
    const y0 = pick([4, 6, 8, 10, 12]);
    const sign = isHyp ? '-' : '+';
    const fnName = isHyp ? '\\cosh' : '\\cos';
    const arg = useHalf ? '\\frac{1}{2}t' : `${kStr}t`;

    return {
      id: nextUid('lap-ivp-h1'),
      templateId: 'laplace-ivp-homog',
      chapterKey: 'ch4',
      chapterLabel: 'Ch.04 Laplace 轉換',
      topicTag: '4.2 Laplace 解二階齊性 IVP',
      sourceStyle: '仿 IMG_3908.jpg 2a',
      isExamStyle: true,
      promptText: '利用 Laplace 轉換解下列初值問題 (IVP)：',
      promptLatex: `y'' ${sign} ${k2Str} y = 0, \\quad y(0) = ${y0}, \\; y'(0) = 0`,
      hint: `兩邊取 $\\mathcal{L}$，代換 $\\mathcal{L}\\{y''\\} = s^2 Y(s) - s y(0) - y'(0)$，整理成 $Y(s) = ${y0}\\frac{s}{s^2 ${sign} (${kStr})^2}$。`,
      steps: [
        {
          title: '兩邊取 Laplace 轉換',
          explanation: `代入初值 $y(0) = ${y0},\\; y'(0) = 0$：`,
          latex: `[s^2 Y(s) - ${y0}s - 0] ${sign} ${k2Str} Y(s) = 0`,
        },
        {
          title: '解出 Y(s)',
          explanation: '合併 $Y(s)$ 係數並移項整理：',
          latex: `\\left(s^2 ${sign} ${k2Str}\\right) Y(s) = ${y0}s \\implies Y(s) = ${y0}\\cdot\\frac{s}{s^2 ${sign} (${kStr})^2}`,
        },
        {
          title: '反轉換得解',
          explanation: isHyp
            ? '對照雙曲餘弦公式 $\\mathcal{L}^{-1}\\{\\frac{s}{s^2-k^2}\\} = \\cosh kt$：'
            : '對照餘弦公式 $\\mathcal{L}^{-1}\\{\\frac{s}{s^2+k^2}\\} = \\cos kt$：',
          latex: `y(t) = ${y0}${fnName} ${arg}`,
        },
      ],
      answerLatex: `y(t) = ${y0}${fnName} ${arg}`,
    };
  }

  // Distinct real roots homogeneous IVP (like 12-9.pdf P.8 Q4)
  const [r1, r2] = pickDistinct([-3, -2, -1, 1, 2, 3], 2).sort((a, b) => a - b);
  const c1 = pick([-3, -2, -1, 1, 2, 3]);
  const c2 = pick([-3, -2, -1, 1, 2, 3]);
  const p = -(r1 + r2);
  const q = r1 * r2;
  const y0 = c1 + c2;
  const dy0 = c1 * r1 + c2 * r2;

  const odeLhs = formatLinearCombination([
    { coef: 1, body: "y''" },
    { coef: p, body: "y'" },
    { coef: q, body: 'y' },
  ]);
  const rhsNum = formatLinearCombination([
    { coef: y0, body: 's' },
    { coef: dy0 + p * y0, body: '' },
  ]);
  const ans = formatLinearCombination([
    { coef: c1, body: expTerm(r1) },
    { coef: c2, body: expTerm(r2) },
  ]);

  return {
    id: nextUid('lap-ivp-h2'),
    templateId: 'laplace-ivp-homog',
    chapterKey: 'ch4',
    chapterLabel: 'Ch.04 Laplace 轉換',
    topicTag: '4.2 Laplace 解二階齊性 IVP',
    sourceStyle: '仿 12-9.pdf p.8 Q4',
    isExamStyle: true,
    promptText: '利用 Laplace 轉換解下列初值問題 (IVP)：',
    promptLatex: `${odeLhs} = 0, \\quad y(0) = ${y0}, \\; y'(0) = ${dy0}`,
    hint: `展開 $\\mathcal{L}\\{y''\\}$ 與 $\\mathcal{L}\\{y'\\}$ 並代入初值，將分母因式分解為 $${linearFactor('s', r1)}${linearFactor('s', r2)}$ 後做部分分式！`,
    steps: [
      {
        title: '兩邊取 Laplace 轉換並代入初值',
        explanation: `整理 $Y(s)$ 與常數移項，注意 $p y'$ 展開時的負負得正：`,
        latex: `${linearFactor('s', r1)}${linearFactor('s', r2)} Y(s) = ${rhsNum}`,
      },
      {
        title: '部分分式展開 Y(s)',
        explanation: `利用遮蓋法分別代入 $s = ${r1}$ 與 $s = ${r2}$：`,
        latex: `Y(s) = \\frac{${rhsNum}}{${linearFactor('s', r1)}${linearFactor('s', r2)}} = \\frac{${c1}}{${linearFactor('s', r1)}} + \\frac{${c2}}{${linearFactor('s', r2)}}`,
      },
      {
        title: '取反轉換得解',
        explanation: '逐項反查指數公式：',
        latex: `y(t) = ${ans}`,
      },
    ],
    answerLatex: `y(t) = ${ans}`,
  };
}

function genLaplaceIvpNonhomogPoly(): QuizProblem {
  // Backward constructed from y(t) = c1 e^{r1 t} + c2 e^{r2 t} + m t + b (exact IMG_3908.jpg 2b structure!)
  const [r1, r2] = pickDistinct([-2, -1, 1, 2, 3], 2).sort((a, b) => a - b);
  const c1 = pick([-2, -1, 1, 2]);
  const c2 = pick([-2, -1, 1, 2]);
  const m = pick([-2, -1, 1, 2]);
  const b = pick([-2, -1, 1, 2]);

  const p = -(r1 + r2);
  const q = r1 * r2;
  const y0 = c1 + c2 + b;
  const dy0 = c1 * r1 + c2 * r2 + m;

  const rhsSlope = q * m;
  const rhsConst = p * m + q * b;

  const odeLhs = formatLinearCombination([
    { coef: 1, body: "y''" },
    { coef: p, body: "y'" },
    { coef: q, body: 'y' },
  ]);
  const odeRhs = formatLinearCombination([
    { coef: rhsSlope, body: 't' },
    { coef: rhsConst, body: '' },
  ]);
  const initPoly = formatLinearCombination([
    { coef: y0, body: 's' },
    { coef: dy0 + p * y0, body: '' },
  ]);
  const rhsTerms = formatLinearCombination([
    { coef: rhsSlope, body: '\\frac{1}{s^2}' },
    { coef: rhsConst, body: '\\frac{1}{s}' },
  ]);
  const rhsJoin = rhsTerms.startsWith('-') ? rhsTerms : `+ ${rhsTerms}`;
  const pfTerms = formatLinearCombination([
    { coef: m, body: '\\frac{1}{s^2}' },
    { coef: b, body: '\\frac{1}{s}' },
    { coef: c1, body: `\\frac{1}{${linearFactor('s', r1)}}` },
    { coef: c2, body: `\\frac{1}{${linearFactor('s', r2)}}` },
  ]);

  const ans = formatLinearCombination([
    { coef: m, body: 't' },
    { coef: b, body: '' },
    { coef: c1, body: expTerm(r1) },
    { coef: c2, body: expTerm(r2) },
  ]);

  return {
    id: nextUid('lap-ivp-poly'),
    templateId: 'laplace-ivp-nonhomog-poly',
    chapterKey: 'ch4',
    chapterLabel: 'Ch.04 Laplace 轉換',
    topicTag: '4.2 Laplace 解非齊性 IVP（多項式輸入）',
    sourceStyle: '仿 IMG_3908.jpg 2b',
    isExamStyle: true,
    promptText: '利用 Laplace 轉換解下列非齊性初值問題 (IVP)：',
    promptLatex: `${odeLhs} = ${odeRhs}, \\quad y(0) = ${y0}, \\; y'(0) = ${dy0}`,
    hint: `將等號兩邊取 $\\mathcal{L}$ 後通分，分母為 $s^2${linearFactor('s', r1)}${linearFactor('s', r2)}$，部分分式需設 $\\frac{A}{s^2}+\\frac{D}{s}+\\frac{B}{${linearFactor('s', r1)}}+\\frac{C}{${linearFactor('s', r2)}}$！`,
    steps: [
      {
        title: '兩邊取 Laplace 轉換並代入初值',
        explanation: `展開 $\\mathcal{L}\\{y''\\}, \\mathcal{L}\\{y'\\}$ 並將初值項移至右側：`,
        latex: `${linearFactor('s', r1)}${linearFactor('s', r2)} Y(s) = (${initPoly}) ${rhsJoin}`,
      },
      {
        title: '寫出 Y(s) 並做部分分式展開',
        explanation: `通分後分母為 $s^2${linearFactor('s', r1)}${linearFactor('s', r2)}$，以遮蓋法求 $A, B, C$ 再比較最高次項係數求 $D$：`,
        latex: `Y(s) = ${pfTerms}`,
      },
      {
        title: '逐項反轉換得解',
        explanation: '分別反查 $\\frac{1}{s^2}\\to t,\\; \\frac{1}{s}\\to 1,\\; \\frac{1}{s-a}\\to e^{at}$：',
        latex: `y(t) = ${ans}`,
      },
    ],
    answerLatex: `y(t) = ${ans}`,
  };
}

function genLaplaceIvpNonhomogExp(): QuizProblem {
  // Backward constructed from y(t) = c1 e^{r1 t} + c2 e^{r2 t} + c3 e^{a t} (exact 12-9.pdf P.8 Q5 structure!)
  const [r1, r2, a] = pickDistinct([-3, -2, -1, 1, 2, 3], 3);
  const c1 = pick([-2, -1, 1, 2]);
  const c2 = pick([-2, -1, 1, 2]);
  const c3 = pick([-2, -1, 1, 2]);

  const p = -(r1 + r2);
  const q = r1 * r2;
  const K = c3 * (a - r1) * (a - r2);
  const y0 = c1 + c2 + c3;
  const dy0 = c1 * r1 + c2 * r2 + c3 * a;

  const odeLhs = formatLinearCombination([
    { coef: 1, body: "y''" },
    { coef: p, body: "y'" },
    { coef: q, body: 'y' },
  ]);
  const odeRhs = formatLinearCombination([{ coef: K, body: expTerm(a) }]);
  const initPoly = formatLinearCombination([
    { coef: y0, body: 's' },
    { coef: dy0 + p * y0, body: '' },
  ]);
  const pfExpTerms = formatLinearCombination([
    { coef: c1, body: `\\frac{1}{${linearFactor('s', r1)}}` },
    { coef: c2, body: `\\frac{1}{${linearFactor('s', r2)}}` },
    { coef: c3, body: `\\frac{1}{${linearFactor('s', a)}}` },
  ]);
  const rhsExpJoin = K >= 0 ? `+ \\frac{${K}}{${linearFactor('s', a)}}` : `- \\frac{${Math.abs(K)}}{${linearFactor('s', a)}}`;
  const ans = formatLinearCombination([
    { coef: c1, body: expTerm(r1) },
    { coef: c2, body: expTerm(r2) },
    { coef: c3, body: expTerm(a) },
  ]);

  return {
    id: nextUid('lap-ivp-exp'),
    templateId: 'laplace-ivp-nonhomog-exp',
    chapterKey: 'ch4',
    chapterLabel: 'Ch.04 Laplace 轉換',
    topicTag: '4.2 Laplace 解非齊性 IVP（指數輸入）',
    sourceStyle: '仿 12-9.pdf p.8 Q5',
    isExamStyle: true,
    promptText: '利用 Laplace 轉換解下列非齊性初值問題 (IVP)：',
    promptLatex: `${odeLhs} = ${odeRhs}, \\quad y(0) = ${y0}, \\; y'(0) = ${dy0}`,
    hint: `兩邊取 $\\mathcal{L}$ 後得 $Y(s)$ 分母為 $${linearFactor('s', r1)}${linearFactor('s', r2)}${linearFactor('s', a)}$，直接三項遮蓋法秒解！`,
    steps: [
      {
        title: '兩邊取 Laplace 轉換並代入初值',
        explanation: '將初值常數移至等號右邊並與指數項合併通分：',
        latex: `${linearFactor('s', r1)}${linearFactor('s', r2)} Y(s) = (${initPoly}) ${rhsExpJoin}`,
      },
      {
        title: '三項部分分式展開',
        explanation: `分別代入 $s = ${r1}, ${r2}, ${a}$ 求出各係數：`,
        latex: `Y(s) = ${pfExpTerms}`,
      },
      {
        title: '反轉換得最終解',
        explanation: '三項皆為基本指數轉換，直接寫出解答：',
        latex: `y(t) = ${ans}`,
      },
    ],
    answerLatex: `y(t) = ${ans}`,
  };
}

/* ============================================================================
 * CH.02 — FIRST-ORDER ODE (PDF & Notes EX Style)
 * ========================================================================== */

function genOde1Linear(): QuizProblem {
  const a = pick([-3, -2, -1, 1, 2, 3]);
  const bCandidates = [-3, -2, -1, 0, 1, 2, 3].filter((v) => v + a !== 0);
  const b = pick(bCandidates);
  const k = pick([-3, -2, -1, 1, 2, 3]);
  const K = k * (a + b);

  const lhs = formatLinearCombination([
    { coef: 1, body: "y'" },
    { coef: a, body: 'y' },
  ]);
  const rhs = formatLinearCombination([{ coef: K, body: expTerm(b, 'x') }]);
  const factorExp = expTerm(a, 'x');
  const ans = formatLinearCombination([
    { coef: k, body: expTerm(b, 'x') },
    { coef: 1, body: `C${expTerm(-a, 'x')}` },
  ]);

  return {
    id: nextUid('ode1-lin'),
    templateId: 'ode1-linear',
    chapterKey: 'ch2',
    chapterLabel: 'Ch.02 一階常微分方程',
    topicTag: '2.1 一階線性 ODE（積分因子）',
    sourceStyle: '仿課堂筆記 2.1 EX',
    promptText: '求下列一階線性微分方程之通解：',
    promptLatex: `${lhs} = ${rhs}`,
    hint: `標準型 $y' + P(x)y = Q(x)$，此處 $P(x) = ${a}$，先算積分因子 $I(x) = e^{\\int P\\,dx} = ${factorExp}$。`,
    steps: [
      {
        title: '求積分因子 I(x)',
        explanation: `由 $P(x) = ${a}$，得積分因子：`,
        latex: `I(x) = e^{\\int ${a}\\,dx} = ${factorExp}`,
      },
      {
        title: '兩邊同乘 I(x) 並併成全微分',
        explanation: `左側合併為 $\\frac{d}{dx}[I(x)y]$，右側直接積分：`,
        latex: `\\frac{d}{dx}\\left(${factorExp} y\\right) = ${K}${expTerm(a + b, 'x')} \\implies ${factorExp} y = ${k}${expTerm(a + b, 'x')} + C`,
      },
      {
        title: '同除以積分因子得通解',
        explanation: `兩邊同乘 $${expTerm(-a, 'x')}$ 化簡：`,
        latex: `y(x) = ${ans}`,
      },
    ],
    answerLatex: `y(x) = ${ans}`,
  };
}

function genOde1Exact(): QuizProblem {
  const a = pick([-3, -2, -1, 1, 2, 3]);
  const b = pick([-4, -3, -2, -1, 1, 2, 3, 4]);
  const c = pick([-3, -2, -1, 1, 2, 3]);

  const M = formatLinearCombination([
    { coef: 2 * a, body: 'x' },
    { coef: b, body: 'y' },
  ]);
  const N = formatLinearCombination([
    { coef: b, body: 'x' },
    { coef: 2 * c, body: 'y' },
  ]);
  const phi = formatLinearCombination([
    { coef: a, body: 'x^2' },
    { coef: b, body: 'xy' },
    { coef: c, body: 'y^2' },
  ]);

  return {
    id: nextUid('ode1-exact'),
    templateId: 'ode1-exact',
    chapterKey: 'ch2',
    chapterLabel: 'Ch.02 一階常微分方程',
    topicTag: '2.2 正合（全微分）方程',
    sourceStyle: '仿課堂筆記 2.2 EX',
    promptText: '驗證下列方程是否為正合 (Exact) 並求其隱函數通解：',
    promptLatex: `(${M})\\,dx + (${N})\\,dy = 0`,
    hint: '先檢查 $\\frac{\\partial M}{\\partial y} = \\frac{\\partial N}{\\partial x}$，確認正合後從 $\\int M\\,dx + g(y)$ 反推位勢函數 $\\phi(x,y) = C$。',
    steps: [
      {
        title: '檢驗正合條件',
        explanation: '對 $M$ 偏微 $y$、對 $N$ 偏微 $x$：',
        latex: `\\frac{\\partial M}{\\partial y} = ${b} = \\frac{\\partial N}{\\partial x} \\quad \\text{（正合 Exact！）}`,
      },
      {
        title: '對 M 積分求位勢函數骨架',
        explanation: '將 $y$ 視為常數，對 $x$ 積分：',
        latex: `\\phi(x,y) = \\int (${M})\\,dx = ${formatLinearCombination([
          { coef: a, body: 'x^2' },
          { coef: b, body: 'xy' },
        ])} + g(y)`,
      },
      {
        title: '對 y 偏微比對 N 求出 g(y)',
        explanation: `由 $\\frac{\\partial \\phi}{\\partial y} = ${b}x + g'(y) = ${N}$，得 $g'(y) = ${2 * c}y \\implies g(y) = ${c}y^2$：`,
        latex: `${phi} = C`,
      },
    ],
    answerLatex: `${phi} = C`,
  };
}

function genOde1Bernoulli(): QuizProblem {
  const a = pick([-3, -2, -1, 1, 2, 3]);
  const bCandidates = [-2, -1, 0, 1, 2].filter((v) => v - a !== 0);
  const b = pick(bCandidates);
  const k = pick([-2, -1, 1, 2]);
  const K = -k * (b - a);

  const lhs = formatLinearCombination([
    { coef: 1, body: "y'" },
    { coef: a, body: 'y' },
  ]);
  const rhs = formatLinearCombination([
    { coef: K, body: `${expTerm(b, 'x')}y^2` },
  ]);
  const uLhs = formatLinearCombination([
    { coef: 1, body: "u'" },
    { coef: -a, body: 'u' },
  ]);
  const uSol = formatLinearCombination([
    { coef: k, body: expTerm(b, 'x') },
    { coef: 1, body: `C${expTerm(a, 'x')}` },
  ]);

  return {
    id: nextUid('ode1-bern'),
    templateId: 'ode1-bernoulli',
    chapterKey: 'ch2',
    chapterLabel: 'Ch.02 一階常微分方程',
    topicTag: '2.5 Bernoulli 方程式',
    sourceStyle: '仿課堂筆記 2.5 EX',
    promptText: '求下列 Bernoulli 微分方程之通解：',
    promptLatex: `${lhs} = ${rhs}`,
    hint: '此為 $n=2$ 的 Bernoulli 方程！令 $u = y^{1-2} = y^{-1}$，則 $u\' = -y^{-2}y\'$，化成 $u$ 的一階線性 ODE。',
    steps: [
      {
        title: '變數代換線性化',
        explanation: '兩邊同除以 $y^2$，令 $u = y^{-1}$、$u\' = -y^{-2}y\'$：',
        latex: `-u' + ${a}u = ${K}${expTerm(b, 'x')} \\implies ${uLhs} = ${-K}${expTerm(b, 'x')}`,
      },
      {
        title: '以積分因子解 u(x)',
        explanation: `積分因子 $I(x) = ${expTerm(-a, 'x')}$，積分後整理得：`,
        latex: `u(x) = ${uSol}`,
      },
      {
        title: '代回 y = 1/u',
        explanation: '取倒數還原 $y(x)$：',
        latex: `y(x) = \\frac{1}{${uSol}}`,
      },
    ],
    answerLatex: `y(x) = \\frac{1}{${uSol}}`,
  };
}

/* ============================================================================
 * CH.03 — HIGHER-ORDER ODE (PDF & 10/21 Notes EX Style)
 * ========================================================================== */

function genOde2Homog(): QuizProblem {
  const mode = pick(['distinct', 'repeated', 'complex'] as const);

  if (mode === 'distinct') {
    const [r1, r2] = pickDistinct([-4, -3, -2, -1, 0, 1, 2, 3, 4], 2).sort((x, y) => x - y);
    const p = -(r1 + r2);
    const q = r1 * r2;
    const ode = formatLinearCombination([
      { coef: 1, body: "y''" },
      { coef: p, body: "y'" },
      { coef: q, body: 'y' },
    ]);
    const ans = `y = c_1 ${expTerm(r1, 'x') || '1'} + c_2 ${expTerm(r2, 'x') || '1'}`.replace(/c_1 1/g, 'c_1').replace(/c_2 1/g, 'c_2');

    return {
      id: nextUid('ode2-h-d'),
      templateId: 'ode2-homog',
      chapterKey: 'ch3',
      chapterLabel: 'Ch.03 高階常微分方程',
      topicTag: '3.3 齊性常係數 ODE（相異實根）',
      sourceStyle: '仿課堂筆記 3.3 EX',
      promptText: '求下列二階齊性常係數 ODE 之通解：',
      promptLatex: `${ode} = 0`,
      hint: '列輔助特徵方程式 $m^2 + pm + q = 0$，因式分解求出兩相異實根。',
      steps: [
        {
          title: '列特徵方程式並因式分解',
          explanation: '令 $y = e^{mx}$ 代入得特徵方程式：',
          latex: `${linearFactor('m', r1)}${linearFactor('m', r2)} = 0 \\implies m = ${r1},\\; ${r2}`,
        },
        {
          title: '寫出線性獨立通解',
          explanation: '相異實根直接線性疊加：',
          latex: ans,
        },
      ],
      answerLatex: ans,
    };
  }

  if (mode === 'repeated') {
    const r = pick([-4, -3, -2, -1, 1, 2, 3, 4]);
    const ode = formatLinearCombination([
      { coef: 1, body: "y''" },
      { coef: -2 * r, body: "y'" },
      { coef: r * r, body: 'y' },
    ]);
    const ans = `y = (c_1 + c_2 x)${expTerm(r, 'x')}`;

    return {
      id: nextUid('ode2-h-r'),
      templateId: 'ode2-homog',
      chapterKey: 'ch3',
      chapterLabel: 'Ch.03 高階常微分方程',
      topicTag: '3.3 齊性常係數 ODE（重根）',
      sourceStyle: '仿課堂筆記 3.3 EX',
      promptText: '求下列二階齊性常係數 ODE 之通解：',
      promptLatex: `${ode} = 0`,
      hint: '列特徵方程式檢查判別式，遇重根記得第二個解要乘上 $x$！',
      steps: [
        {
          title: '解特徵方程式',
          explanation: '恰可配成完全平方（二重根）：',
          latex: `(${shiftedVar('m', r)})^2 = 0 \\implies m = ${r},\\; ${r}`,
        },
        {
          title: '寫出重根通解',
          explanation: '重根時第二項乘上 $x$ 保持線性獨立：',
          latex: ans,
        },
      ],
      answerLatex: ans,
    };
  }

  const alpha = pick([-3, -2, -1, 0, 1, 2, 3]);
  const beta = pick([1, 2, 3, 4]);
  const ode = formatLinearCombination([
    { coef: 1, body: "y''" },
    { coef: -2 * alpha, body: "y'" },
    { coef: alpha * alpha + beta * beta, body: 'y' },
  ]);
  const expPart = expTerm(alpha, 'x');
  const trigPart = `c_1 ${trigTerm('cos', beta, 'x')} + c_2 ${trigTerm('sin', beta, 'x')}`;
  const ans = expPart ? `y = ${expPart}(${trigPart})` : `y = ${trigPart}`;

  return {
    id: nextUid('ode2-h-c'),
    templateId: 'ode2-homog',
    chapterKey: 'ch3',
    chapterLabel: 'Ch.03 高階常微分方程',
    topicTag: '3.3 齊性常係數 ODE（共軛複根）',
    sourceStyle: '仿課堂筆記 3.3 EX',
    promptText: '求下列二階齊性常係數 ODE 之通解：',
    promptLatex: `${ode} = 0`,
    hint: '判別式 $< 0$，用公式解出 $m = \\alpha \\pm \\beta i$，實部放 $e^{\\alpha x}$、虛部放 $\\cos\\beta x, \\sin\\beta x$。',
    steps: [
      {
        title: '求共軛複數根',
        explanation: '由特徵方程式公式解（或配方）：',
        latex: `m = ${alpha === 0 ? `\\pm ${beta === 1 ? '' : beta}i` : `${alpha} \\pm ${beta === 1 ? '' : beta}i`}`,
      },
      {
        title: '套用歐拉公式形式通解',
        explanation: `實部 $\\alpha = ${alpha}$、虛部 $\\beta = ${beta}$：`,
        latex: ans,
      },
    ],
    answerLatex: ans,
  };
}

function genOde2Undetermined(): QuizProblem {
  const isResonant = Math.random() < 0.5;
  const [r1, r2] = pickDistinct([-3, -2, -1, 1, 2, 3], 2).sort((x, y) => x - y);
  const p = -(r1 + r2);
  const q = r1 * r2;
  const A = pick([-3, -2, -1, 1, 2, 3]);

  const odeLhs = formatLinearCombination([
    { coef: 1, body: "y''" },
    { coef: p, body: "y'" },
    { coef: q, body: 'y' },
  ]);
  const yh = `c_1 ${expTerm(r1, 'x')} + c_2 ${expTerm(r2, 'x')}`;

  if (isResonant) {
    // Resonant case: a = r2, yp = A x e^{r2 x}
    const K = A * (r2 - r1);
    const rhs = formatLinearCombination([{ coef: K, body: expTerm(r2, 'x') }]);
    const yp = formatLinearCombination([{ coef: A, body: `x${expTerm(r2, 'x')}` }]);
    const ans = `y = ${yh} ${A >= 0 ? '+' : ''} ${yp}`;

    return {
      id: nextUid('ode2-uc-res'),
      templateId: 'ode2-undetermined',
      chapterKey: 'ch3',
      chapterLabel: 'Ch.03 高階常微分方程',
      topicTag: '3.4 未定係數法（重根修正乘 x）',
      sourceStyle: '仿 10/21 筆記 3.4 EX',
      isExamStyle: true,
      promptText: '利用未定係數法求下列非齊性 ODE 之通解（注意是否與 $y_h$ 重複！）：',
      promptLatex: `${odeLhs} = ${rhs}`,
      hint: `先解 $y_h$ 得特徵根 $m = ${r1}, ${r2}$；右式指數恰好與 $m = ${r2}$ 重根，所以特解必須修正設為 $y_p = A x ${expTerm(r2, 'x')}$！`,
      steps: [
        {
          title: '先求齊性解 y_h',
          explanation: `特徵方程式 $${linearFactor('m', r1)}${linearFactor('m', r2)} = 0$ 得根 $m = ${r1}, ${r2}$：`,
          latex: `y_h = ${yh}`,
        },
        {
          title: '檢查重複規則並設修正特解 y_p',
          explanation: `右式 $${expTerm(r2, 'x')}$ 與 $y_h$ 重複 1 次，故乘上 $x$ 設 $y_p = A x ${expTerm(r2, 'x')}$ 代入原方程：`,
          latex: `A(${r2} - (${r1}))${expTerm(r2, 'x')} = ${rhs} \\implies A = ${A}`,
        },
        {
          title: '合併通解 y = y_h + y_p',
          explanation: '將齊性解與特解相加即為通解：',
          latex: ans,
        },
      ],
      answerLatex: ans,
    };
  }

  // Non-resonant exponential
  const aPool = [-3, -2, -1, 1, 2, 3].filter((v) => v !== r1 && v !== r2);
  const a = pick(aPool);
  const K = A * (a - r1) * (a - r2);
  const rhs = formatLinearCombination([{ coef: K, body: expTerm(a, 'x') }]);
  const yp = formatLinearCombination([{ coef: A, body: expTerm(a, 'x') }]);
  const ans = `y = ${yh} ${A >= 0 ? '+' : ''} ${yp}`;

  return {
    id: nextUid('ode2-uc-std'),
    templateId: 'ode2-undetermined',
    chapterKey: 'ch3',
    chapterLabel: 'Ch.03 高階常微分方程',
    topicTag: '3.4 未定係數法（基本型）',
    sourceStyle: '仿 10/21 筆記 3.4 EX',
    promptText: '利用未定係數法求下列非齊性 ODE 之通解：',
    promptLatex: `${odeLhs} = ${rhs}`,
    hint: `先算 $y_h$ 確認 $${expTerm(a, 'x')}$ 沒有重複，直接設 $y_p = A ${expTerm(a, 'x')}$ 代入求解。`,
    steps: [
      {
        title: '求齊性解 y_h',
        explanation: `特徵根 $m = ${r1}, ${r2}$：`,
        latex: `y_h = ${yh}`,
      },
      {
        title: '設 y_p 並代入求係數 A',
        explanation: `因 $a = ${a}$ 不為特徵根，直接設 $y_p = A ${expTerm(a, 'x')}$ 代入得 $(a-r_1)(a-r_2)A = ${K}$：`,
        latex: `(${a - r1})(${a - r2})A = ${K} \\implies A = ${A} \\implies y_p = ${yp}`,
      },
      {
        title: '合併通解',
        explanation: '將 $y_h$ 與 $y_p$ 相加：',
        latex: ans,
      },
    ],
    answerLatex: ans,
  };
}

/* ============================================================================
 * CH.05 — FOURIER SERIES (12-9.pdf P.1–P.6 EX Style)
 * ========================================================================== */

function genFourierOddLinear(): QuizProblem {
  const k = pick([1, 2, 3, 4]);
  const p = pick([1, 2, 3, 4]);
  const coefNum = 2 * k * p;
  const arg = p === 1 ? 'n\\pi x' : `\\frac{n\\pi}{${p}}x`;
  const fx = k === 1 ? 'x' : `${k}x`;
  const ans = `f(x) = \\sum_{n=1}^{\\infty} \\frac{${coefNum}(-1)^{n+1}}{n\\pi} \\sin\\left(${arg}\\right)`;

  return {
    id: nextUid('fs-odd'),
    templateId: 'fourier-odd-linear',
    chapterKey: 'ch5',
    chapterLabel: 'Ch.05 傅立葉分析',
    topicTag: '5.3 奇偶函數傅立葉展開',
    sourceStyle: '仿 12-9.pdf p.4 EX',
    isExamStyle: true,
    promptText: `求週期函數 $f(x) = ${fx}$ 在區間 $(-${p},\\, ${p})$ 上的傅立葉級數（週期 $2p = ${2 * p}$）：`,
    promptLatex: `f(x) = ${fx}, \\quad -${p} < x < ${p}`,
    hint: `先判斷 $f(-x) = -f(x)$ 為奇函數，立刻省掉 $a_0 = 0,\\; a_n = 0$，只需把 $b_n$ 積分區間改為 $2\\int_0^{${p}}$ 用分部積分算！`,
    steps: [
      {
        title: '奇偶性判別秒殺 a_0 與 a_n',
        explanation: `因 $f(x) = ${fx}$ 為奇函數，展開僅剩正弦級數：`,
        latex: `a_0 = 0, \\quad a_n = 0`,
      },
      {
        title: '利用偶函數倍積計算 b_n',
        explanation: `奇 $\\times$ 奇 $=$ 偶，將積分區間化為 $2\\int_0^{${p}}$ 並用分部積分（列表法）：`,
        latex: `b_n = \\frac{2}{${p}} \\int_0^{${p}} ${fx} \\sin\\left(${arg}\\right)\\,dx = \\frac{${coefNum}(-1)^{n+1}}{n\\pi}`,
      },
      {
        title: '寫出傅立葉正弦級數',
        explanation: '將 $b_n$ 代回級數總和：',
        latex: ans,
      },
    ],
    answerLatex: ans,
  };
}

function genFourierComplexExp(): QuizProblem {
  const a = pick([-2, -1, 1, 2, 3]);
  const absA = Math.abs(a);
  const sinhPart = absA === 1 ? '\\sinh\\pi' : `\\sinh(${absA}\\pi)`;
  const signPrefix = a < 0 ? '-' : '';
  const denom = `${a} - in`;
  const cnLatex = `${signPrefix}\\frac{(-1)^n ${sinhPart}}{\\pi(${denom})}`;
  const ans = `f(x) = \\sum_{n=-\\infty}^{\\infty} ${cnLatex} e^{inx}`;

  return {
    id: nextUid('fs-complex'),
    templateId: 'fourier-complex-exp',
    chapterKey: 'ch5',
    chapterLabel: 'Ch.05 傅立葉分析',
    topicTag: '5.4 複數形式傅立葉級數',
    sourceStyle: '仿 12-9.pdf p.6 EX',
    isExamStyle: true,
    promptText: `求函數 $f(x) = ${expTerm(a, 'x')}$ 在 $(-\\pi,\\, \\pi)$ 上的複數形式傅立葉級數：`,
    promptLatex: `f(x) = ${expTerm(a, 'x')}, \\quad -\\pi < x < \\pi`,
    hint: '直接套用 $c_n = \\frac{1}{2\\pi}\\int_{-\\pi}^{\\pi} f(x)e^{-inx}\\,dx$，合併指數後記得 $e^{\\pm in\\pi} = (-1)^n$ 與 $\\frac{e^u - e^{-u}}{2} = \\sinh u$！',
    steps: [
      {
        title: '代入複數係數積分公式',
        explanation: '合併指數項 $(a - in)x$ 後直接積分：',
        latex: `c_n = \\frac{1}{2\\pi} \\int_{-\\pi}^{\\pi} e^{(${denom})x}\\,dx = \\left.\\frac{e^{(${denom})x}}{2\\pi(${denom})}\\right|_{-\\pi}^{\\pi}`,
      },
      {
        title: '化簡 e^{±inπ} = (-1)^n 與 sinh',
        explanation: '提出共同因子 $(-1)^n$ 並把 $\\frac{e^{a\\pi}-e^{-a\\pi}}{2}$ 寫成雙曲正弦：',
        latex: `c_n = \\frac{(-1)^n}{\\pi(${denom})} \\cdot \\frac{e^{${a}\\pi} - e^{${-a}\\pi}}{2} = ${cnLatex}`,
      },
      {
        title: '代回複數傅立葉級數（注意下限為 -∞）',
        explanation: '別忘了級數求和區間為 $n = -\\infty$ 到 $\\infty$，且後方乘上 $e^{inx}$：',
        latex: ans,
      },
    ],
    answerLatex: ans,
  };
}

function genFourierFtCombo(): QuizProblem {
  const c1 = pick([1, 2, 3, 4, 5]);
  const a = pick([2, 3, 4, 5, 6]);
  const c2 = pick([1, 2, 3, 4, 5]);
  const b = pick([2, 3, 4, 5, 6, 7]);
  const c3 = pick([-3, -2, -1, 1, 2, 3]);

  const term1 = c1 === 1 ? `e^{-${a}x}H(x)` : `${c1}e^{-${a}x}H(x)`;
  const term2 = c2 === 1 ? `e^{-${b}|x|}` : `${c2}e^{-${b}|x|}`;
  const term3 = c3 === 1 ? '+ \\delta(x)' : c3 === -1 ? '- \\delta(x)' : c3 > 0 ? `+ ${c3}\\delta(x)` : `- ${Math.abs(c3)}\\delta(x)`;
  const ans1 = c1 === 1 ? `\\frac{1}{${a} + i\\omega}` : `\\frac{${c1}}{${a} + i\\omega}`;
  const ans2 = `\\frac{${2 * c2 * b}}{${b * b} + \\omega^2}`;
  const ans3 = c3 > 0 ? `+ ${c3}` : `- ${Math.abs(c3)}`;
  const ans = `${ans1} + ${ans2} ${ans3}`;

  return {
    id: nextUid('ft-combo'),
    templateId: 'fourier-ft-combo',
    chapterKey: 'ch5',
    chapterLabel: 'Ch.05 傅立葉分析',
    topicTag: '5.6 CS 常見函數組合技',
    sourceStyle: '仿 12/16 & 12/23 板書',
    isExamStyle: true,
    promptText: '使用 CS 慣例（$e^{-i\\omega x}$）求下列傅立葉轉換：',
    promptLatex: `\\mathcal{F}\\{${term1} + ${term2} ${term3}\\}`,
    hint: '套線性特性拆成三項：單邊 $\\frac{1}{a+i\\omega}$、雙邊 $\\frac{2b}{b^2+\\omega^2}$、脈衝 $1$。',
    steps: [
      {
        title: '套線性性質逐項拆開',
        explanation: '常數提出，各自套用 CS 四大常見轉換表：',
        latex: `${c1}\\mathcal{F}\\{e^{-${a}x}H(x)\\} + ${c2}\\mathcal{F}\\{e^{-${b}|x|}\\} ${c3 > 0 ? '+' : '-'} ${Math.abs(c3)}\\mathcal{F}\\{\\delta(x)\\}`,
      },
      {
        title: '代入公式化簡',
        explanation: `注意雙邊項分子為 $${c2}\\times 2\\times ${b} = ${2 * c2 * b}$、脈衝轉換為 $1$：`,
        latex: ans,
      },
    ],
    answerLatex: ans,
  };
}

function genFourierFtTimeShift(): QuizProblem {
  const isOneSided = pick([true, false]);
  const a = pick([2, 3, 4, 5, 6]);
  const x0 = pick([-5, -4, -3, -2, 2, 3, 4, 5]);
  const shiftArg = x0 > 0 ? `x - ${x0}` : `x + ${Math.abs(x0)}`;
  const phaseExp = x0 > 0 ? `e^{-i${x0}\\omega}` : `e^{i${Math.abs(x0)}\\omega}`;

  if (isOneSided) {
    const baseAns = `\\frac{1}{${a} + i\\omega}`;
    const ans = `${baseAns}\\,${phaseExp}`;
    return {
      id: nextUid('ft-shift'),
      templateId: 'fourier-ft-time-shift',
      chapterKey: 'ch5',
      chapterLabel: 'Ch.05 傅立葉分析',
      topicTag: '5.6 時移特性（Time-Shifting）',
      sourceStyle: '仿 12/23 特性 2 板書',
      isExamStyle: true,
      promptText: '利用時移特性（$e^{-i\\omega x}$ 慣例）求下列傅立葉轉換：',
      promptLatex: `\\mathcal{F}\\{e^{-${a}(${shiftArg})}H(${shiftArg})\\}`,
      hint: `先寫成 $x - (${x0})$ 找出平移量 $x_0 = ${x0}$，基底轉換再乘 $e^{-i\\omega x_0}$。`,
      steps: [
        {
          title: '寫出基底函數轉換',
          explanation: `基底 $f(x) = e^{-${a}x}H(x)$ 之轉換為：`,
          latex: `F(\\omega) = ${baseAns}`,
        },
        {
          title: `套時移特性 x₀ = ${x0}`,
          explanation: `乘上相位因子 $e^{-i\\omega(${x0})} = ${phaseExp}$：`,
          latex: ans,
        },
      ],
      answerLatex: ans,
    };
  }

  const baseAns = `\\frac{${2 * a}}{${a * a} + \\omega^2}`;
  const ans = `${baseAns}\\,${phaseExp}`;
  return {
    id: nextUid('ft-shift'),
    templateId: 'fourier-ft-time-shift',
    chapterKey: 'ch5',
    chapterLabel: 'Ch.05 傅立葉分析',
    topicTag: '5.6 時移特性（Time-Shifting）',
    sourceStyle: '仿 12/23 特性 2 板書',
    isExamStyle: true,
    promptText: '利用時移特性（$e^{-i\\omega x}$ 慣例）求下列傅立葉轉換：',
    promptLatex: `\\mathcal{F}\\{e^{-${a}|${shiftArg}|}\\}`,
    hint: `將 $|${shiftArg}|$ 看成 $|x - (${x0})|$，找出 $x_0 = ${x0}$ 後乘上 $e^{-i\\omega x_0}$。`,
    steps: [
      {
        title: '寫出基底函數轉換',
        explanation: `基底 $f(x) = e^{-${a}|x|}$ 之轉換為：`,
        latex: `F(\\omega) = ${baseAns}`,
      },
      {
        title: `套時移特性 x₀ = ${x0}`,
        explanation: `乘上相位因子 $e^{-i\\omega(${x0})} = ${phaseExp}$：`,
        latex: ans,
      },
    ],
    answerLatex: ans,
  };
}

function genFourierFtModulation(): QuizProblem {
  const gcdInt = (x: number, y: number): number => {
    let p = Math.abs(x);
    let q = Math.abs(y);
    while (q !== 0) {
      const tmp = q;
      q = p % q;
      p = tmp;
    }
    return p || 1;
  };

  const w0 = pick([-4, -3, -2, -1, 1, 2, 3, 4]);
  const a = pick([2, 3, 4, 5]);
  const m = pick([1, 2, 3, 4, 6]);
  const bCoef = -2 * w0;
  const cCoef = w0 * w0 + a * a;

  const denomExpanded = formatLinearCombination([
    { coef: 1, body: '\\omega^2' },
    { coef: bCoef, body: '\\omega' },
    { coef: cCoef, body: '' },
  ]);
  const shiftedFactor = w0 > 0 ? `(\\omega - ${w0})^2` : `(\\omega + ${Math.abs(w0)})^2`;
  const modExp = w0 === 1 ? 'e^{ix}' : w0 === -1 ? 'e^{-ix}' : w0 > 0 ? `e^{i${w0}x}` : `e^{-i${Math.abs(w0)}x}`;

  const twoA = 2 * a;
  const g = gcdInt(m, twoA);
  const numR = m / g;
  const denR = twoA / g;
  const coefLatex = denR === 1 ? (numR === 1 ? '' : `${numR}`) : `\\frac{${numR}}{${denR}}`;
  const ans = `${coefLatex}e^{-${a}|x|}${modExp}`;

  return {
    id: nextUid('ft-mod'),
    templateId: 'fourier-ft-modulation',
    chapterKey: 'ch5',
    chapterLabel: 'Ch.05 傅立葉分析',
    topicTag: '5.6 調變特性（反轉換配方）',
    sourceStyle: '仿 12/23 特性 3 板書',
    isExamStyle: true,
    promptText: '先配方再套調變特性，求下列反傅立葉轉換（$e^{-i\\omega x}$ 慣例）：',
    promptLatex: `\\mathcal{F}^{-1}\\!\\left\\{\\frac{${m}}{${denomExpanded}}\\right\\}`,
    hint: `將分母配方為 $${shiftedFactor} + ${a}^2$，分子配成 $2a = ${twoA}$，再補上調變因子 $${modExp}$！`,
    steps: [
      {
        title: '將不可約二次分母配方',
        explanation: `找出 $a = ${a}$ 與 $\\omega_0 = ${w0}$：`,
        latex: `\\frac{${m}}{${shiftedFactor} + ${a}^2}`,
      },
      {
        title: `配齊分子 2a = ${twoA} 並取反轉換`,
        explanation: `提出係數 $\\frac{${m}}{${twoA}}$${g > 1 ? `（約分為 $\\frac{${numR}}{${denR}}$）` : ''}，套調變反轉換 $\\omega - (${w0}) \\to ${modExp}$：`,
        latex: `${coefLatex || '1'}\\,\\mathcal{F}^{-1}\\!\\left\\{\\frac{${twoA}}{${shiftedFactor} + ${a}^2}\\right\\} = ${ans}`,
      },
    ],
    answerLatex: ans,
  };
}

function genFourierFtDuality(): QuizProblem {
  const isComplexSingle = pick([true, false]);
  const a = pick([2, 3, 4, 5, 6]);

  if (isComplexSingle) {
    const ans = `2\\pi e^{${a}\\omega}H(-\\omega)`;
    return {
      id: nextUid('ft-dual'),
      templateId: 'fourier-ft-duality',
      chapterKey: 'ch5',
      chapterLabel: 'Ch.05 傅立葉分析',
      topicTag: '5.6 對偶理論（Duality）',
      sourceStyle: '仿 12/23 特性 4 板書',
      isExamStyle: true,
      promptText: '利用對偶理論（$F(x) \\to 2\\pi f(-\\omega)$）求下列傅立葉轉換：',
      promptLatex: `\\mathcal{F}\\!\\left\\{\\frac{1}{${a} + ix}\\right\\}`,
      hint: `先找誰轉成 $\\frac{1}{${a} + i\\omega}$，再把 $x$ 全部換成 $-\\omega$ 並外乘 $2\\pi$！`,
      steps: [
        {
          title: '寫出已知的基底轉換對',
          explanation: `由 CS 常見函數表知 $f(x) = e^{-${a}x}H(x)$：`,
          latex: `e^{-${a}x}H(x) \\xrightarrow{\\mathcal{F}} \\frac{1}{${a} + i\\omega}`,
        },
        {
          title: '套對偶理論 ω → x，x → -ω，外乘 2π',
          explanation: '注意每個 $x$ 都要換成 $-\\omega$（包含 $H(-\\omega)$）：',
          latex: `\\frac{1}{${a} + ix} \\xrightarrow{\\mathcal{F}} 2\\pi e^{-${a}(-\\omega)}H(-\\omega) = ${ans}`,
        },
      ],
      answerLatex: ans,
    };
  }

  const twoA = 2 * a;
  const aSq = a * a;
  const ans = `2\\pi e^{-${a}|\\omega|}`;
  return {
    id: nextUid('ft-dual'),
    templateId: 'fourier-ft-duality',
    chapterKey: 'ch5',
    chapterLabel: 'Ch.05 傅立葉分析',
    topicTag: '5.6 對偶理論（Duality）',
    sourceStyle: '仿 12/23 特性 4 板書',
    isExamStyle: true,
    promptText: '利用對偶理論（$F(x) \\to 2\\pi f(-\\omega)$）求下列傅立葉轉換：',
    promptLatex: `\\mathcal{F}\\!\\left\\{\\frac{${twoA}}{${aSq} + x^2}\\right\\}`,
    hint: `先找誰轉成 $\\frac{${twoA}}{${a}^2 + \\omega^2}$，再套 $F(x) \\to 2\\pi f(-\\omega)$（注意 $|-\\omega| = |\\omega|$）。`,
    steps: [
      {
        title: '寫出已知的基底轉換對',
        explanation: `由雙邊指數轉換知 $f(x) = e^{-${a}|x|}$：`,
        latex: `e^{-${a}|x|} \\xrightarrow{\\mathcal{F}} \\frac{${twoA}}{${a}^2 + \\omega^2}`,
      },
      {
        title: '套對偶理論 ω → x，x → -ω，外乘 2π',
        explanation: '因絕對值為偶函數 $|-\\omega| = |\\omega|$：',
        latex: `\\frac{${twoA}}{${aSq} + x^2} \\xrightarrow{\\mathcal{F}} 2\\pi e^{-${a}|-\\omega|} = ${ans}`,
      },
    ],
    answerLatex: ans,
  };
}

function genFourierFtOde(): QuizProblem {
  // Backward constructed from FB 20261223 課堂練習3: y'' + (a+b)y' + ab y = m(b-a) δ(x)
  const [a, b] = pickDistinct([1, 2, 3, 4, 5], 2).sort((x, y) => x - y);
  const m = pick([1, 2, 3]);
  const p = a + b;
  const q = a * b;
  const k = m * (b - a);

  const rhs = k === 1 ? '\\delta(x)' : `${k}\\delta(x)`;
  const eA = a === 1 ? 'e^{-x}' : `e^{-${a}x}`;
  const eB = b === 1 ? 'e^{-x}' : `e^{-${b}x}`;
  const ans = m === 1 ? `(${eA} - ${eB})H(x)` : `${m}(${eA} - ${eB})H(x)`;
  const pfCore = `\\frac{1}{${a} + i\\omega} - \\frac{1}{${b} + i\\omega}`;
  const pfFull = m === 1 ? pfCore : `${m}\\left(${pfCore}\\right)`;

  return {
    id: nextUid('ft-ode'),
    templateId: 'fourier-ft-ode',
    chapterKey: 'ch5',
    chapterLabel: 'Ch.05 傅立葉分析',
    topicTag: '5.6 F.T. 解二階 ODE（含脈衝）',
    sourceStyle: '仿 FB 20261223 課堂練習3',
    isExamStyle: true,
    promptText: '利用傅立葉轉換（$e^{-i\\omega x}$ 慣例）解下列微分方程：',
    promptLatex: `y'' + ${p}y' + ${q}y = ${rhs}`,
    hint: '在 $e^{-i\\omega x}$ 慣例下 $\\mathcal{F}\\{y\'\\}=i\\omega Y(\\omega),\\; \\mathcal{F}\\{y\'\'\\}=(i\\omega)^2 Y(\\omega),\\; \\mathcal{F}\\{\\delta(x)\\}=1$，拆成部分分式再逐項反轉換！',
    steps: [
      {
        title: '兩側同取 F.T.（e^(-iωx) 慣例）',
        explanation: '代入導數性質與 $\\mathcal{F}\\{\\delta(x)\\} = 1$：',
        latex: `\\left[(i\\omega)^2 + ${p}(i\\omega) + ${q}\\right] Y(\\omega) = ${k}`,
      },
      {
        title: '因式分解並做部分分式展開',
        explanation: `分母分解為 $(${a}+i\\omega)(${b}+i\\omega)$，係數差為 $${b}-${a}=${b - a}$：`,
        latex: `Y(\\omega) = \\frac{${k}}{(${a} + i\\omega)(${b} + i\\omega)} = ${pfFull}`,
      },
      {
        title: '套 CS 單邊指數表取反轉換',
        explanation: '由 $\\mathcal{F}^{-1}\\left\\{\\frac{1}{c + i\\omega}\\right\\} = e^{-cx}H(x)$ 得解：',
        latex: `y(x) = ${ans}`,
      },
    ],
    answerLatex: `y(x) = ${ans}`,
  };
}

/* ============================================================================
 * DEDICATED POST-MIDTERM FB HOMEWORK ("習題") PROCEDURAL GENERATORS
 * Strictly excludes all "課堂練習" posts — covers all 9 FB 習題 (11/11–12/23)
 * ========================================================================== */

function formatUnitStepArg(shift: number): string {
  if (shift === 0) return 'x';
  return shift > 0 ? `x - ${shift}` : `x + ${Math.abs(shift)}`;
}

function genFb1111BasicLt(): QuizProblem {
  const variant = pick(['exp', 'poly', 'trig', 'linear'] as const);

  if (variant === 'exp') {
    const a = pick([-5, -4, -3, -2, -1, 1, 2, 3, 4]);
    const b = pick([-7, -6, -5, -4, -3, -2, 2, 3, 4, 5]);
    const bStr = b > 0 ? `+ ${b}` : `- ${Math.abs(b)}`;
    const aTerm = a === 1 ? 't' : a === -1 ? '-t' : `${a}t`;
    const denom = shiftedVar('s', a);
    const ans = `\\frac{e^{${b}}}{${denom}} \\quad (s > ${a})`;

    return {
      id: nextUid('fb1111-exp'),
      templateId: 'fb-1111-basic-lt',
      chapterKey: 'ch4',
      chapterLabel: 'Ch.04 Laplace 轉換',
      topicTag: '4.1 基本 Laplace 轉換',
      sourceStyle: '仿 FB 20261111 習題',
      isExamStyle: true,
      promptText: '求下列函數（$t \\ge 0$）之 Laplace 轉換：',
      promptLatex: `\\mathcal{L}\\left\\{e^{${aTerm} ${bStr}}\\right\\}`,
      hint: `先把常數因子 $e^{${b}}$ 提到轉換外，再套 $\\mathcal{L}\\{e^{at}\\} = \\frac{1}{s-a}$！`,
      steps: [
        {
          title: '利用指數律拆出常數倍',
          explanation: `將 $e^{${aTerm} ${bStr}}$ 拆成 $e^{${b}} \\cdot e^{${aTerm}}$：`,
          latex: `\\mathcal{L}\\left\\{e^{${aTerm} ${bStr}}\\right\\} = e^{${b}}\\mathcal{L}\\left\\{e^{${aTerm}}\\right\\}`,
        },
        {
          title: '套用指數基本轉換表',
          explanation: `由 $\\mathcal{L}\\{e^{at}\\} = \\frac{1}{s-a}$ ($s > a$)：`,
          latex: ans,
        },
      ],
      answerLatex: ans,
    };
  }

  if (variant === 'poly') {
    const c = pick([1, 2, 3, 4]);
    const n = pick([3, 4, 5, 6]);
    const num = c * factorial(n);
    const fStr = c === 1 ? `t^{${n}}` : `${c}t^{${n}}`;
    const ans = `\\frac{${num}}{s^{${n + 1}}} \\quad (s > 0)`;

    return {
      id: nextUid('fb1111-poly'),
      templateId: 'fb-1111-basic-lt',
      chapterKey: 'ch4',
      chapterLabel: 'Ch.04 Laplace 轉換',
      topicTag: '4.1 基本 Laplace 轉換',
      sourceStyle: '仿 FB 20261111 習題',
      isExamStyle: true,
      promptText: '求下列函數（$t \\ge 0$）之 Laplace 轉換：',
      promptLatex: `\\mathcal{L}\\left\\{${fStr}\\right\\}`,
      hint: `直接套用冪次公式 $\\mathcal{L}\\{t^n\\} = \\frac{n!}{s^{n+1}}$（注意 $${n}! = ${factorial(n)}$）。`,
      steps: [
        {
          title: `代入 n = ${n} 套用冪次轉換式`,
          explanation: `別忘了分母次方是 $n + 1 = ${n + 1}$：`,
          latex: `${c === 1 ? '' : `${c}\\cdot`}\\frac{${n}!}{s^{${n + 1}}} = ${ans}`,
        },
      ],
      answerLatex: ans,
    };
  }

  if (variant === 'trig') {
    const c1 = pick([1, 2, 3, 4]);
    const c2 = pick([-4, -3, -2, -1, 1, 2, 3, 4]);
    const [k1, k2] = pickDistinct([2, 3, 4, 5, 6], 2);
    const expr = formatLinearCombination([
      { coef: c1, body: trigTerm('cos', k1) },
      { coef: c2, body: trigTerm('sin', k2) },
    ]);
    const num1 = c1 === 1 ? 's' : `${c1}s`;
    const num2 = Math.abs(c2) * k2;
    const sign2 = c2 > 0 ? '+' : '-';
    const ans = `\\frac{${num1}}{s^2 + ${k1 * k1}} ${sign2} \\frac{${num2}}{s^2 + ${k2 * k2}}`;

    return {
      id: nextUid('fb1111-trig'),
      templateId: 'fb-1111-basic-lt',
      chapterKey: 'ch4',
      chapterLabel: 'Ch.04 Laplace 轉換',
      topicTag: '4.1 基本 Laplace 轉換',
      sourceStyle: '仿 FB 20261111 習題',
      isExamStyle: true,
      promptText: '求下列函數（$t \\ge 0$）之 Laplace 轉換：',
      promptLatex: `\\mathcal{L}\\left\\{${expr}\\right\\}`,
      hint: '記口訣：$\\cos$ 分子是 $s$、$\\sin$ 分子是 $k$，分母皆為 $s^2 + k^2$。',
      steps: [
        {
          title: '線性拆分各自套三角基本表',
          explanation: `注意係數提出後分別乘上 $\\frac{s}{s^2+${k1 * k1}}$ 與 $\\frac{${k2}}{s^2+${k2 * k2}}$：`,
          latex: ans,
        },
      ],
      answerLatex: ans,
    };
  }

  const a = pick([-9, -7, -5, -3, 3, 4, 5, 6, 7, 8, 9]);
  const b = pick([-12, -8, -5, -3, 2, 3, 5, 6, 9, 11]);
  const expr = formatLinearCombination([
    { coef: a, body: 't' },
    { coef: b, body: '' },
  ]);
  const signB = b > 0 ? '+' : '-';
  const ans = `\\frac{${a}}{s^2} ${signB} \\frac{${Math.abs(b)}}{s}`;

  return {
    id: nextUid('fb1111-lin'),
    templateId: 'fb-1111-basic-lt',
    chapterKey: 'ch4',
    chapterLabel: 'Ch.04 Laplace 轉換',
    topicTag: '4.1 基本 Laplace 轉換',
    sourceStyle: '仿 FB 20261111 習題',
    isExamStyle: true,
    promptText: '求下列函數（$t \\ge 0$）之 Laplace 轉換：',
    promptLatex: `\\mathcal{L}\\left\\{${expr}\\right\\}`,
    hint: '套線性性質搭配 $\\mathcal{L}\\{t\\} = \\frac{1}{s^2}$ 與 $\\mathcal{L}\\{1\\} = \\frac{1}{s}$。',
    steps: [
      {
        title: '逐項套用基本公式',
        explanation: `將一次項與常數項分開轉換（$s > 0$）：`,
        latex: ans,
      },
    ],
    answerLatex: ans,
  };
}

function genFb1125Convolution(): QuizProblem {
  const isCosConst = pick([true, false]);

  if (isCosConst) {
    const w = pick([2, 3, 4, 5]);
    const c = pick([1, 2, 3, 4, 6]);
    const f = makeFrac(c, w);
    const coefStr = f.n === 1 && f.d === 1 ? '' : fracToLatex(f);
    const ans = `${coefStr}\\sin(${w}t)`;

    return {
      id: nextUid('fb1125-conv-cos'),
      templateId: 'fb-1125-convolution',
      chapterKey: 'ch4',
      chapterLabel: 'Ch.04 Laplace 轉換',
      topicTag: '4.6 摺積定義積分',
      sourceStyle: '仿 FB 20261125 習題1',
      isExamStyle: true,
      promptText: '利用摺積定義計算 $(f * g)(t)$：',
      promptLatex: `f(t) = \\cos(${w}t), \\qquad g(t) = ${c}`,
      hint: `套用定義 $(f*g)(t) = \\int_0^t f(\\tau)g(t-\\tau)\\,d\\tau$，此處 $g(t-\\tau) = ${c}$ 為常數！`,
      steps: [
        {
          title: '代入摺積定義積分',
          explanation: `將 $f(\\tau) = \\cos(${w}\\tau)$ 與 $g(t-\\tau) = ${c}$ 代入：`,
          latex: `(f*g)(t) = \\int_0^t ${c === 1 ? '' : `${c}`}\\cos(${w}\\tau)\\,d\\tau`,
        },
        {
          title: '直接積分並代入上下限',
          explanation: '下限 $\\sin 0 = 0$，簡化分數係數：',
          latex: `\\left.\\frac{${c}}{${w}}\\sin(${w}\\tau)\\right|_0^t = ${ans}`,
        },
      ],
      answerLatex: ans,
    };
  }

  const a = pick([1, 2, 3, 4]);
  const expStr = a === 1 ? 'e^{-t}' : `e^{-${a}t}`;
  const expTau = a === 1 ? 'e^{\\tau}' : `e^{${a}\\tau}`;
  const ans =
    a === 1 ? 't - 1 + e^{-t}' : `\\frac{${a}t - 1 + e^{-${a}t}}{${a * a}}`;

  return {
    id: nextUid('fb1125-conv-te'),
    templateId: 'fb-1125-convolution',
    chapterKey: 'ch4',
    chapterLabel: 'Ch.04 Laplace 轉換',
    topicTag: '4.6 摺積定義積分',
    sourceStyle: '仿 FB 20261125 習題1',
    isExamStyle: true,
    promptText: '利用摺積定義計算 $(f * g)(t)$：',
    promptLatex: `f(t) = t, \\qquad g(t) = ${expStr}`,
    hint: `寫出 $\\int_0^t \\tau e^{-${a === 1 ? '' : a}(t-\\tau)}\\,d\\tau$，先把與 $\\tau$ 無關的 $${expStr}$ 提到積分外再做一次分部積分！`,
    steps: [
      {
        title: `提出與 τ 無關的 ${expStr}`,
        explanation: '拆分指數 $e^{-a(t-\\tau)} = e^{-at}\\cdot e^{a\\tau}$：',
        latex: `(f*g)(t) = ${expStr}\\int_0^t \\tau ${expTau}\\,d\\tau`,
      },
      {
        title: '做一次分部積分並代入上下限',
        explanation: `利用 $\\int \\tau e^{a\\tau}\\,d\\tau = e^{a\\tau}\\left(\\frac{\\tau}{a} - \\frac{1}{a^2}\\right)$（此處 $a = ${a}$）：`,
        latex: `${expStr}\\left[${expTau}\\left(${a === 1 ? '\\tau - 1' : `\\frac{\\tau}{${a}} - \\frac{1}{${a * a}}`}\\right)\\right]_0^t = ${ans}`,
      },
    ],
    answerLatex: ans,
  };
}

function genFb1125IltTsin(): QuizProblem {
  const k = pick([2, 3, 4, 5, 6, 7]);
  const mult = pick([1, 3, 4, 5, 6]);
  const m = k * mult;
  const f = makeFrac(m, 2 * k);
  const coefStr = f.n === 1 && f.d === 1 ? '' : fracToLatex(f);
  const ans = `${coefStr}t\\sin(${k}t)`;

  return {
    id: nextUid('fb1125-ilt-tsin'),
    templateId: 'fb-1125-ilt-tsin',
    chapterKey: 'ch4',
    chapterLabel: 'Ch.04 Laplace 轉換',
    topicTag: '4.5 轉換的導數（反轉換）',
    sourceStyle: '仿 FB 20261125 習題1 Q3',
    isExamStyle: true,
    promptText: '求下列反 Laplace 轉換：',
    promptLatex: `\\mathcal{L}^{-1}\\!\\left\\{\\frac{${m}s}{(s^2 + ${k * k})^2}\\right\\}`,
    hint: `記得 $\\mathcal{L}\\{t\\sin(${k}t)\\} = -\\frac{d}{ds}\\left(\\frac{${k}}{s^2+${k * k}}\\right) = \\frac{${2 * k}s}{(s^2+${k * k})^2}$，只需比對分子常數倍率！`,
    steps: [
      {
        title: `寫出基準轉換式 L{t sin(${k}t)}`,
        explanation: '對 $\\sin kt$ 套用乘 $t$ 公式 $-\\frac{d}{ds}F(s)$：',
        latex: `\\mathcal{L}\\{t\\sin(${k}t)\\} = -\\frac{d}{ds}\\!\\left(\\frac{${k}}{s^2 + ${k * k}}\\right) = \\frac{${2 * k}s}{(s^2 + ${k * k})^2}`,
      },
      {
        title: `調整倍率 ${m}/${2 * k} 取反轉換`,
        explanation: '將係數提出即可直接讀出答案：',
        latex: `${coefStr || '1'}\\,\\mathcal{L}^{-1}\\!\\left\\{\\frac{${2 * k}s}{(s^2 + ${k * k})^2}\\right\\} = ${ans}`,
      },
    ],
    answerLatex: ans,
  };
}

function genFb1209SineSquare(): QuizProblem {
  const h = pick([1, 2, 3, 4, 5]);
  const p = pick(['pi', '1', '2', '3'] as const);
  const pLatex = p === 'pi' ? '\\pi' : p;
  const arg = p === 'pi' ? 'nx' : p === '1' ? 'n\\pi x' : `\\frac{n\\pi}{${p}}x`;
  const twoH = 2 * h;
  const ans = `f(x) = \\sum_{n=1}^{\\infty} \\frac{${twoH}\\bigl(1 - (-1)^n\\bigr)}{n\\pi}\\sin(${arg})`;

  return {
    id: nextUid('fb1209-sine-sq'),
    templateId: 'fb-1209-sine-square',
    chapterKey: 'ch5',
    chapterLabel: 'Ch.05 傅立葉分析',
    topicTag: '5.3 奇方波正弦級數展開',
    sourceStyle: '仿 FB 20261209 習題2',
    isExamStyle: true,
    promptText: '將下列奇函數方波展開為傅立葉正弦級數：',
    promptLatex: `f(x) = \\begin{cases} -${h}, & -${pLatex} < x < 0 \\\\ ${h}, & 0 < x < ${pLatex} \\end{cases}`,
    hint: `此為奇函數（$a_0 = a_n = 0$），套 $b_n = \\frac{2}{p}\\int_0^p ${h}\\sin(${arg})\\,dx$ 並將 $\\cos(n\\pi)$ 改寫成 $(-1)^n$。`,
    steps: [
      {
        title: '奇偶判別免算 a₀ 與 a_n',
        explanation: `因 $f(-x) = -f(x)$ 為奇函數，半週期 $p = ${pLatex}$，只剩 $b_n$：`,
        latex: `b_n = \\frac{2}{${pLatex}}\\int_0^{${pLatex}} ${h}\\sin(${arg})\\,dx`,
      },
      {
        title: '積分並以 cos(nπ) = (-1)^n 化簡',
        explanation: `不論 $p = ${pLatex}$ 為何，上下限代入皆化簡為同一形式：`,
        latex: `b_n = \\frac{${twoH}}{n\\pi}\\bigl[1 - \\cos(n\\pi)\\bigr] = \\frac{${twoH}\\bigl(1 - (-1)^n\\bigr)}{n\\pi}`,
      },
      {
        title: '寫出正弦級數展開式',
        explanation: `代回 $\\sum_{n=1}^{\\infty} b_n\\sin(${arg})$（僅奇數項存活）：`,
        latex: ans,
      },
    ],
    answerLatex: ans,
  };
}

function genFb1216FiBox(): QuizProblem {
  const k = pick([1, 2, 3, 4, 5]);
  const a = pick([1, 2, 3, 4, 5]);
  const isCos = pick([true, false]);
  const twoK = 2 * k;
  const aAlpha = a === 1 ? '\\alpha' : `${a}\\alpha`;

  if (isCos) {
    const ans = `f(x) = \\frac{${twoK}}{\\pi}\\int_0^{\\infty} \\frac{\\sin(${aAlpha})\\cos(\\alpha x)}{\\alpha}\\,d\\alpha`;
    return {
      id: nextUid('fb1216-fi-box-c'),
      templateId: 'fb-1216-fi-box',
      chapterKey: 'ch5',
      chapterLabel: 'Ch.05 傅立葉分析',
      topicTag: '5.5 餘弦傅立葉積分',
      sourceStyle: '仿 FB 20261216 習題',
      isExamStyle: true,
      promptText: '求下列函數之**餘弦**傅立葉積分（Cosine F.I.）：',
      promptLatex: `f(x) = \\begin{cases} ${k}, & 0 < x < ${a} \\\\ 0, & x > ${a} \\end{cases}`,
      hint: `偶延拓餘弦 F.I. 係數前面是 $\\frac{2}{\\pi}$，$A(\\alpha) = \\int_0^{${a}} ${k}\\cos(\\alpha t)\\,dt$！`,
      steps: [
        {
          title: '計算偶延拓頻譜係數 A(α)',
          explanation: `僅 $[0, ${a}]$ 非零，直接積分：`,
          latex: `A(\\alpha) = \\int_0^{${a}} ${k}\\cos(\\alpha t)\\,dt = \\frac{${k === 1 ? '' : k}\\sin(${aAlpha})}{\\alpha}`,
        },
        {
          title: '代回餘弦 F.I. 公式（別漏乘 2/π！）',
          explanation: '套 $f(x) = \\frac{2}{\\pi}\\int_0^\\infty A(\\alpha)\\cos(\\alpha x)\\,d\\alpha$：',
          latex: ans,
        },
      ],
      answerLatex: ans,
    };
  }

  const ans = `f(x) = \\frac{${twoK}}{\\pi}\\int_0^{\\infty} \\frac{\\bigl[1 - \\cos(${aAlpha})\\bigr]\\sin(\\alpha x)}{\\alpha}\\,d\\alpha`;
  return {
    id: nextUid('fb1216-fi-box-s'),
    templateId: 'fb-1216-fi-box',
    chapterKey: 'ch5',
    chapterLabel: 'Ch.05 傅立葉分析',
    topicTag: '5.5 正弦傅立葉積分',
    sourceStyle: '仿 FB 20261216 習題',
    isExamStyle: true,
    promptText: '求下列函數之**正弦**傅立葉積分（Sine F.I.）：',
    promptLatex: `f(x) = \\begin{cases} ${k}, & 0 < x < ${a} \\\\ 0, & x > ${a} \\end{cases}`,
    hint: `奇延拓正弦 F.I. 係數前面是 $\\frac{2}{\\pi}$，$B(\\alpha) = \\int_0^{${a}} ${k}\\sin(\\alpha t)\\,dt$！`,
    steps: [
      {
        title: '計算奇延拓頻譜係數 B(α)',
        explanation: `僅 $[0, ${a}]$ 非零，留意 $\\cos 0 = 1$：`,
        latex: `B(\\alpha) = \\int_0^{${a}} ${k}\\sin(\\alpha t)\\,dt = \\frac{${k === 1 ? '' : k}\\bigl[1 - \\cos(${aAlpha})\\bigr]}{\\alpha}`,
      },
      {
        title: '代回正弦 F.I. 公式（別漏乘 2/π！）',
        explanation: '套 $f(x) = \\frac{2}{\\pi}\\int_0^\\infty B(\\alpha)\\sin(\\alpha x)\\,d\\alpha$：',
        latex: ans,
      },
    ],
    answerLatex: ans,
  };
}

function genFb1216FiExpEval(): QuizProblem {
  const a = pick([2, 3, 4, 5, 6, 7]);
  const aSq = a * a;
  const twoA = 2 * a;
  const ans = `\\frac{\\pi}{${twoA}}`;

  return {
    id: nextUid('fb1216-fi-exp'),
    templateId: 'fb-1216-fi-exp-eval',
    chapterKey: 'ch5',
    chapterLabel: 'Ch.05 傅立葉分析',
    topicTag: '5.5 餘弦 F.I. 求定積分',
    sourceStyle: '仿 FB 20261216 習題2',
    isExamStyle: true,
    promptText: `先求 $f(x) = e^{-${a}x}\\;(x>0)$ 之餘弦 F.I.，再利用它求下列定積分：`,
    promptLatex: `\\int_0^{\\infty} \\frac{1}{${aSq} + \\alpha^2}\\,d\\alpha`,
    hint: `借用 Laplace 極限 $A(\\alpha) = \\mathcal{L}\\{\\cos\\alpha t\\}|_{s=${a}} = \\frac{${a}}{${aSq}+\\alpha^2}$，最後代入偶延拓連續點 $x = 0$！`,
    steps: [
      {
        title: `求 A(α) 並寫出餘弦 F.I.（前面乘 2/π）`,
        explanation: `利用 $A(\\alpha) = \\int_0^\\infty e^{-${a}t}\\cos(\\alpha t)\\,dt = \\frac{${a}}{${aSq}+\\alpha^2}$：`,
        latex: `e^{-${a}x} = \\frac{2}{\\pi}\\int_0^{\\infty} \\frac{${a}\\cos(\\alpha x)}{${aSq} + \\alpha^2}\\,d\\alpha = \\frac{${twoA}}{\\pi}\\int_0^{\\infty} \\frac{\\cos(\\alpha x)}{${aSq} + \\alpha^2}\\,d\\alpha`,
      },
      {
        title: '代入 x = 0（e⁰ = 1, cos 0 = 1）解出積分',
        explanation: '將 $\\frac{${twoA}}{\\pi}$ 移項到等號左側：',
        latex: `1 = \\frac{${twoA}}{\\pi}\\int_0^{\\infty} \\frac{1}{${aSq} + \\alpha^2}\\,d\\alpha \\implies \\int_0^{\\infty} \\frac{1}{${aSq} + \\alpha^2}\\,d\\alpha = ${ans}`,
      },
    ],
    answerLatex: ans,
  };
}

function genFb1216FtOneSidedPde(): QuizProblem {
  const c = pick([1, 2, 3, 4, 5]);
  const a = pick([2, 3, 4, 5, 6, 7]);
  const aSq = a * a;
  const fBody = c === 1 ? `e^{-${a}x}` : `${c}e^{-${a}x}`;
  const numLat = c === 1 ? `a + i\\alpha`.replace('a', `${a}`) : `${c}(${a} + i\\alpha)`;
  const ans = `\\frac{${numLat}}{${aSq} + \\alpha^2}`;

  return {
    id: nextUid('fb1216-ft-pde'),
    templateId: 'fb-1216-ft-onesided-pde',
    chapterKey: 'ch5',
    chapterLabel: 'Ch.05 傅立葉分析',
    topicTag: '5.6 單邊指數 F.T.（PDE 慣例）',
    sourceStyle: '仿 FB 20261216 習題3',
    isExamStyle: true,
    promptText: '使用 **PDE 慣例**（$e^{i\\alpha x}$）求下列函數之傅立葉轉換，並將分母有理化（不留 $i$）：',
    promptLatex: `f(x) = \\begin{cases} ${fBody}, & x > 0 \\\\ 0, & x < 0 \\end{cases}`,
    hint: `積分 $\\int_0^\\infty ${fBody} e^{i\\alpha x}\\,dx = \\frac{${c}}{${a} - i\\alpha}$，最後分子分母同乘共軛複數 $(${a} + i\\alpha)$！`,
    steps: [
      {
        title: '套 PDE 慣例定義直接積分',
        explanation: '僅 $[0, \\infty)$ 非零，上限趨近 $\\infty$ 時 $e^{-${a}x} \\to 0$：',
        latex: `\\mathcal{F}\\{f(x)\\} = \\int_0^{\\infty} ${fBody} e^{i\\alpha x}\\,dx = \\left.\\frac{${c === 1 ? '' : c}e^{(i\\alpha - ${a})x}}{i\\alpha - ${a}}\\right|_0^{\\infty} = \\frac{${c}}{${a} - i\\alpha}`,
      },
      {
        title: '分母有理化（老師叮嚀答案分母不留 i）',
        explanation: `同乘 $(${a} + i\\alpha)$ 消去虛數：`,
        latex: `\\frac{${c}}{${a} - i\\alpha}\\cdot\\frac{${a} + i\\alpha}{${a} + i\\alpha} = ${ans}`,
      },
    ],
    answerLatex: ans,
  };
}

function genFb1223FtShiftedBox(): QuizProblem {
  const k = pick([2, 3, 4, 5, 6]);
  const a = pick([2, 3, 4, 5, 6]);
  const x0 = pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]);
  const L = x0 - a;
  const R = x0 + a;
  const argL = formatUnitStepArg(L);
  const argR = formatUnitStepArg(R);
  const twoK = 2 * k;
  const phaseExp =
    x0 === 1
      ? 'e^{-i\\omega}'
      : x0 === -1
        ? 'e^{i\\omega}'
        : x0 > 0
          ? `e^{-i${x0}\\omega}`
          : `e^{i${Math.abs(x0)}\\omega}`;
  const ans = `${phaseExp}\\frac{${twoK}\\sin(${a}\\omega)}{\\omega}`;

  return {
    id: nextUid('fb1223-shift-box'),
    templateId: 'fb-1223-ft-shifted-box',
    chapterKey: 'ch5',
    chapterLabel: 'Ch.05 傅立葉分析',
    topicTag: '5.6 偏心方波 F.T.（時移特性）',
    sourceStyle: '仿 FB 20261223 習題1',
    isExamStyle: true,
    promptText: '使用 CS 慣例（$e^{-i\\omega x}$）與時移特性求下列偏心方波之傅立葉轉換：',
    promptLatex: `g(x) = ${k}\\bigl[H(${argL}) - H(${argR})\\bigr]`,
    hint: `先找區間 $[${L}, ${R}]$ 的中心點 $x_0 = \\frac{${L}+${R}}{2} = ${x0}$ 與半寬 $a = \\frac{${R}-(${L})}{2} = ${a}$！`,
    steps: [
      {
        title: `辨識中心點 x₀ = ${x0} 與半寬 a = ${a}`,
        explanation: `對稱方波基底 $f(x) = ${k}[H(x+${a}) - H(x-${a})]$，而 $g(x) = f(${formatUnitStepArg(x0)})$：`,
        latex: `F(\\omega) = \\frac{2\\cdot ${k}\\sin(${a}\\omega)}{\\omega} = \\frac{${twoK}\\sin(${a}\\omega)}{\\omega}`,
      },
      {
        title: `套時移特性乘上相位因子 ${phaseExp}`,
        explanation: `由 $f(x - x_0) \\xrightarrow{\\mathcal{F}} e^{-i\\omega x_0}F(\\omega)$（此處 $x_0 = ${x0}$）：`,
        latex: ans,
      },
    ],
    answerLatex: ans,
  };
}

export const QUIZ_TEMPLATES: QuizTemplateMeta[] = [
  // Ch.04 (12-9.pdf P.8 & IMG_3908.jpg core exam drills)
  {
    id: 'laplace-first-shift-poly',
    chapterKey: 'ch4',
    label: '第一平移 ℒ{tⁿ eᵃᵗ}',
    isExamStyle: true,
    isFbHomework: true,
    generate: genLaplaceFirstShiftPoly,
  },
  {
    id: 'laplace-first-shift-trig',
    chapterKey: 'ch4',
    label: '第一平移 ℒ{eᵃᵗ sin/cos}',
    isExamStyle: true,
    generate: genLaplaceFirstShiftTrig,
  },
  {
    id: 'laplace-t-times-trig',
    chapterKey: 'ch4',
    label: '乘 t 微分 ℒ{t sin/cos}',
    isExamStyle: true,
    isFbHomework: true,
    generate: genLaplaceTTimesTrig,
  },
  {
    id: 'ilt-power-linear',
    chapterKey: 'ch4',
    label: '反轉換配階乘',
    isExamStyle: true,
    isFbHomework: true,
    generate: genIltPowerLinear,
  },
  {
    id: 'ilt-complete-square',
    chapterKey: 'ch4',
    label: '反轉換配方法',
    isExamStyle: true,
    isFbHomework: true,
    generate: genIltCompleteSquare,
  },
  {
    id: 'ilt-partial-fractions-3',
    chapterKey: 'ch4',
    label: '三項部分分式遮蓋法',
    isExamStyle: true,
    isFbHomework: true,
    generate: genIltPartialFractions3,
  },
  {
    id: 'laplace-ivp-homog',
    chapterKey: 'ch4',
    label: 'Laplace 解齊性 IVP',
    isExamStyle: true,
    isFbHomework: true,
    generate: genLaplaceIvpHomog,
  },
  {
    id: 'laplace-ivp-nonhomog-poly',
    chapterKey: 'ch4',
    label: 'Laplace 解非齊性 IVP (多項式)',
    isExamStyle: true,
    isFbHomework: true,
    generate: genLaplaceIvpNonhomogPoly,
  },
  {
    id: 'laplace-ivp-nonhomog-exp',
    chapterKey: 'ch4',
    label: 'Laplace 解非齊性 IVP (指數)',
    isExamStyle: true,
    isFbHomework: true,
    generate: genLaplaceIvpNonhomogExp,
  },
  // Additional FB Homework ("習題") procedural templates (11/11–12/23)
  {
    id: 'fb-1111-basic-lt',
    chapterKey: 'ch4',
    label: 'FB 11/11 基本 L.T.',
    isExamStyle: true,
    isFbHomework: true,
    generate: genFb1111BasicLt,
  },
  {
    id: 'fb-1125-convolution',
    chapterKey: 'ch4',
    label: 'FB 11/25 摺積定義積分',
    isExamStyle: true,
    isFbHomework: true,
    generate: genFb1125Convolution,
  },
  {
    id: 'fb-1125-ilt-tsin',
    chapterKey: 'ch4',
    label: 'FB 11/25 反轉換 t sin kt',
    isExamStyle: true,
    isFbHomework: true,
    generate: genFb1125IltTsin,
  },
  {
    id: 'fb-1209-sine-square',
    chapterKey: 'ch5',
    label: 'FB 12/09 奇方波正弦級數',
    isExamStyle: true,
    isFbHomework: true,
    generate: genFb1209SineSquare,
  },
  {
    id: 'fb-1216-fi-box',
    chapterKey: 'ch5',
    label: 'FB 12/16 方波餘弦／正弦 F.I.',
    isExamStyle: true,
    isFbHomework: true,
    generate: genFb1216FiBox,
  },
  {
    id: 'fb-1216-fi-exp-eval',
    chapterKey: 'ch5',
    label: 'FB 12/16 餘弦 F.I. 求定積分',
    isExamStyle: true,
    isFbHomework: true,
    generate: genFb1216FiExpEval,
  },
  {
    id: 'fb-1216-ft-onesided-pde',
    chapterKey: 'ch5',
    label: 'FB 12/16 單邊指數 F.T. (PDE)',
    isExamStyle: true,
    isFbHomework: true,
    generate: genFb1216FtOneSidedPde,
  },
  {
    id: 'fb-1223-ft-shifted-box',
    chapterKey: 'ch5',
    label: 'FB 12/23 偏心方波 F.T.',
    isExamStyle: true,
    isFbHomework: true,
    generate: genFb1223FtShiftedBox,
  },
  // Ch.02
  {
    id: 'ode1-linear',
    chapterKey: 'ch2',
    label: '一階線性 ODE',
    generate: genOde1Linear,
  },
  {
    id: 'ode1-exact',
    chapterKey: 'ch2',
    label: '正合微分方程',
    generate: genOde1Exact,
  },
  {
    id: 'ode1-bernoulli',
    chapterKey: 'ch2',
    label: 'Bernoulli 方程',
    generate: genOde1Bernoulli,
  },
  // Ch.03
  {
    id: 'ode2-homog',
    chapterKey: 'ch3',
    label: '二階齊性常係數 ODE',
    generate: genOde2Homog,
  },
  {
    id: 'ode2-undetermined',
    chapterKey: 'ch3',
    label: '未定係數法（含重根）',
    isExamStyle: true,
    generate: genOde2Undetermined,
  },
  // Ch.05
  {
    id: 'fourier-odd-linear',
    chapterKey: 'ch5',
    label: '奇函數傅立葉展開',
    isExamStyle: true,
    generate: genFourierOddLinear,
  },
  {
    id: 'fourier-complex-exp',
    chapterKey: 'ch5',
    label: '複數傅立葉級數 cₙ',
    isExamStyle: true,
    generate: genFourierComplexExp,
  },
  {
    id: 'fourier-ft-combo',
    chapterKey: 'ch5',
    label: 'F.T. 常見函數組合技',
    isExamStyle: true,
    generate: genFourierFtCombo,
  },
  {
    id: 'fourier-ft-time-shift',
    chapterKey: 'ch5',
    label: 'F.T. 時移特性',
    isExamStyle: true,
    generate: genFourierFtTimeShift,
  },
  {
    id: 'fourier-ft-modulation',
    chapterKey: 'ch5',
    label: 'F.T. 調變反轉換配方',
    isExamStyle: true,
    generate: genFourierFtModulation,
  },
  {
    id: 'fourier-ft-duality',
    chapterKey: 'ch5',
    label: 'F.T. 對偶理論 Duality',
    isExamStyle: true,
    generate: genFourierFtDuality,
  },
  {
    id: 'fourier-ft-ode',
    chapterKey: 'ch5',
    label: 'F.T. 解二階 ODE（脈衝）',
    isExamStyle: true,
    generate: genFourierFtOde,
  },
];

/* ============================================================================
 * REAL CLASS-NOTE ORIGINAL PROBLEMS POOL (IMG_3908.jpg + all chapter EX)
 * ========================================================================== */

const IMG_3908_PROBLEMS: QuizProblem[] = [
  {
    id: 'orig-img3908-1a',
    templateId: 'ilt-power-linear',
    chapterKey: 'ch4',
    chapterLabel: 'Ch.04 Laplace 轉換',
    topicTag: '4.2 反轉換配階乘',
    sourceStyle: '課堂原題 IMG_3908.jpg 1a',
    isExamStyle: true,
    promptText: '求下列反 Laplace 轉換：',
    promptLatex: '\\mathcal{L}^{-1}\\left\\{\\frac{1}{s^2} - \\frac{48}{s^5}\\right\\}',
    hint: '把 $\\frac{48}{s^5}$ 的分子拆成 $2 \\times 24 = 2 \\times 4!$ 即可直接反查。',
    steps: [
      {
        title: '將分子配成階乘形式',
        explanation: '因為 $4! = 24$，而 $48 = 2 \\times 24$：',
        latex: '\\frac{1}{s^2} - \\frac{48}{s^5} = \\frac{1!}{s^2} - 2\\cdot\\frac{4!}{s^5}',
      },
      {
        title: '直接取反轉換',
        explanation: '套用 $\\mathcal{L}^{-1}\\{\\frac{n!}{s^{n+1}}\\} = t^n$：',
        latex: '\\mathcal{L}^{-1}\\left\\{\\frac{1}{s^2} - \\frac{48}{s^5}\\right\\} = t - 2t^4',
      },
    ],
    answerLatex: 't - 2t^4',
  },
  {
    id: 'orig-img3908-1b',
    templateId: 'ilt-partial-fractions-3',
    chapterKey: 'ch4',
    chapterLabel: 'Ch.04 Laplace 轉換',
    topicTag: '4.2 三項部分分式遮蓋法',
    sourceStyle: '課堂原題 IMG_3908.jpg 1b',
    isExamStyle: true,
    promptText: '利用部分分式展開求下列反 Laplace 轉換：',
    promptLatex: '\\mathcal{L}^{-1}\\left\\{\\frac{s}{(s-2)(s-3)(s-6)}\\right\\}',
    hint: '設為 $\\frac{A}{s-2}+\\frac{B}{s-3}+\\frac{C}{s-6}$，遮蓋法分別代入 $s = 2, 3, 6$。',
    steps: [
      {
        title: '部分分式展開',
        explanation: '分母為三個相異一次因式：',
        latex: '\\frac{s}{(s-2)(s-3)(s-6)} = \\frac{A}{s-2} + \\frac{B}{s-3} + \\frac{C}{s-6}',
      },
      {
        title: '遮蓋法求 A, B, C',
        explanation: '分別代入 $s=2,\\; s=3,\\; s=6$：',
        latex: 'A = \\frac{2}{(-1)(-4)} = \\frac{1}{2}, \\quad B = \\frac{3}{(1)(-3)} = -1, \\quad C = \\frac{6}{(4)(3)} = \\frac{1}{2}',
      },
      {
        title: '逐項取反轉換',
        explanation: '三項皆套用 $\\mathcal{L}^{-1}\\{\\frac{1}{s-a}\\} = e^{at}$：',
        latex: '\\frac{1}{2}e^{2t} - e^{3t} + \\frac{1}{2}e^{6t}',
      },
    ],
    answerLatex: '\\frac{1}{2}e^{2t} - e^{3t} + \\frac{1}{2}e^{6t}',
  },
  {
    id: 'orig-img3908-2a',
    templateId: 'laplace-ivp-homog',
    chapterKey: 'ch4',
    chapterLabel: 'Ch.04 Laplace 轉換',
    topicTag: '4.2 Laplace 解齊性 IVP',
    sourceStyle: '課堂原題 IMG_3908.jpg 2a',
    isExamStyle: true,
    promptText: '利用 Laplace 轉換解下列初值問題 (IVP)：',
    promptLatex: "y'' - \\frac{1}{4}y = 0, \\quad y(0) = 12, \\; y'(0) = 0",
    hint: '取轉換後得 $(s^2 - \\frac{1}{4})Y(s) = 12s$，注意分母是減號 $\\left(s^2 - (\\frac{1}{2})^2\\right)$，反轉換為雙曲餘弦 $\\cosh$！',
    steps: [
      {
        title: '兩邊取 Laplace 轉換',
        explanation: '代入 $y(0) = 12,\\; y\'(0) = 0$：',
        latex: '[s^2 Y(s) - 12s - 0] - \\frac{1}{4}Y(s) = 0',
      },
      {
        title: '解出 Y(s)',
        explanation: '將 $\\frac{1}{4}$ 改寫成 $(\\frac{1}{2})^2$：',
        latex: 'Y(s) = 12\\cdot\\frac{s}{s^2 - \\left(\\frac{1}{2}\\right)^2}',
      },
      {
        title: '反轉換得解',
        explanation: '對照 $\\mathcal{L}^{-1}\\{\\frac{s}{s^2 - k^2}\\} = \\cosh kt$：',
        latex: 'y(t) = 12\\cosh\\frac{1}{2}t',
      },
    ],
    answerLatex: 'y(t) = 12\\cosh\\frac{1}{2}t',
  },
  {
    id: 'orig-img3908-2b',
    templateId: 'laplace-ivp-nonhomog-poly',
    chapterKey: 'ch4',
    chapterLabel: 'Ch.04 Laplace 轉換',
    topicTag: '4.2 Laplace 解非齊性 IVP',
    sourceStyle: '課堂原題 IMG_3908.jpg 2b',
    isExamStyle: true,
    promptText: '利用 Laplace 轉換解下列初值問題 (IVP)：',
    promptLatex: "y'' - 3y' + 2y = 4t - 8, \\quad y(0) = 2, \\; y'(0) = 7",
    hint: '展開 $-3\\mathcal{L}\\{y\'\\} = -3[sY-2] = -3sY + 6$，通分後拆成 $\\frac{A}{s^2}+\\frac{B}{s-1}+\\frac{C}{s-2}+\\frac{D}{s}$！',
    steps: [
      {
        title: '兩邊取 Laplace 轉換並代入初值',
        explanation: '注意 $-3(-2) = +6$，整理常數項 $-7+6 = -1$ 移到右側變成 $+1$：',
        latex: '(s^2 - 3s + 2)Y(s) = (2s + 1) + \\frac{4}{s^2} - \\frac{8}{s}',
      },
      {
        title: '通分並設四項部分分式',
        explanation: '分母分解為 $s^2(s-1)(s-2)$：',
        latex: 'Y(s) = \\frac{2s^3 + s^2 - 8s + 4}{s^2(s-1)(s-2)} = \\frac{A}{s^2} + \\frac{B}{s-1} + \\frac{C}{s-2} + \\frac{D}{s}',
      },
      {
        title: '求係數 A, B, C, D',
        explanation: '以遮蓋法求 $A, B, C$，再比較 $s^3$ 係數 $2 = B + C + D$ 得 $D = -1$：',
        latex: 'A = 2, \\quad B = 1, \\quad C = 2, \\quad D = -1 \\implies Y(s) = \\frac{2}{s^2} + \\frac{1}{s-1} + \\frac{2}{s-2} - \\frac{1}{s}',
      },
      {
        title: '逐項取反轉換得解',
        explanation: '四項皆為基本轉換，直接寫出解答：',
        latex: 'y(t) = 2t + e^t + 2e^{2t} - 1',
      },
    ],
    answerLatex: 'y(t) = 2t + e^t + 2e^{2t} - 1',
  },
];

function mapChapterIdToKey(chapterId: string): QuizChapterKey | null {
  if (chapterId.includes('first-order')) return 'ch2';
  if (chapterId.includes('higher-order')) return 'ch3';
  if (chapterId.includes('laplace')) return 'ch4';
  if (chapterId.includes('fourier')) return 'ch5';
  return null;
}

export function buildOriginalNotePool(chapters: ChapterModule[]): QuizProblem[] {
  const pool: QuizProblem[] = [...IMG_3908_PROBLEMS];

  for (const ch of chapters) {
    if (ch.isConceptOnly) continue;
    const key = mapChapterIdToKey(ch.id);
    if (!key) continue;

    for (const topic of ch.topics) {
      for (const unit of topic.derivations) {
        if (unit.kind !== 'worked-example' || !unit.promptLatex) continue;
        const cleanTitle = unit.title.replace(
          /^(課堂經典母題\s*\d*|課堂母題\s*\d*|課堂原題\s*\d*|課堂例題|課堂習題|課堂範例實戰|課堂範例判別|課堂練習)\s*(?:（[^）]*）)?\s*[:：]\s*/,
          ''
        );
        const is129P8 = unit.subtitle.includes('12/9 P.8') || unit.subtitle.includes('12/9 p.8');
        const isFtOrFi = topic.code === '5.5' || topic.code === '5.6';
        pool.push({
          id: `orig-${unit.id}`,
          templateId: `orig-${unit.id}`,
          chapterKey: key,
          chapterLabel: `Ch.${ch.number} ${ch.title}`,
          topicTag: `${topic.code} ${topic.title}`,
          sourceStyle: is129P8 ? '課堂原題 12-9.pdf p.8' : `課堂原題 ${topic.code}`,
          isExamStyle: is129P8 || key === 'ch4' || isFtOrFi,
          promptText: cleanTitle,
          promptLatex: unit.promptLatex,
          hint: unit.steps[0]
            ? `起手方向：${unit.steps[0].title}（參考 ${topic.code} ${topic.title}）。`
            : `參考 ${topic.code} ${topic.title} 核心公式。`,
          steps: unit.steps.map((s) => ({
            title: s.title,
            explanation: s.explanation,
            latex: s.latex,
          })),
          answerLatex: unit.finalLatex,
        });
      }
    }
  }

  return pool;
}

export const FB_HOMEWORK_TEMPLATE_COUNT = QUIZ_TEMPLATES.filter(
  (t) => t.isFbHomework
).length;

export function generateFbHomeworkBatch(
  selectedChapters: QuizChapterKey[],
  count: number
): QuizProblem[] {
  let templates = QUIZ_TEMPLATES.filter(
    (t) => t.isFbHomework && selectedChapters.includes(t.chapterKey)
  );
  if (templates.length === 0) {
    templates = QUIZ_TEMPLATES.filter((t) => t.isFbHomework);
  }

  const chosen: QuizTemplateMeta[] = [];
  if (count <= templates.length) {
    chosen.push(...pickDistinct(templates, count));
  } else {
    chosen.push(...pickDistinct(templates, templates.length));
    while (chosen.length < count) {
      chosen.push(pick(templates));
    }
  }

  return chosen.map((tpl) => tpl.generate());
}

export function generateProceduralBatch(
  selectedChapters: QuizChapterKey[],
  onlyExamStyle: boolean,
  count: number
): QuizProblem[] {
  let templates = QUIZ_TEMPLATES.filter((t) => selectedChapters.includes(t.chapterKey));
  if (onlyExamStyle) {
    const examFiltered = templates.filter((t) => t.isExamStyle);
    if (examFiltered.length > 0) templates = examFiltered;
  }
  if (templates.length === 0) templates = QUIZ_TEMPLATES;

  const chosen: QuizTemplateMeta[] = [];
  if (count <= templates.length) {
    chosen.push(...pickDistinct(templates, count));
  } else {
    chosen.push(...pickDistinct(templates, templates.length));
    while (chosen.length < count) {
      chosen.push(pick(templates));
    }
  }

  return chosen.map((tpl) => tpl.generate());
}

export function regenerateSameTemplate(
  templateId: string,
  originalPool: QuizProblem[]
): QuizProblem | null {
  const tpl = QUIZ_TEMPLATES.find((t) => t.id === templateId);
  if (tpl) return tpl.generate();
  const samePool = originalPool.filter((p) => p.templateId !== templateId);
  if (samePool.length > 0) return pick(samePool);
  return null;
}
