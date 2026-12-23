/* 材料力学计算内核 v0.2 / Mechanics of Materials Core v0.2；无外部依赖。所有内部计算统一采用 N、mm、MPa。 */
(function (root) {
  'use strict';

  class InputError extends Error {
    constructor(message) {
      super(message);
      this.name = 'InputError';
    }
  }

  const isEn = input => !!(input && input.lang === 'en');

  const FIELD_LABELS = {
    F: ['轴力 F', 'Axial force F'],
    A: ['面积 A', 'Cross-sectional area A'],
    L: ['长度 L', 'Length L'],
    L_span: ['跨长 L', 'Span length L'],
    E: ['弹性模量 E', 'Elastic modulus E'],
    T: ['扭矩 T', 'Torque T'],
    D: ['外径 D', 'Outer diameter D'],
    D_circle: ['圆截面直径 D', 'Circle diameter D'],
    d: ['内径 d', 'Inner diameter d'],
    G: ['剪切模量 G', 'Shear modulus G'],
    P: ['集中载荷 P', 'Point load P'],
    P_mid: ['跨中集中载荷 P', 'Midspan point load P'],
    P_end: ['自由端集中载荷 P', 'Free-end point load P'],
    q: ['均布载荷集度 q', 'Distributed load intensity q'],
    a: ['载荷位置 a', 'Load position a'],
    I: ['截面惯性矩 I', 'Second moment of area I'],
    W: ['截面系数 W', 'Section modulus W'],
    b: ['截面宽度 b', 'Section width b'],
    h: ['截面高度 h', 'Section height h']
  };

  const lbl = (key, en) => FIELD_LABELS[key][en ? 1 : 0];

  function number(v, label, min = -Infinity, strict = false, en = false) {
    if ((typeof v !== 'number' && typeof v !== 'string') || (typeof v === 'string' && !v.trim())) {
      throw new InputError(en ? `${label} is required.` : `${label}不能为空。`);
    }
    if (typeof v === 'string' && !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(v.trim())) {
      throw new InputError(en ? `${label} must be a valid decimal number.` : `${label}必须是十进制数。`);
    }
    const n = Number(v);
    if (!Number.isFinite(n)) {
      throw new InputError(en ? `${label} must be a finite number.` : `${label}必须为有限数值。`);
    }
    if (typeof v === 'string' && n === 0 && /[1-9]/.test(v.trim().split(/[eE]/)[0])) {
      throw new InputError(en ? `${label} underflows the representable numeric range.` : `${label}超出可表示数值范围。`);
    }
    if (strict ? n <= min : n < min) {
      throw new InputError(en
        ? `${label} must be ${strict ? 'greater than' : 'greater than or equal to'} ${min}.`
        : `${label}必须${strict ? '大于' : '不小于'} ${min}。`);
    }
    return n === 0 ? 0 : n;
  }

  const positive = (v, label, en = false) => number(v, label, 0, true, en);

  function finite(v, label, nonzero = false, en = false) {
    if (!Number.isFinite(v) || (nonzero && v === 0)) {
      throw new InputError(en
        ? `${label} is outside the reliable numeric range; please check input magnitudes.`
        : `${label}超出可可靠计算的数值范围，请检查输入量级。`);
    }
    return v === 0 ? 0 : v;
  }

  const gpa = (v, label, en = false) => finite(positive(v, label, en) * 1000, label, true, en);

  function optionalPositive(v, label, en = false) {
    return v == null || (typeof v === 'string' && !v.trim()) ? null : positive(v, label, en);
  }

  function checked(values, en = false) {
    Object.entries(values).forEach(([k, v]) => {
      if (typeof v === 'number') finite(v, k, false, en);
    });
    return values;
  }

  /* 1. 轴向拉压（保留 v0.1 接口与返回值） */
  function axial(input) {
    const en = isEn(input);
    const F = number(input.F, lbl('F', en), -Infinity, false, en);
    const A = positive(input.A, lbl('A', en), en);
    const L = positive(input.L, lbl('L', en), en);
    const E = gpa(input.E, lbl('E', en), en);
    const stress = finite(F / A, en ? 'Normal stress' : '正应力', F !== 0, en);
    const strain = finite(stress / E, en ? 'Normal strain' : '线应变', F !== 0, en);
    const delta = finite(strain * L, en ? 'Axial elongation' : '轴向变形', F !== 0, en);
    const microstrain = finite(strain * 1e6, en ? 'Microstrain' : '微应变', F !== 0, en);
    return checked({ stress, strain, microstrain, delta }, en);
  }

  /* 2. 圆轴扭转（保留 v0.1 接口与返回值） */
  function torsion(input) {
    const en = isEn(input);
    const T = finite(number(input.T, lbl('T', en), -Infinity, false, en) * 1000, en ? 'Torque' : '扭矩', false, en);
    const D = positive(input.D, lbl('D', en), en);
    const d = number(input.d, lbl('d', en), 0, false, en);
    const L = positive(input.L, lbl('L', en), en);
    const G = gpa(input.G, lbl('G', en), en);
    if (d >= D) throw new InputError(en ? 'Inner diameter d must be smaller than outer diameter D.' : '内径 d 必须小于外径 D。');
    const J = finite(Math.PI / 32 * (D - d) * (D + d) * (D * D + d * d), en ? 'Polar moment of area J' : '极惯性矩 J', true, en);
    const Wp = finite(J / (D / 2), en ? 'Polar section modulus Wp' : '抗扭截面系数 Wp', true, en);
    const tau = finite(T / Wp, en ? 'Signed shear stress' : '外缘有符号切应力', T !== 0, en);
    const theta = finite(T / G / J * L, en ? 'Angle of twist' : '扭转角', T !== 0, en);
    const degrees = finite(theta * 180 / Math.PI, en ? 'Angle of twist (deg)' : '扭转角（度）', T !== 0, en);
    return checked({ J, Wp, tau, tauMax: Math.abs(tau), theta, degrees }, en);
  }

  /* 3. 简支梁跨中集中载荷（保留 v0.1 接口与全部 7 个数值字段，确保向后兼容） */
  function beam(input) {
    const en = isEn(input);
    const P = number(input.P, lbl('P', en), -Infinity, false, en);
    const L = positive(input.L, lbl('L_span', en), en);
    const E = gpa(input.E, lbl('E', en), en);
    const I = positive(input.I, lbl('I', en), en);
    const W = optionalPositive(input.W, lbl('W', en), en);
    const reaction = finite(P / 2, en ? 'Support reaction' : '支反力', P !== 0, en);
    const moment = finite(P / 4 * L, en ? 'Midspan bending moment' : '跨中弯矩', P !== 0, en);
    const deflection = finite(P / 48 / E / I * L * L * L, en ? 'Midspan deflection' : '跨中挠度', P !== 0, en);
    const bendingStress = W === null ? null : finite(Math.abs(moment) / W, en ? 'Bending stress magnitude' : '弯曲正应力幅值', P !== 0, en);
    return checked({
      reactionA: reaction,
      reactionB: reaction,
      shearMax: Math.abs(reaction),
      moment,
      momentNm: finite(moment / 1000, en ? 'Midspan bending moment (N·m)' : '跨中弯矩（N·m）', P !== 0, en),
      deflection,
      bendingStress
    }, en);
  }

  /* 4. 截面几何性质计算（v0.2 新增：矩形、实心圆、空心圆） */
  function section(input) {
    const en = isEn(input);
    const type = input && input.type;
    if (type === 'rect') {
      const b = positive(input.b, lbl('b', en), en);
      const h = positive(input.h, lbl('h', en), en);
      const A = finite(b * h, en ? 'Area A' : '截面面积 A', true, en);
      const Ix = finite(b * h * h * h / 12, en ? 'Second moment of area Ix' : '形心轴惯性矩 Ix', true, en);
      const Iy = finite(h * b * b * b / 12, en ? 'Second moment of area Iy' : '形心轴惯性矩 Iy', true, en);
      const Wx = finite(b * h * h / 6, en ? 'Section modulus Wx' : '抗弯截面系数 Wx', true, en);
      const Wy = finite(h * b * b / 6, en ? 'Section modulus Wy' : '抗弯截面系数 Wy', true, en);
      return {
        type: 'rect',
        b,
        h,
        A,
        Ix,
        Iy,
        Wx,
        Wy,
        J: null,
        Wp: null,
        isCircular: false,
        transfer: {
          axial: { A },
          torsion: null,
          beamX: { I: Ix, W: Wx },
          beamY: { I: Iy, W: Wy }
        }
      };
    }
    if (type === 'circle') {
      const D = positive(input.D, lbl('D_circle', en), en);
      const A = finite(Math.PI / 4 * D * D, en ? 'Area A' : '截面面积 A', true, en);
      const Ix = finite(Math.PI / 64 * D * D * D * D, en ? 'Second moment of area Ix' : '形心轴惯性矩 Ix', true, en);
      const Wx = finite(Math.PI / 32 * D * D * D, en ? 'Section modulus Wx' : '抗弯截面系数 Wx', true, en);
      const J = finite(Math.PI / 32 * D * D * D * D, en ? 'Polar moment of area J' : '极惯性矩 J', true, en);
      const Wp = finite(Math.PI / 16 * D * D * D, en ? 'Polar section modulus Wp' : '抗扭截面系数 Wp', true, en);
      return {
        type: 'circle',
        D,
        d: 0,
        A,
        Ix,
        Iy: Ix,
        Wx,
        Wy: Wx,
        J,
        Wp,
        isCircular: true,
        transfer: {
          axial: { A },
          torsion: { D, d: 0 },
          beamX: { I: Ix, W: Wx },
          beamY: { I: Ix, W: Wx }
        }
      };
    }
    if (type === 'hollow') {
      const D = positive(input.D, lbl('D', en), en);
      const d = positive(input.d, lbl('d', en), en);
      if (d >= D) {
        throw new InputError(en
          ? 'Hollow circle inner diameter d must be smaller than outer diameter D.'
          : '空心圆内径 d 必须小于外径 D。');
      }
      const diff = D - d;
      const sum = D + d;
      const sqSum = D * D + d * d;
      const A = finite(Math.PI / 4 * diff * sum, en ? 'Area A' : '截面面积 A', true, en);
      const Ix = finite(Math.PI / 64 * diff * sum * sqSum, en ? 'Second moment of area Ix' : '形心轴惯性矩 Ix', true, en);
      const Wx = finite(Ix / (D / 2), en ? 'Section modulus Wx' : '抗弯截面系数 Wx', true, en);
      const J = finite(Math.PI / 32 * diff * sum * sqSum, en ? 'Polar moment of area J' : '极惯性矩 J', true, en);
      const Wp = finite(J / (D / 2), en ? 'Polar section modulus Wp' : '抗扭截面系数 Wp', true, en);
      return {
        type: 'hollow',
        D,
        d,
        A,
        Ix,
        Iy: Ix,
        Wx,
        Wy: Wx,
        J,
        Wp,
        isCircular: true,
        transfer: {
          axial: { A },
          torsion: { D, d },
          beamX: { I: Ix, W: Wx },
          beamY: { I: Ix, W: Wx }
        }
      };
    }
    throw new InputError(en
      ? 'Unsupported cross-section type. Choose Rectangle, Solid Circle, or Hollow Circle.'
      : '不支持的截面类型，请选择矩形、实心圆或空心圆。');
  }

  /* 5. 扩展梁内力与挠度计算（v0.2 新增：5 种经典静定梁工况 + 精确分段 Q(x)/M(x) 数据） */
  function beamCase(input) {
    const en = isEn(input);
    const caseType = input && input.caseType;
    const L = positive(input.L, lbl('L_span', en), en);
    const E = gpa(input.E, lbl('E', en), en);
    const I = positive(input.I, lbl('I', en), en);
    const W = optionalPositive(input.W, lbl('W', en), en);
    const EI = finite(E * I, en ? 'Flexural rigidity EI' : '抗弯刚度 EI', true, en);

    if (caseType === 'ss_center') {
      const P = number(input.P, lbl('P_mid', en), -Infinity, false, en);
      const half = finite(L / 2, en ? 'Midspan position' : '跨中位置', true, en);
      const reactionA = finite(P / 2, 'RA', P !== 0, en);
      const reactionB = reactionA;
      const momentExtreme = finite(P * L / 4, 'Mmid', P !== 0, en);
      const momentExtremeNm = finite(momentExtreme / 1000, 'Mmid (N·m)', P !== 0, en);
      const deflection = finite(P / 48 / EI * L * L * L, 'vmid', P !== 0, en);
      const bendingStress = W === null ? null : finite(Math.abs(momentExtreme) / W, en ? 'Bending stress' : '弯曲正应力幅值', P !== 0, en);
      return {
        caseType,
        supportType: 'simply-supported',
        L,
        a: half,
        b: half,
        loadValue: P,
        loadUnit: 'N',
        reactionA,
        reactionB,
        momentA: null,
        momentANm: null,
        shearMax: Math.abs(reactionA),
        shearMaxPos: en ? 'Full span (0 < x < L/2 and L/2 < x < L, opposite signs)' : '全跨（0 < x < L/2 与 L/2 < x < L，符号相反）',
        momentExtreme,
        momentExtremeNm,
        momentExtremePos: half,
        momentExtremePosLabel: en ? 'Midspan x = L/2' : '跨中 x = L/2',
        bendingStress,
        deflection,
        deflectionLabel: en ? 'Midspan deflection vmid (maximum)' : '跨中挠度 vmid（最大挠度）',
        deflectionMax: deflection,
        deflectionMaxX: half,
        deflectionAtLoad: deflection,
        deflectionMid: deflection,
        shearSegments: [
          [{ x: 0, y: reactionA }, { x: half, y: reactionA }],
          [{ x: half, y: -reactionB }, { x: L, y: -reactionB }]
        ],
        shearJumps: P === 0 ? [] : [
          { x: 0, from: 0, to: reactionA, delta: reactionA, label: 'RA' },
          { x: half, from: reactionA, to: -reactionB, delta: -P, label: en ? 'Point load P jump' : '集中力 P 跳变' },
          { x: L, from: -reactionB, to: 0, delta: reactionB, label: 'RB' }
        ],
        shearZeros: [],
        momentPoints: [
          { x: 0, y: 0, yNm: 0 },
          { x: half, y: momentExtreme, yNm: momentExtremeNm },
          { x: L, y: 0, yNm: 0 }
        ],
        momentJumps: [],
        momentZeros: [0, L],
        momentExtremes: [{ x: half, y: momentExtreme, yNm: momentExtremeNm, label: 'Mmid' }]
      };
    }

    if (caseType === 'ss_point') {
      const P = number(input.P, lbl('P', en), -Infinity, false, en);
      const a = positive(input.a, lbl('a', en), en);
      if (a >= L) {
        throw new InputError(en
          ? 'Load position a must be strictly between 0 and span length L.'
          : '载荷位置 a 必须大于 0 且小于跨长 L。');
      }
      const b = finite(L - a, 'b', true, en);
      const reactionA = finite(P * b / L, 'RA', P !== 0, en);
      const reactionB = finite(P * a / L, 'RB', P !== 0, en);
      const shearMax = Math.max(Math.abs(reactionA), Math.abs(reactionB));
      const shearMaxPos = Math.abs(reactionA) > Math.abs(reactionB)
        ? (en ? 'Left segment 0 < x < a' : '左段 0 < x < a')
        : Math.abs(reactionB) > Math.abs(reactionA)
          ? (en ? 'Right segment a < x < L' : '右段 a < x < L')
          : (en ? 'Equal magnitude on both segments' : '左右两段幅值相等');
      const momentExtreme = finite(P * a * b / L, 'M(a)', P !== 0, en);
      const momentExtremeNm = finite(momentExtreme / 1000, 'M(a) (N·m)', P !== 0, en);
      const deflectionAtLoad = finite((P * a * a / (3 * EI)) * (b * b / L), 'v(a)', P !== 0, en);
      const s = Math.min(a, b);
      const deflectionMid = finite((P * s / (48 * EI)) * (3 * L * L - 4 * s * s), 'v(L/2)', P !== 0, en);
      let deflectionMaxX;
      let deflectionMax;
      if (a >= b) {
        const term = finite(L * L - b * b, 'L² - b²', true, en);
        deflectionMaxX = finite(Math.sqrt(term / 3), 'xv', true, en);
        deflectionMax = finite((P * b * Math.pow(term, 1.5)) / (9 * Math.sqrt(3) * EI * L), 'vmax', P !== 0, en);
      } else {
        const term = finite(L * L - a * a, 'L² - a²', true, en);
        deflectionMaxX = finite(L - Math.sqrt(term / 3), 'xv', true, en);
        deflectionMax = finite((P * a * Math.pow(term, 1.5)) / (9 * Math.sqrt(3) * EI * L), 'vmax', P !== 0, en);
      }
      const bendingStress = W === null ? null : finite(Math.abs(momentExtreme) / W, en ? 'Bending stress' : '弯曲正应力幅值', P !== 0, en);
      return {
        caseType,
        supportType: 'simply-supported',
        L,
        a,
        b,
        loadValue: P,
        loadUnit: 'N',
        reactionA,
        reactionB,
        momentA: null,
        momentANm: null,
        shearMax,
        shearMaxPos,
        momentExtreme,
        momentExtremeNm,
        momentExtremePos: a,
        momentExtremePosLabel: en ? 'Under load x = a' : '载荷处 x = a',
        bendingStress,
        deflection: deflectionMax,
        deflectionLabel: en ? 'Maximum deflection vmax (at xv on longer segment)' : '最大挠度 vmax（位于长段 xv 处）',
        deflectionMax,
        deflectionMaxX,
        deflectionAtLoad,
        deflectionMid,
        shearSegments: [
          [{ x: 0, y: reactionA }, { x: a, y: reactionA }],
          [{ x: a, y: -reactionB }, { x: L, y: -reactionB }]
        ],
        shearJumps: P === 0 ? [] : [
          { x: 0, from: 0, to: reactionA, delta: reactionA, label: 'RA' },
          { x: a, from: reactionA, to: -reactionB, delta: -P, label: en ? 'Point load P jump' : '集中力 P 跳变' },
          { x: L, from: -reactionB, to: 0, delta: reactionB, label: 'RB' }
        ],
        shearZeros: [],
        momentPoints: [
          { x: 0, y: 0, yNm: 0 },
          { x: a, y: momentExtreme, yNm: momentExtremeNm },
          { x: L, y: 0, yNm: 0 }
        ],
        momentJumps: [],
        momentZeros: [0, L],
        momentExtremes: [{ x: a, y: momentExtreme, yNm: momentExtremeNm, label: 'M(a)' }]
      };
    }

    if (caseType === 'ss_udl') {
      const q = number(input.q, lbl('q', en), -Infinity, false, en);
      const half = finite(L / 2, en ? 'Midspan position' : '跨中位置', true, en);
      const reactionA = finite(q * L / 2, 'RA', q !== 0, en);
      const reactionB = reactionA;
      const momentExtreme = finite(q * L * L / 8, 'Mmax', q !== 0, en);
      const momentExtremeNm = finite(momentExtreme / 1000, 'Mmax (N·m)', q !== 0, en);
      const deflection = finite((5 * q / (384 * EI)) * L * L * L * L, 'vmid', q !== 0, en);
      const bendingStress = W === null ? null : finite(Math.abs(momentExtreme) / W, en ? 'Bending stress' : '弯曲正应力幅值', q !== 0, en);
      const momentPoints = [];
      const steps = 40;
      for (let i = 0; i <= steps; i++) {
        const x = L * (i / steps);
        const y = q === 0 ? 0 : 0.5 * q * x * (L - x);
        momentPoints.push({ x, y, yNm: y / 1000 });
      }
      return {
        caseType,
        supportType: 'simply-supported',
        L,
        a: null,
        b: null,
        loadValue: q,
        loadUnit: 'N/mm',
        reactionA,
        reactionB,
        momentA: null,
        momentANm: null,
        shearMax: Math.abs(reactionA),
        shearMaxPos: en ? 'At supports x = 0 and x = L' : '两端支座处 x = 0 与 x = L',
        momentExtreme,
        momentExtremeNm,
        momentExtremePos: half,
        momentExtremePosLabel: en ? 'Midspan x = L/2 (zero shear)' : '跨中 x = L/2（剪力零点）',
        bendingStress,
        deflection,
        deflectionLabel: en ? 'Midspan deflection vmid (maximum)' : '跨中挠度 vmid（最大挠度）',
        deflectionMax: deflection,
        deflectionMaxX: half,
        deflectionAtLoad: null,
        deflectionMid: deflection,
        shearSegments: [
          [{ x: 0, y: reactionA }, { x: half, y: 0 }, { x: L, y: -reactionB }]
        ],
        shearJumps: q === 0 ? [] : [
          { x: 0, from: 0, to: reactionA, delta: reactionA, label: 'RA' },
          { x: L, from: -reactionB, to: 0, delta: reactionB, label: 'RB' }
        ],
        shearZeros: q === 0 ? [] : [half],
        momentPoints,
        momentJumps: [],
        momentZeros: [0, L],
        momentExtremes: [{ x: half, y: momentExtreme, yNm: momentExtremeNm, label: 'Mmax' }]
      };
    }

    if (caseType === 'cant_end') {
      const P = number(input.P, lbl('P_end', en), -Infinity, false, en);
      const reactionA = finite(P, 'RA', P !== 0, en);
      const momentA = finite(P * L, 'MA', P !== 0, en);
      const momentANm = finite(momentA / 1000, 'MA (N·m)', P !== 0, en);
      const momentExtreme = finite(-P * L, 'M(0)', P !== 0, en);
      const momentExtremeNm = finite(momentExtreme / 1000, 'M(0) (N·m)', P !== 0, en);
      const deflection = finite((P / (3 * EI)) * L * L * L, 'v(L)', P !== 0, en);
      const bendingStress = W === null ? null : finite(Math.abs(momentExtreme) / W, en ? 'Bending stress' : '固定端弯曲正应力幅值', P !== 0, en);
      return {
        caseType,
        supportType: 'cantilever',
        L,
        a: L,
        b: 0,
        loadValue: P,
        loadUnit: 'N',
        reactionA,
        reactionB: null,
        momentA,
        momentANm,
        shearMax: Math.abs(P),
        shearMaxPos: en ? 'Full span 0 < x < L (constant shear)' : '全跨 0 < x < L（恒定剪力）',
        momentExtreme,
        momentExtremeNm,
        momentExtremePos: 0,
        momentExtremePosLabel: en ? 'Fixed end x = 0' : '固定端 x = 0',
        bendingStress,
        deflection,
        deflectionLabel: en ? 'Free-end deflection v(L) (maximum)' : '自由端挠度 v(L)（最大挠度）',
        deflectionMax: deflection,
        deflectionMaxX: L,
        deflectionAtLoad: deflection,
        deflectionMid: finite((5 * P / (48 * EI)) * L * L * L, 'v(L/2)', P !== 0, en),
        shearSegments: [
          [{ x: 0, y: P }, { x: L, y: P }]
        ],
        shearJumps: P === 0 ? [] : [
          { x: 0, from: 0, to: P, delta: P, label: 'RA' },
          { x: L, from: P, to: 0, delta: -P, label: en ? 'Free-end load P' : '自由端集中力 P' }
        ],
        shearZeros: [],
        momentPoints: [
          { x: 0, y: momentExtreme, yNm: momentExtremeNm },
          { x: L, y: 0, yNm: 0 }
        ],
        momentJumps: P === 0 ? [] : [
          { x: 0, from: 0, to: momentExtreme, delta: momentExtreme, label: en ? 'Fixed-end reaction moment MA' : '固定端反力偶 MA' }
        ],
        momentZeros: [L],
        momentExtremes: [{ x: 0, y: momentExtreme, yNm: momentExtremeNm, label: 'M(0)' }]
      };
    }

    if (caseType === 'cant_udl') {
      const q = number(input.q, lbl('q', en), -Infinity, false, en);
      const reactionA = finite(q * L, 'RA', q !== 0, en);
      const momentA = finite(q * L * L / 2, 'MA', q !== 0, en);
      const momentANm = finite(momentA / 1000, 'MA (N·m)', q !== 0, en);
      const momentExtreme = finite(-q * L * L / 2, 'M(0)', q !== 0, en);
      const momentExtremeNm = finite(momentExtreme / 1000, 'M(0) (N·m)', q !== 0, en);
      const deflection = finite((q / (8 * EI)) * L * L * L * L, 'v(L)', q !== 0, en);
      const bendingStress = W === null ? null : finite(Math.abs(momentExtreme) / W, en ? 'Bending stress' : '固定端弯曲正应力幅值', q !== 0, en);
      const momentPoints = [];
      const steps = 40;
      for (let i = 0; i <= steps; i++) {
        const x = L * (i / steps);
        const rem = L - x;
        const y = q === 0 ? 0 : -0.5 * q * rem * rem;
        momentPoints.push({ x, y, yNm: y / 1000 });
      }
      return {
        caseType,
        supportType: 'cantilever',
        L,
        a: null,
        b: null,
        loadValue: q,
        loadUnit: 'N/mm',
        reactionA,
        reactionB: null,
        momentA,
        momentANm,
        shearMax: Math.abs(reactionA),
        shearMaxPos: en ? 'Fixed end x = 0' : '固定端 x = 0',
        momentExtreme,
        momentExtremeNm,
        momentExtremePos: 0,
        momentExtremePosLabel: en ? 'Fixed end x = 0' : '固定端 x = 0',
        bendingStress,
        deflection,
        deflectionLabel: en ? 'Free-end deflection v(L) (maximum)' : '自由端挠度 v(L)（最大挠度）',
        deflectionMax: deflection,
        deflectionMaxX: L,
        deflectionAtLoad: null,
        deflectionMid: finite((17 * q / (384 * EI)) * L * L * L * L, 'v(L/2)', q !== 0, en),
        shearSegments: [
          [{ x: 0, y: reactionA }, { x: L, y: 0 }]
        ],
        shearJumps: q === 0 ? [] : [
          { x: 0, from: 0, to: reactionA, delta: reactionA, label: 'RA' }
        ],
        shearZeros: q === 0 ? [] : [L],
        momentPoints,
        momentJumps: q === 0 ? [] : [
          { x: 0, from: 0, to: momentExtreme, delta: momentExtreme, label: en ? 'Fixed-end reaction moment MA' : '固定端反力偶 MA' }
        ],
        momentZeros: [L],
        momentExtremes: [{ x: 0, y: momentExtreme, yNm: momentExtremeNm, label: 'M(0)' }]
      };
    }

    throw new InputError(en ? 'Unsupported beam case.' : '不支持的梁计算工况。');
  }

  /* 6. 纯文本计算过程格式化（支持中英文双语） */
  function formatCalculationText(payload) {
    const en = payload && payload.lang === 'en';
    const lines = en ? [
      `[Mechanics of Materials Learning Toolbox v0.2 - Calculation Sheet]`,
      `Module: ${payload.title}${payload.subtitle ? ' — ' + payload.subtitle : ''}`,
      '',
      '1. Given Inputs & Symbols'
    ] : [
      `【材料力学计算工具箱 v0.2 · 学习计算过程】`,
      `模块：${payload.title}${payload.subtitle ? ' — ' + payload.subtitle : ''}`,
      '',
      '一、已知条件与符号定义'
    ];

    for (const item of payload.inputs || []) {
      const unitPart = item.unit ? ' ' + item.unit : '';
      const notePart = item.note ? (en ? ` (${item.note})` : `（${item.note}）`) : '';
      lines.push(`- ${item.label} = ${item.value}${unitPart}${notePart}`);
    }
    lines.push('', en ? '2. Governing Formulas' : '二、核心公式与来源说明');
    for (const [eq, desc] of payload.formulas || []) {
      lines.push(en ? `- ${eq}: ${desc}` : `- ${eq}：${desc}`);
    }
    lines.push('', en ? '3. Unit Conversions & Substitution Steps' : '三、单位换算与逐步代入');
    (payload.steps || []).forEach((s, idx) => lines.push(`${idx + 1}. ${s}`));
    lines.push('', en ? '4. Calculated Results' : '四、计算结果摘要');
    for (const m of payload.results || []) {
      const unitPart = m.unit ? ' ' + m.unit : '';
      const detPart = m.detail ? (en ? ` (${m.detail})` : `（${m.detail}）`) : '';
      lines.push(en ? `- ${m.name}: ${m.displayValue}${unitPart}${detPart}` : `- ${m.name}：${m.displayValue}${unitPart}${detPart}`);
    }
    if (payload.warning) {
      lines.push('', en ? `Note: ${payload.warning}` : `提示：${payload.warning}`);
    }
    lines.push('', en ? '5. Assumptions & Sign Conventions' : '五、适用边界与符号约定');
    for (const a of payload.assumptions || []) {
      lines.push(`- ${a}`);
    }
    if (payload.source) {
      lines.push('', payload.source);
    }
    lines.push('', en
      ? 'Disclaimer: Based on idealized linear-elastic Mechanics of Materials models for study and hand-calculation checks only; not for actual structural design or safety sign-off.'
      : '注：本结果基于理想化线弹性材料力学教学模型，仅供学习与手算核对，不作为实际工程安全校核依据。');
    return lines.join('\n');
  }

  const api = Object.freeze({ axial, torsion, beam, section, beamCase, formatCalculationText, InputError });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.Mechanics = api;
})(typeof window !== 'undefined' ? window : null);
