/* 材料力学计算内核；无外部依赖。所有计算内部采用 N、mm、MPa。 */
(function (root) {
  'use strict';
  class InputError extends Error {
    constructor(message) { super(message); this.name = 'InputError'; }
  }
  function number(v, label, min = -Infinity, strict = false) {
    if ((typeof v !== 'number' && typeof v !== 'string') || (typeof v === 'string' && !v.trim())) {
      throw new InputError(`${label}不能为空。`);
    }
    if (typeof v === 'string' && !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(v.trim())) {
      throw new InputError(`${label}必须是十进制数。`);
    }
    const n = Number(v);
    if (!Number.isFinite(n)) throw new InputError(`${label}必须为有限数值。`);
    if (typeof v === 'string' && n === 0 && /[1-9]/.test(v.trim().split(/[eE]/)[0])) throw new InputError(`${label}超出可表示数值范围。`);
    if (strict ? n <= min : n < min) throw new InputError(`${label}必须${strict ? '大于' : '不小于'} ${min}。`);
    return n;
  }
  const positive = (v, label) => number(v, label, 0, true);
  function finite(v, label, nonzero = false) {
    if (!Number.isFinite(v) || (nonzero && v === 0)) throw new InputError(`${label}超出可可靠计算的数值范围，请检查输入量级。`);
    return v === 0 ? 0 : v;
  }
  const gpa = (v, label) => finite(positive(v, label) * 1000, label, true);
  function checked(values) {
    Object.entries(values).forEach(([k, v]) => { if (v !== null) finite(v, k); });
    return values;
  }
  function axial(input) {
    const F = number(input.F, '轴力 F');
    const A = positive(input.A, '面积 A');
    const L = positive(input.L, '长度 L');
    const E = gpa(input.E, '弹性模量 E');
    const stress = finite(F / A, '正应力', F !== 0);
    const strain = finite(stress / E, '线应变', F !== 0);
    const delta = finite(strain * L, '轴向变形', F !== 0);
    const microstrain = finite(strain * 1e6, '微应变', F !== 0);
    return checked({ stress, strain, microstrain, delta });
  }
  function torsion(input) {
    const T = finite(number(input.T, '扭矩 T') * 1000, '扭矩'); // N·m -> N·mm
    const D = positive(input.D, '外径 D');
    const d = number(input.d, '内径 d', 0);
    const L = positive(input.L, '长度 L');
    const G = gpa(input.G, '剪切模量 G');
    if (d >= D) throw new InputError('内径 d 必须小于外径 D。');
    // 以 (D-d)(D+d)(D²+d²) 代替直接相减四次方，降低薄壁时的相消。
    const J = finite(Math.PI / 32 * (D - d) * (D + d) * (D * D + d * d), '极惯性矩 J', true);
    const Wp = finite(J / (D / 2), '抗扭截面系数 Wp', true);
    const tau = finite(T / Wp, '外缘有符号切应力', T !== 0);
    const theta = finite(T / G / J * L, '扭转角', T !== 0);
    const degrees = finite(theta * 180 / Math.PI, '扭转角（度）', T !== 0);
    return checked({ J, Wp, tau, tauMax: Math.abs(tau), theta, degrees });
  }
  function beam(input) {
    // P 正表示向下；允许负值，即向上。支座可提供双向竖向约束。
    const P = number(input.P, '集中载荷 P');
    const L = positive(input.L, '跨长 L');
    const E = gpa(input.E, '弹性模量 E');
    const I = positive(input.I, '截面惯性矩 I');
    const W = input.W == null || (typeof input.W === 'string' && !input.W.trim()) ? null : positive(input.W, '截面系数 W');
    const reaction = finite(P / 2, '支反力', P !== 0);
    const moment = finite(P / 4 * L, '跨中弯矩', P !== 0); // N·mm
    const deflection = finite(P / 48 / E / I * L * L * L, '跨中挠度', P !== 0);
    const bendingStress = W === null ? null : finite(Math.abs(moment) / W, '弯曲正应力幅值', P !== 0);
    return checked({ reactionA: reaction, reactionB: reaction, shearMax: Math.abs(reaction), moment, momentNm: finite(moment / 1000, '跨中弯矩（N·m）', P !== 0), deflection, bendingStress });
  }
  const api = Object.freeze({ axial, torsion, beam, InputError });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.Mechanics = api;
})(typeof window !== 'undefined' ? window : null);
