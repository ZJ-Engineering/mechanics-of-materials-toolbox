(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const num = v => Number(v);
  const STORAGE_KEY = 'mechanics-toolbox-lang';

  function detectInitialLang() {
    try {
      if (typeof localStorage !== 'undefined') {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved === 'zh' || saved === 'en') return saved;
      }
    } catch { /* localStorage unavailable; degrade cleanly */ }
    if (typeof navigator === 'undefined') return 'zh';
    const raw = (navigator.language || (Array.isArray(navigator.languages) && navigator.languages[0]) || '').toLowerCase();
    if (!raw) return 'zh';
    return raw.startsWith('zh') ? 'zh' : 'en';
  }

  let lang = detectInitialLang();
  const isEn = () => lang === 'en';
  const T = (zh, en) => (lang === 'en' ? en : zh);

  const fmt = v => {
    if (v === null || v === undefined) return T('未提供 W', 'W not provided');
    if (v === 0) return '0';
    const a = Math.abs(v);
    return a >= 1e7 || a < 1e-4 ? v.toExponential(5).replace(/\.?(0+)e/, 'e') : Number(v.toPrecision(6)).toString();
  };
  const fmtInput = v => {
    if (v === 0) return '0';
    const a = Math.abs(v);
    return a >= 1e9 || a < 1e-5 ? v.toExponential(7).replace(/\.?(0+)e/, 'e') : Number(v.toPrecision(8)).toString();
  };
  const metric = (name, value, unit, detail = '', hero = false) => ({ name, value, unit, detail, hero });
  const field = (key, labelZh, labelEn, unit, example, hintZh = '', hintEn = '', optional = false) => ({
    key, labelZh, labelEn, unit, example, hintZh, hintEn, optional
  });

  const STATIC_TEXT = {
    zh: {
      docTitle: '材料力学计算工具箱',
      brandTitle: '材料力学计算工具箱',
      brandSubtitle: '机械工程 · 截面性质、梁内力图与算例验算',
      version: '离线运行 · v0.2',
      sideLabel: '计算模块',
      nav: {
        axial: ['轴向拉压', '正应力 · 应变 · 变形'],
        torsion: ['圆轴扭转', '切应力 · 扭转角'],
        beam: ['梁内力', '简支/悬臂 · Q/M 图'],
        section: ['截面性质', '矩形 · 实心/空心圆']
      },
      sideNoteTitle: '统一计算单位',
      sideNoteBody1: '内部统一 N、mm、MPa；输入的 GPa 与 N·m 自动换算（1 N/mm = 1 kN/m）。',
      sideNoteBody2: '面向教材理想化、线弹性模型。结果仅供学习与手算核对，不代表工程安全校核。',
      inputCardTitle: '输入参数',
      inputCardSub: '带单位与符号',
      submitBtn: '计算结果',
      exampleBtn: '载入算例',
      clearBtn: '清空',
      resultCardTitle: '计算结果',
      transferHeading: '传递截面参数至其他模块',
      beamPanelTitle: '剪力图 Q(x) 与弯矩图 M(x)',
      beamPanelSub: '同一坐标轴 x ∈ [0, L] 对齐，集中力跳变竖直绘制',
      notesFormulaTitle: '公式与代入过程',
      copyBtn: '复制计算过程',
      notesAssumptionsTitle: '适用条件与符号约定',
      footer: '学习辅助工具 v0.2 · 纯本地离线运行 · 不联网、不上传数据 · 不替代实际工程结构设计与安全校核',
      required: '必填',
      statusDone: '计算完成',
      statusDirty: '参数已修改，请重新计算',
      statusInvalid: '输入无效，未生成结果',
      statusCleared: '请输入参数并计算',
      stepsHeading: '代入步骤（显示值已舍入）',
      stepsPlaceholder: '填写参数并计算后，显示代入步骤。',
      copySuccess: '已复制纯文本计算过程',
      copyFallbackFail: '当前浏览器限制自动复制，请手动选取步骤复制',
      notApplicable: '不适用',
      notFilled: '未填',
      unexpectedError: '计算异常，请检查输入。'
    },
    en: {
      docTitle: 'Mechanics of Materials Learning Toolbox',
      brandTitle: 'Mechanics of Materials Toolbox',
      brandSubtitle: 'Section Properties, Shear/Moment Diagrams & Worked Checks',
      version: 'Offline Ready · v0.2',
      sideLabel: 'Modules',
      nav: {
        axial: ['Axial Loading', 'Stress · Strain · Elongation'],
        torsion: ['Torsion', 'Shear Stress · Twist Angle'],
        beam: ['Beams & Diagrams', 'SS / Cantilever · Q/M Plots'],
        section: ['Section Properties', 'Rect · Solid / Hollow Circle']
      },
      sideNoteTitle: 'Consistent Unit System',
      sideNoteBody1: 'Internal units: N, mm, MPa. Inputs in GPa and N·m convert automatically (1 N/mm = 1 kN/m).',
      sideNoteBody2: 'Based on idealized linear-elastic textbook models for learning and hand-calculation checks, not structural safety sign-off.',
      inputCardTitle: 'Input Parameters',
      inputCardSub: 'Symbols & units',
      submitBtn: 'Calculate',
      exampleBtn: 'Load Example',
      clearBtn: 'Clear',
      resultCardTitle: 'Results',
      transferHeading: 'Transfer Section Properties to Another Module',
      beamPanelTitle: 'Shear Force Diagram Q(x) & Bending Moment Diagram M(x)',
      beamPanelSub: 'Aligned on shared x ∈ [0, L] axis; point-load jumps drawn vertically',
      notesFormulaTitle: 'Formulas & Substitution Steps',
      copyBtn: 'Copy Calculation',
      notesAssumptionsTitle: 'Assumptions & Sign Conventions',
      footer: 'Educational tool v0.2 · 100% offline · No data upload · Not for structural design or safety sign-off',
      required: 'Required',
      statusDone: 'Calculation complete',
      statusDirty: 'Inputs modified — recalculate to update',
      statusInvalid: 'Invalid input — no results generated',
      statusCleared: 'Enter parameters and calculate',
      stepsHeading: 'Substitution Steps (displayed values rounded)',
      stepsPlaceholder: 'Enter valid inputs and calculate to view substitution steps.',
      copySuccess: 'Copied plain-text calculation sheet',
      copyFallbackFail: 'Clipboard access blocked; please copy the steps manually',
      notApplicable: 'N/A',
      notFilled: 'Omitted',
      unexpectedError: 'Calculation error; please check inputs.'
    }
  };

  function buildConfigs() {
    const en = isEn();
    const SECTION_SUBS = {
      rect: {
        label: en ? 'Rectangle' : '矩形截面',
        title: en ? 'Section Properties · Rectangle' : '截面性质 · 矩形截面',
        subtitle: en
          ? 'Centroidal x (horizontal) and y (vertical) axes; distinguishes polar moment of area from Saint-Venant torsion constant'
          : '以截面形心为原点，水平轴为 x、竖直轴为 y；明确区分几何极惯性矩与圣维南扭转常数',
        fields: [
          field('b', '截面宽度 b', 'Section width b', 'mm', 60, '沿水平 x 轴方向的边长，须大于 0。', 'Dimension along horizontal x-axis; must be > 0.'),
          field('h', '截面高度 h', 'Section height h', 'mm', 100, '沿竖直 y 轴方向的边长，须大于 0。', 'Dimension along vertical y-axis; must be > 0.')
        ],
        formulas: en ? [
          ['A = b · h', 'Cross-sectional area.'],
          ['Ix = bh³ / 12, Iy = hb³ / 12', 'Second Moment of Area about centroidal x- and y-axes.'],
          ['Wx = Ix / (h/2) = bh² / 6, Wy = hb² / 6', 'Elastic section modulus about x- and y-axes.'],
          ['Non-circular torsion caution', 'For a rectangle, polar moment of area Ip = Ix + Iy is NOT the Saint-Venant torsion constant due to warping; circular torsion formulas do not apply.']
        ] : [
          ['A = b · h', '截面面积。'],
          ['Ix = bh³ / 12，Iy = hb³ / 12', '关于水平形心轴 x 与竖直形心轴 y 的截面二次矩（惯性矩）。'],
          ['Wx = Ix / (h/2) = bh² / 6，Wy = hb² / 6', '抗弯截面系数（对应最远上下缘或左右缘）。'],
          ['非圆截面扭转提醒', '矩形截面的几何极惯性矩 Ip = Ix + Iy 不能作为圣维南扭转常数，扭转时截面发生翘曲，不适用圆轴公式。']
        ],
        source: en
          ? 'Reference: Planar second moment of area integrals about centroidal axes (Engineering LibreTexts; Wikipedia: List of second moments of area & Torsion constant).'
          : '公式来源：平面图形形心轴二次矩积分定义（参见 Engineering LibreTexts / Wikipedia List of second moments of area 与 Torsion constant）。',
        assumptions: en ? [
          'Homogeneous planar rectangular cross-section with centroid O at the geometric center and principal centroidal axes x, y.',
          'For vertical bending (about horizontal x-axis), transfer Ix and Wx to the Beams module; for bending about y-axis, transfer Iy and Wy.',
          'Rectangular sections warp under torsion; never substitute Ip = Ix + Iy into circular shaft torsion equations φ = TL/(GJ).'
        ] : [
          '均质等厚平面矩形截面，形心 O 位于几何中心，x、y 为主形心轴。',
          '若梁受竖向载荷（绕水平 x 轴弯曲），请将 Ix 与 Wx 传递至梁模块；若水平放倒（绕 y 轴弯曲），可使用 Iy 与 Wy。',
          '矩形属于非圆截面，扭转时横截面不再保持平面（存在翘曲），绝不可将 Ix + Iy 直接代入圆轴扭转公式 φ = TL/(GJ)。'
        ],
        results: r => en ? [
          metric('Area A', r.A, 'mm²', 'Transferable to Axial Loading', true),
          metric('Second Moment of Area Ix', r.Ix, 'mm⁴', 'bh³ / 12 (about x-axis)', true),
          metric('Second Moment of Area Iy', r.Iy, 'mm⁴', 'hb³ / 12 (about y-axis)'),
          metric('Section Modulus Wx', r.Wx, 'mm³', 'bh² / 6'),
          metric('Section Modulus Wy', r.Wy, 'mm³', 'hb² / 6'),
          metric('Torsion Constant J / Wp', null, 'Not applicable', 'Rectangular section warps')
        ] : [
          metric('截面面积 A', r.A, 'mm²', '可传至轴向拉压', true),
          metric('惯性矩 Ix（绕 x 轴）', r.Ix, 'mm⁴', 'bh³ / 12', true),
          metric('惯性矩 Iy（绕 y 轴）', r.Iy, 'mm⁴', 'hb³ / 12'),
          metric('抗弯截面系数 Wx', r.Wx, 'mm³', 'bh² / 6'),
          metric('抗弯截面系数 Wy', r.Wy, 'mm³', 'hb² / 6'),
          metric('扭转常数 J / Wp', null, '不适用圆轴公式', '矩形扭转存在翘曲')
        ],
        steps: (x, r) => en ? [
          `A = b × h = ${fmt(num(x.b))} × ${fmt(num(x.h))} = ${fmt(r.A)} mm²`,
          `Ix = b·h³ / 12 = ${fmt(num(x.b))} × ${fmt(num(x.h))}³ / 12 = ${fmt(r.Ix)} mm⁴`,
          `Iy = h·b³ / 12 = ${fmt(num(x.h))} × ${fmt(num(x.b))}³ / 12 = ${fmt(r.Iy)} mm⁴`,
          `Wx = Ix / (h/2) = ${fmt(r.Wx)} mm³; Wy = Iy / (b/2) = ${fmt(r.Wy)} mm³`,
          'Non-circular section: circular torsion J / Wp omitted to avoid confusing polar moment of area with Saint-Venant torsion constant.'
        ] : [
          `A = b × h = ${fmt(num(x.b))} × ${fmt(num(x.h))} = ${fmt(r.A)} mm²`,
          `Ix = b·h³ / 12 = ${fmt(num(x.b))} × ${fmt(num(x.h))}³ / 12 = ${fmt(r.Ix)} mm⁴`,
          `Iy = h·b³ / 12 = ${fmt(num(x.h))} × ${fmt(num(x.b))}³ / 12 = ${fmt(r.Iy)} mm⁴`,
          `Wx = Ix / (h/2) = ${fmt(r.Wx)} mm³；Wy = Iy / (b/2) = ${fmt(r.Wy)} mm³`,
          '非圆截面：不计算圆轴极惯性矩扭转项，避免与圣维南扭转常数混淆。'
        ],
        warnings: () => ''
      },
      circle: {
        label: en ? 'Solid Circle' : '实心圆截面',
        title: en ? 'Section Properties · Solid Circle' : '截面性质 · 实心圆截面',
        subtitle: en
          ? 'Axisymmetric circular section; polar moment of area J equals the Saint-Venant torsion constant'
          : '轴对称圆截面，任意直径轴惯性矩相同，极惯性矩 J 与圣维南扭转常数一致',
        fields: [
          field('D', '圆截面直径 D', 'Circle diameter D', 'mm', 40, '外径 D 须大于 0。', 'Outer diameter D; must be > 0.')
        ],
        formulas: en ? [
          ['A = πD² / 4', 'Area of a solid circle.'],
          ['Ix = Iy = πD⁴ / 64', 'Second Moment of Area about any centroidal diameter axis.'],
          ['Wx = Wy = πD³ / 32', 'Elastic bending section modulus (outer fiber c = D/2).'],
          ['J = πD⁴ / 32 = 2Ix, Wp = πD³ / 16 = 2Wx', 'No warping in circular torsion; polar moment of area J equals Saint-Venant torsion constant.']
        ] : [
          ['A = πD² / 4', '实心圆面积。'],
          ['Ix = Iy = πD⁴ / 64', '关于任意形心直径轴的截面惯性矩。'],
          ['Wx = Wy = πD³ / 32', '抗弯截面系数（外缘距形心 c = D/2）。'],
          ['J = πD⁴ / 32 = 2Ix，Wp = πD³ / 16 = 2Wx', '圆截面扭转无翘曲，极惯性矩 J 即为圣维南扭转常数。']
        ],
        source: en
          ? 'Reference: Polar coordinate integrals for circular cross-sections (Engineering LibreTexts; Wikipedia: Second moment of area).'
          : '公式来源：极坐标下圆形平面二次矩积分定义（参见 Engineering LibreTexts / Wikipedia Second moment of area）。',
        assumptions: en ? [
          'Ideal solid circular cross-section; every diameter axis through centroid O is a principal axis (Ix = Iy).',
          'Circular cross-sections remain plane under pure torsion (no warping), so J and Wp apply directly to the Torsion module.'
        ] : [
          '理想实心圆截面，圆心即形心 O，任意过圆心直轴均为主形心轴（Ix = Iy）。',
          '圆截面纯扭转满足平面假设（无翘曲），极惯性矩 J 与抗扭截面系数 Wp 可直接用于圆轴扭转模块。'
        ],
        results: r => en ? [
          metric('Area A', r.A, 'mm²', 'πD² / 4', true),
          metric('Polar Moment of Area J', r.J, 'mm⁴', 'πD⁴ / 32 (torsion constant)', true),
          metric('Second Moment Ix = Iy', r.Ix, 'mm⁴', 'πD⁴ / 64'),
          metric('Section Modulus Wx = Wy', r.Wx, 'mm³', 'πD³ / 32'),
          metric('Polar Section Modulus Wp', r.Wp, 'mm³', 'πD³ / 16')
        ] : [
          metric('截面面积 A', r.A, 'mm²', 'πD² / 4', true),
          metric('极惯性矩 J', r.J, 'mm⁴', 'πD⁴ / 32（同扭转常数）', true),
          metric('惯性矩 Ix = Iy', r.Ix, 'mm⁴', 'πD⁴ / 64'),
          metric('抗弯截面系数 Wx = Wy', r.Wx, 'mm³', 'πD³ / 32'),
          metric('抗扭截面系数 Wp', r.Wp, 'mm³', 'πD³ / 16')
        ],
        steps: (x, r) => en ? [
          `A = π × ${fmt(num(x.D))}² / 4 = ${fmt(r.A)} mm²`,
          `Ix = Iy = π × ${fmt(num(x.D))}⁴ / 64 = ${fmt(r.Ix)} mm⁴`,
          `Wx = Wy = Ix / (${fmt(num(x.D))}/2) = ${fmt(r.Wx)} mm³`,
          `J = 2Ix = π × ${fmt(num(x.D))}⁴ / 32 = ${fmt(r.J)} mm⁴`,
          `Wp = J / (${fmt(num(x.D))}/2) = ${fmt(r.Wp)} mm³`
        ] : [
          `A = π × ${fmt(num(x.D))}² / 4 = ${fmt(r.A)} mm²`,
          `Ix = Iy = π × ${fmt(num(x.D))}⁴ / 64 = ${fmt(r.Ix)} mm⁴`,
          `Wx = Wy = Ix / (${fmt(num(x.D))}/2) = ${fmt(r.Wx)} mm³`,
          `J = 2Ix = π × ${fmt(num(x.D))}⁴ / 32 = ${fmt(r.J)} mm⁴`,
          `Wp = J / (${fmt(num(x.D))}/2) = ${fmt(r.Wp)} mm³`
        ],
        warnings: () => ''
      },
      hollow: {
        label: en ? 'Hollow Circle' : '空心圆截面',
        title: en ? 'Section Properties · Hollow Circle (Tube)' : '截面性质 · 空心圆截面（圆环）',
        subtitle: en
          ? 'Concentric annular section using factored D⁴ − d⁴ form for thin-walled numerical stability'
          : '同心空心圆管截面，采用因式分解形式计算四次方差以降低薄壁数值相消误差',
        fields: [
          field('D', '外径 D', 'Outer diameter D', 'mm', 40, '须大于内径 d。', 'Must be greater than inner diameter d.'),
          field('d', '内径 d', 'Inner diameter d', 'mm', 20, '空心圆须满足 0 < d < D。', 'Must satisfy 0 < d < D.')
        ],
        formulas: en ? [
          ['A = π(D − d)(D + d) / 4', 'Net annular cross-sectional area.'],
          ['Ix = Iy = π(D − d)(D + d)(D² + d²) / 64', 'Second Moment of Area (factored form of π(D⁴ − d⁴)/64).'],
          ['Wx = Wy = Ix / (D/2)', 'Outer-fiber bending section modulus.'],
          ['J = π(D − d)(D + d)(D² + d²) / 32, Wp = J / (D/2)', 'Concentric circular tube has no torsion warping; J equals Saint-Venant torsion constant.']
        ] : [
          ['A = π(D − d)(D + d) / 4', '空心圆环面积。'],
          ['Ix = Iy = π(D − d)(D + d)(D² + d²) / 64', '关于任意形心轴的惯性矩（等价于 π(D⁴ − d⁴)/64）。'],
          ['Wx = Wy = Ix / (D/2)', '外缘抗弯截面系数。'],
          ['J = π(D − d)(D + d)(D² + d²) / 32，Wp = J / (D/2)', '同心圆环扭转无翘曲，极惯性矩 J 等于圣维南扭转常数。']
        ],
        source: en
          ? 'Reference: Superposition of concentric circular areas in factored form to prevent catastrophic cancellation (Engineering LibreTexts).'
          : '公式来源：同心圆环二次矩叠加（外圆减内圆）与因式分解防相消形式（Engineering LibreTexts）。',
        assumptions: en ? [
          'Inner and outer circles are strictly concentric; eccentric bores are not covered.',
          'Concentric hollow circular tubes do not warp under pure torsion, so J and Wp transfer directly to the Torsion module.',
          'Very thin-walled tubes may experience local buckling in bending or torsion; this module computes geometry only.'
        ] : [
          '内外圆严格同心；若偏心开孔则不适用本公式。',
          '空心圆截面在纯扭转下不发生翘曲，J 与 Wp 可直接用于圆轴扭转计算。',
          '极薄壁管在受弯或受扭时可能先发生局部屈曲，本模块仅计算几何性质，不做局部稳定性校核。'
        ],
        results: r => en ? [
          metric('Area A', r.A, 'mm²', 'Net annular area', true),
          metric('Polar Moment of Area J', r.J, 'mm⁴', 'π(D⁴ − d⁴)/32', true),
          metric('Second Moment Ix = Iy', r.Ix, 'mm⁴', 'π(D⁴ − d⁴)/64'),
          metric('Section Modulus Wx = Wy', r.Wx, 'mm³', 'Outer fiber c = D/2'),
          metric('Polar Section Modulus Wp', r.Wp, 'mm³', 'J / (D/2)'),
          metric('Wall Thickness t', (r.D - r.d) / 2, 'mm', '(D − d) / 2')
        ] : [
          metric('截面面积 A', r.A, 'mm²', '圆环净面积', true),
          metric('极惯性矩 J', r.J, 'mm⁴', 'π(D⁴ − d⁴)/32', true),
          metric('惯性矩 Ix = Iy', r.Ix, 'mm⁴', 'π(D⁴ − d⁴)/64'),
          metric('抗弯截面系数 Wx = Wy', r.Wx, 'mm³', '外缘 c = D/2'),
          metric('抗扭截面系数 Wp', r.Wp, 'mm³', 'J / (D/2)'),
          metric('壁厚 t', (r.D - r.d) / 2, 'mm', '(D − d) / 2')
        ],
        steps: (x, r) => en ? [
          `D − d = ${fmt(num(x.D) - num(x.d))} mm, wall thickness t = ${fmt((num(x.D) - num(x.d)) / 2)} mm`,
          `A = π(D − d)(D + d) / 4 = ${fmt(r.A)} mm²`,
          `Ix = Iy = π(D − d)(D + d)(D² + d²) / 64 = ${fmt(r.Ix)} mm⁴`,
          `Wx = Wy = Ix / (D/2) = ${fmt(r.Wx)} mm³`,
          `J = 2Ix = ${fmt(r.J)} mm⁴; Wp = J / (D/2) = ${fmt(r.Wp)} mm³`
        ] : [
          `D − d = ${fmt(num(x.D) - num(x.d))} mm，壁厚 t = ${fmt((num(x.D) - num(x.d)) / 2)} mm`,
          `A = π(D − d)(D + d)/4 = ${fmt(r.A)} mm²`,
          `Ix = Iy = π(D − d)(D + d)(D² + d²)/64 = ${fmt(r.Ix)} mm⁴`,
          `Wx = Wy = Ix / (D/2) = ${fmt(r.Wx)} mm³`,
          `J = 2Ix = ${fmt(r.J)} mm⁴；Wp = J / (D/2) = ${fmt(r.Wp)} mm³`
        ],
        warnings: r => (r.D - r.d) / r.D < 0.05
          ? T('壁厚相对外径较薄（t/D < 2.5%），实际构件受弯或受扭需另作薄壁局部屈曲校核。', 'Thin wall ratio (t/D < 2.5%); check local buckling separately for actual structural members.')
          : ''
      }
    };

    const BEAM_SUBS = {
      ss_center: {
        label: en ? 'SS · Midspan Load' : '简支·跨中集中',
        title: en ? 'Simply Supported Beam — Midspan Point Load' : '简支梁中心集中载荷',
        subtitle: en
          ? 'Ideal pin-roller supports, uniform cross-section, single point load at midspan with Q(x) & M(x) diagrams'
          : '两端理想简支、全跨等截面、跨中单个集中载荷（含 Q(x)、M(x) 图）',
        fields: [
          field('P', '跨中集中载荷 P', 'Midspan point load P', 'N', 10000, '向下为正，向上为负；可为 0。', 'Downward positive, upward negative; 0 allowed.'),
          field('L', '支座间跨长 L', 'Span length L', 'mm', 2000),
          field('E', '弹性模量 E', 'Elastic modulus E', 'GPa', 200, '1 GPa = 1000 MPa。', '1 GPa = 1000 MPa.'),
          field('I', '抗弯截面惯性矩 I', 'Second Moment of Area I', 'mm⁴', 8000000, '关于弯曲中性轴的截面二次矩。', 'Second moment of area about the neutral bending axis.'),
          field('W', '抗弯截面系数 W（选填）', 'Section modulus W (optional)', 'mm³', 160000, 'W = I/c；用于指定外缘的弯曲应力幅值。', 'W = I/c; used for outer-fiber bending stress magnitude.', true)
        ],
        formulas: en ? [
          ['RA = RB = P / 2', 'Vertical support reactions from static equilibrium (upward positive).'],
          ['Q(x) = +P/2 (0 < x < L/2), −P/2 (L/2 < x < L)', 'Vertical jump ΔQ = −P at midspan; |Q|max = |P|/2.'],
          ['Mmid = PL / 4 (at x = L/2)', 'Triangular Bending Moment Diagram from dM/dx = Q(x); tension at bottom positive.'],
          ['vmid = PL³ / (48EI)', 'Euler–Bernoulli beam deflection (downward positive); maximum occurs at midspan.'],
          ['|σ| = |Mmid| / W', 'Optional outer-fiber bending normal stress magnitude.']
        ] : [
          ['RA = RB = P / 2', '由静力平衡求得竖向支反力，向上为正。'],
          ['Q(x) = +P/2 (0 < x < L/2)，−P/2 (L/2 < x < L)', '跨中处发生竖直跳变 ΔQ = −P；|Q|max = |P|/2。'],
          ['Mmid = PL / 4（x = L/2）', '由 dM/dx = Q(x) 积分得三角形弯矩图，下缘受拉为正。'],
          ['vmid = PL³ / (48EI)', 'Euler–Bernoulli 梁小变形积分挠度，向下为正；最大挠度在跨中。'],
          ['|σ| = |Mmid| / W', '选填 W 后计算指定外缘的弯曲正应力幅值。']
        ],
        source: en
          ? 'Derivation: Static equilibrium, dQ/dx = −q, dM/dx = Q, and Euler–Bernoulli equation EIv″ = −M (Wikipedia: Euler–Bernoulli beam theory; MIT OCW).'
          : '公式推导：静力平衡 + 截面法内力关系 dQ/dx = −q、dM/dx = Q + Euler–Bernoulli 挠曲线微分方程 EIv″ = −M（参见 Wikipedia Euler–Bernoulli beam theory / MIT OCW）。',
        assumptions: en ? [
          'Ideal pin and roller supports with zero vertical displacement and free rotation; supports can resist vertical reactions in either direction.',
          'Single concentrated load acts strictly at midspan; self-weight and other loads are neglected.',
          'Constant EI along the span; homogeneous, linear-elastic, slender beam under small deflections (Euler–Bernoulli beam theory, shear deformation neglected).',
          'Sign convention: load P and deflection v downward positive; reactions upward positive; clockwise shear (left ↑ right ↓) positive; bending moment positive when bottom fiber is in tension.',
          'If physical supports cannot resist uplift, upward loads may lift the beam off the supports. No shear stress, bearing, or buckling checks.'
        ] : [
          '理想铰支与滚支；两端竖向位移为零、转动自由，支座能提供所需方向的竖向反力。',
          '单个集中力严格作用于跨中，忽略梁自重与其他载荷。',
          'EI 沿梁长恒定；均质、线弹性、细长梁、小挠度，采用 Euler–Bernoulli 梁理论，忽略剪切变形。',
          '符号约定：载荷 P 与挠度 v 向下为正；支反力向上为正；剪力顺时针（左↑右↓）为正；弯矩下缘受拉为正。',
          '若实际支座不可抗拔，则向上加载可能使梁脱离支座。W 需与 I、目标外缘一致；不计算剪应力、局部压溃或稳定性。'
        ],
        results: r => en ? [
          metric('Midspan Moment M', r.momentExtremeNm, 'N·m', r.momentExtreme > 0 ? 'Positive (bottom tension)' : r.momentExtreme < 0 ? 'Negative (top tension)' : 'Zero moment', true),
          metric('Midspan Deflection v', r.deflection, 'mm', r.deflection > 0 ? 'Downward (maximum)' : r.deflection < 0 ? 'Upward (maximum)' : 'Zero deflection', true),
          metric('Left Reaction RA', r.reactionA, 'N', 'Upward positive'),
          metric('Right Reaction RB', r.reactionB, 'N', 'Upward positive'),
          metric('Max Shear |Q|max', r.shearMax, 'N', 'Vertical jump at x = L/2'),
          metric('Bending Stress |σ|', r.bendingStress, r.bendingStress === null ? 'Enter W to calculate' : 'MPa', r.bendingStress === null ? '' : 'At midspan section')
        ] : [
          metric('跨中弯矩 M', r.momentExtremeNm, 'N·m', r.momentExtreme > 0 ? '正弯矩（下缘受拉）' : r.momentExtreme < 0 ? '负弯矩（上缘受拉）' : '无弯矩', true),
          metric('跨中挠度 v', r.deflection, 'mm', r.deflection > 0 ? '向下（最大挠度）' : r.deflection < 0 ? '向上（最大挠度）' : '无挠度', true),
          metric('左支座反力 RA', r.reactionA, 'N', '向上为正'),
          metric('右支座反力 RB', r.reactionB, 'N', '向上为正'),
          metric('最大剪力幅值 |Q|max', r.shearMax, 'N', 'x = L/2 处竖直跳变'),
          metric('外缘弯曲正应力幅值', r.bendingStress, r.bendingStress === null ? '选填 W 后计算' : 'MPa', r.bendingStress === null ? '' : '发生于跨中截面')
        ],
        steps: (x, r) => en ? [
          `E = ${fmt(num(x.E))} × 1000 = ${fmt(num(x.E) * 1000)} MPa`,
          `RA = RB = P / 2 = ${fmt(num(x.P))} / 2 = ${fmt(r.reactionA)} N`,
          `Q(x): +${fmt(r.reactionA)} N on (0, L/2), vertical jump ΔQ = −P at x = ${fmt(r.L / 2)} mm, ${fmt(-r.reactionB)} N on (L/2, L)`,
          `Mmid = PL / 4 = ${fmt(r.momentExtreme)} N·mm = ${fmt(r.momentExtremeNm)} N·m`,
          `vmid = PL³ / (48EI) = ${fmt(r.deflection)} mm`,
          r.bendingStress === null ? 'W omitted: bending stress skipped.' : `|σ| = |Mmid| / W = ${fmt(r.bendingStress)} MPa`
        ] : [
          `E = ${fmt(num(x.E))} × 1000 = ${fmt(num(x.E) * 1000)} MPa`,
          `RA = RB = P / 2 = ${fmt(num(x.P))} / 2 = ${fmt(r.reactionA)} N`,
          `Q(x)：左半跨 +${fmt(r.reactionA)} N，在 x = ${fmt(r.L / 2)} mm 处跳变 ΔQ = −P，右半跨 ${fmt(-r.reactionB)} N`,
          `Mmid = PL / 4 = ${fmt(r.momentExtreme)} N·mm = ${fmt(r.momentExtremeNm)} N·m`,
          `vmid = PL³ / (48EI) = ${fmt(r.deflection)} mm`,
          r.bendingStress === null ? '未提供 W：不计算弯曲正应力。' : `|σ| = |Mmid| / W = ${fmt(r.bendingStress)} MPa`
        ],
        warnings: (r, x) => [
          num(x.P) < 0 ? T('向上加载：若支座不能抗拔，理想简支模型可能不成立。', 'Upward load: if physical supports cannot resist uplift, the idealized simply supported model may not hold.') : '',
          Math.abs(r.deflection) / num(x.L) > 0.02 ? T('挠跨比超过 1/50，建议检查小挠度假设；这不是规范限值。', 'Deflection-to-span ratio exceeds 1/50; verify small-deflection assumption (not a design code limit).') : ''
        ].filter(Boolean).join(' ')
      },
      ss_point: {
        label: en ? 'SS · Arbitrary Point' : '简支·任意点集中',
        title: en ? 'Simply Supported Beam — Arbitrary Point Load' : '简支梁任意位置单个集中载荷',
        subtitle: en
          ? 'Point load P at distance a (0 < a < L) from support A; separates v(a), v(L/2), and exact vmax at xv'
          : '集中力 P 作用于距左支座 a（0 < a < L）处；区分载荷处挠度、跨中挠度与精确最大挠度',
        fields: [
          field('P', '集中载荷 P', 'Point load P', 'N', 12000, '向下为正，向上为负；可为 0。', 'Downward positive, upward negative; 0 allowed.'),
          field('L', '支座间跨长 L', 'Span length L', 'mm', 3000),
          field('a', '载荷距左支座距离 a', 'Load position a from A', 'mm', 1000, '须满足 0 < a < L；右段长度 b = L − a。', 'Must satisfy 0 < a < L; right segment b = L − a.'),
          field('E', '弹性模量 E', 'Elastic modulus E', 'GPa', 200, '1 GPa = 1000 MPa。', '1 GPa = 1000 MPa.'),
          field('I', '抗弯截面惯性矩 I', 'Second Moment of Area I', 'mm⁴', 8000000, '关于弯曲中性轴的截面二次矩。', 'Second moment of area about the neutral bending axis.'),
          field('W', '抗弯截面系数 W（选填）', 'Section modulus W (optional)', 'mm³', 160000, 'W = I/c；用于载荷处最大弯矩截面正应力幅值。', 'W = I/c; bending stress at peak moment section x = a.', true)
        ],
        formulas: en ? [
          ['RA = Pb / L, RB = Pa / L (b = L − a)', 'Support reactions from moment equilibrium about A and B.'],
          ['Q(x) = +RA (0 < x < a), −RB (a < x < L)', 'Vertical shear jump ΔQ = −P strictly at x = a.'],
          ['M(a) = Pab / L (peak at x = a)', 'Piecewise-linear Bending Moment Diagram peaking under the load.'],
          ['v(a) = Pa²b² / (3EIL); vmax at xv in longer segment', 'xv = √((L²−b²)/3) if a ≥ b; xv = L − √((L²−a²)/3) if b > a.'],
          ['|σ| = |M(a)| / W', 'Optional outer-fiber bending stress magnitude at x = a.']
        ] : [
          ['RA = Pb / L，RB = Pa / L（b = L − a）', '对 A、B 支座取矩平衡求得支反力。'],
          ['Q(x) = +RA (0 < x < a)，−RB (a < x < L)', '载荷作用点 x = a 处剪力竖直跳变 ΔQ = −P。'],
          ['M(a) = Pab / L（最大弯矩位置 x = a）', '两段均为直线，在载荷点达到极值。'],
          ['v(a) = Pa²b² / (3EIL)；vmax 位于长段 xv 处', '当 a ≥ b 时 xv = √((L²−b²)/3)；当 b > a 时 xv = L − √((L²−a²)/3)。'],
          ['|σ| = |M(a)| / W', '选填 W 后计算 x = a 截面外缘弯曲正应力幅值。']
        ],
        source: en
          ? 'Derivation: Static equilibrium + piecewise Euler–Bernoulli integration EIv″ = −M with C¹ continuity at x = a (Wikipedia: Euler–Bernoulli beam theory).'
          : '公式推导：静力平衡 + 分段积分 Euler–Bernoulli 方程 EIv″ = −M 及连续性条件（参见 Wikipedia Euler–Bernoulli beam theory）。',
        assumptions: en ? [
          'Ideal simply supported beam (pin at A, roller at B), uniform EI, linear-elastic small deflections, shear deformation neglected.',
          'Load position must satisfy 0 < a < L; reduces identically to midspan loading when a = L/2.',
          'When a ≠ L/2, maximum deflection occurs neither at x = a nor at x = L/2, but at xv where dv/dx = 0 in the longer segment. All three deflections are reported separately.',
          'Sign convention: P and v downward positive; reactions upward positive; clockwise shear positive; bottom-tension moment positive.'
        ] : [
          '理想简支（左铰支、右滚支），等截面线弹性小变形，忽略剪切变形与梁自重。',
          '载荷位置须满足 0 < a < L；当 a = L/2 时严格退化为跨中集中载荷工况。',
          '注意：非对称加载（a ≠ L/2）时，最大挠度不在 x = a 也不在跨中 x = L/2，而位于较长段内 dv/dx = 0 处 xv，本工具已明确分别给出三处挠度。',
          '符号约定：载荷 P 与挠度 v 向下为正；支反力向上为正；剪力顺时针为正；弯矩下缘受拉为正。'
        ],
        results: r => en ? [
          metric('Moment at Load M(a)', r.momentExtremeNm, 'N·m', `Peak at x = ${fmt(r.a)} mm`, true),
          metric('Max Deflection vmax', r.deflectionMax, 'mm', `At x = ${fmt(r.deflectionMaxX)} mm (${r.deflectionMax >= 0 ? 'downward' : 'upward'})`, true),
          metric('Load-Point Deflection v(a)', r.deflectionAtLoad, 'mm', `At x = ${fmt(r.a)} mm`),
          metric('Midspan Deflection v(L/2)', r.deflectionMid, 'mm', `At x = ${fmt(r.L / 2)} mm (not max if a ≠ L/2)`),
          metric('Reactions RA / RB', r.reactionA, 'N', `RB = ${fmt(r.reactionB)} N`),
          metric('Max Shear |Q|max', r.shearMax, 'N', r.shearMaxPos),
          metric('Bending Stress |σ|', r.bendingStress, r.bendingStress === null ? 'Enter W to calculate' : 'MPa', r.bendingStress === null ? '' : 'At x = a section')
        ] : [
          metric('载荷处弯矩 M(a)', r.momentExtremeNm, 'N·m', `极值位置 x = ${fmt(r.a)} mm`, true),
          metric('最大挠度 vmax', r.deflectionMax, 'mm', `位于 x = ${fmt(r.deflectionMaxX)} mm（${r.deflectionMax >= 0 ? '向下' : '向上'}）`, true),
          metric('载荷处挠度 v(a)', r.deflectionAtLoad, 'mm', `x = ${fmt(r.a)} mm`),
          metric('跨中挠度 v(L/2)', r.deflectionMid, 'mm', `x = ${fmt(r.L / 2)} mm（非对称时非最大值）`),
          metric('左 / 右支座反力 RA / RB', r.reactionA, 'N', `RB = ${fmt(r.reactionB)} N`),
          metric('最大剪力幅值 |Q|max', r.shearMax, 'N', r.shearMaxPos),
          metric('外缘弯曲正应力幅值', r.bendingStress, r.bendingStress === null ? '选填 W 后计算' : 'MPa', r.bendingStress === null ? '' : '发生于 x = a 截面')
        ],
        steps: (x, r) => en ? [
          `E = ${fmt(num(x.E))} × 1000 MPa; b = L − a = ${fmt(r.L)} − ${fmt(r.a)} = ${fmt(r.b)} mm`,
          `RA = Pb / L = ${fmt(r.reactionA)} N; RB = Pa / L = ${fmt(r.reactionB)} N (check RA + RB = ${fmt(r.reactionA + r.reactionB)} N)`,
          `Q(x): +${fmt(r.reactionA)} N on (0, a), vertical jump ΔQ = −P at x = ${fmt(r.a)} mm, ${fmt(-r.reactionB)} N on (a, L)`,
          `M(a) = Pab / L = ${fmt(r.momentExtreme)} N·mm = ${fmt(r.momentExtremeNm)} N·m`,
          `v(a) = Pa²b²/(3EIL) = ${fmt(r.deflectionAtLoad)} mm; midspan v(L/2) = ${fmt(r.deflectionMid)} mm`,
          `Exact maximum deflection at xv = ${fmt(r.deflectionMaxX)} mm: vmax = ${fmt(r.deflectionMax)} mm`,
          r.bendingStress === null ? 'W omitted: bending stress skipped.' : `|σ| = |M(a)| / W = ${fmt(r.bendingStress)} MPa`
        ] : [
          `E = ${fmt(num(x.E))} × 1000 MPa；b = L − a = ${fmt(r.L)} − ${fmt(r.a)} = ${fmt(r.b)} mm`,
          `RA = Pb / L = ${fmt(r.reactionA)} N；RB = Pa / L = ${fmt(r.reactionB)} N（校核 RA + RB = ${fmt(r.reactionA + r.reactionB)} N）`,
          `Q(x)：左段 +${fmt(r.reactionA)} N，在 x = ${fmt(r.a)} mm 处跳变 ΔQ = −P，右段 ${fmt(-r.reactionB)} N`,
          `M(a) = Pab / L = ${fmt(r.momentExtreme)} N·mm = ${fmt(r.momentExtremeNm)} N·m`,
          `v(a) = Pa²b²/(3EIL) = ${fmt(r.deflectionAtLoad)} mm；跨中 v(L/2) = ${fmt(r.deflectionMid)} mm`,
          `精确最大挠度位置 xv = ${fmt(r.deflectionMaxX)} mm，vmax = ${fmt(r.deflectionMax)} mm`,
          r.bendingStress === null ? '未提供 W：不计算弯曲正应力。' : `|σ| = |M(a)| / W = ${fmt(r.bendingStress)} MPa`
        ],
        warnings: (r, x) => [
          num(x.P) < 0 ? T('向上加载：若支座不能抗拔，理想简支模型可能不成立。', 'Upward load: if physical supports cannot resist uplift, the idealized simply supported model may not hold.') : '',
          Math.abs(r.deflectionMax) / num(x.L) > 0.02 ? T('最大挠跨比超过 1/50，建议检查小挠度假设；这不是规范限值。', 'Maximum deflection-to-span ratio exceeds 1/50; verify small-deflection assumption.') : ''
        ].filter(Boolean).join(' ')
      },
      ss_udl: {
        label: en ? 'SS · Uniform Load' : '简支·满跨均布',
        title: en ? 'Simply Supported Beam — Uniformly Distributed Load' : '简支梁满跨均布载荷',
        subtitle: en
          ? 'Ideal pin-roller supports with uniform load intensity q over the entire span (1 N/mm = 1 kN/m)'
          : '两端理想简支、全跨承受均匀分布载荷 q（1 N/mm = 1 kN/m）',
        fields: [
          field('q', '均布载荷集度 q', 'Distributed load q', 'N/mm', 5, '向下为正，向上为负；1 N/mm = 1 kN/m。', 'Downward positive, upward negative; 1 N/mm = 1 kN/m.'),
          field('L', '支座间跨长 L', 'Span length L', 'mm', 2000),
          field('E', '弹性模量 E', 'Elastic modulus E', 'GPa', 200, '1 GPa = 1000 MPa。', '1 GPa = 1000 MPa.'),
          field('I', '抗弯截面惯性矩 I', 'Second Moment of Area I', 'mm⁴', 8000000, '关于弯曲中性轴的截面二次矩。', 'Second moment of area about the neutral bending axis.'),
          field('W', '抗弯截面系数 W（选填）', 'Section modulus W (optional)', 'mm³', 160000, 'W = I/c；用于跨中最大弯矩截面正应力幅值。', 'W = I/c; bending stress at midspan.', true)
        ],
        formulas: en ? [
          ['RA = RB = qL / 2', 'Total load qL shared equally by both supports (upward positive).'],
          ['Q(x) = qL/2 − qx', 'Linear Shear Force Diagram crossing zero at midspan x = L/2.'],
          ['M(x) = qx(L − x) / 2, Mmax = qL² / 8', 'Parabolic Bending Moment Diagram peaking at zero-shear point x = L/2.'],
          ['vmid = 5qL⁴ / (384EI)', 'Euler–Bernoulli midspan (maximum) deflection (downward positive).'],
          ['|σ| = |Mmax| / W', 'Optional outer-fiber bending stress magnitude at midspan.']
        ] : [
          ['RA = RB = qL / 2', '总载荷 qL 由两端支座均分，向上为正。'],
          ['Q(x) = qL/2 − qx', '全跨线性变化，在跨中 x = L/2 处过零点。'],
          ['M(x) = qx(L − x) / 2，Mmax = qL² / 8', '二次抛物线，在剪力零点 x = L/2 处取得极值。'],
          ['vmid = 5qL⁴ / (384EI)', 'Euler–Bernoulli 梁跨中（即最大）挠度，向下为正。'],
          ['|σ| = |Mmax| / W', '选填 W 后计算跨中截面外缘弯曲正应力幅值。']
        ],
        source: en
          ? 'Derivation: Static equilibrium + dQ/dx = −q, dM/dx = Q + Euler–Bernoulli integration EIv″ = −M (Wikipedia: Euler–Bernoulli beam theory).'
          : '公式推导：静力平衡 + 微分关系 dQ/dx = −q、dM/dx = Q + EIv″ = −M 积分（参见 Wikipedia Euler–Bernoulli beam theory）。',
        assumptions: en ? [
          'Ideal pin and roller supports with constant uniformly distributed load intensity q across the entire span L.',
          'Uniform cross-section, homogeneous linear-elastic slender beam, small deflections, shear deformation neglected.',
          'Sign convention: q and v downward positive; reactions upward positive; clockwise shear positive; bottom-tension moment positive.'
        ] : [
          '理想铰支与滚支，载荷沿全跨 L 均匀分布，集度 q 为常量。',
          '等截面、均质线弹性、细长梁小变形假设，忽略剪切变形。',
          '符号约定：q 与挠度 v 向下为正；支反力向上为正；剪力顺时针为正；弯矩下缘受拉为正。'
        ],
        results: r => en ? [
          metric('Max Moment Mmax', r.momentExtremeNm, 'N·m', `At x = ${fmt(r.L / 2)} mm (zero shear)`, true),
          metric('Midspan Deflection vmid', r.deflection, 'mm', r.deflection > 0 ? 'Downward (maximum)' : r.deflection < 0 ? 'Upward (maximum)' : 'Zero deflection', true),
          metric('Left Reaction RA', r.reactionA, 'N', 'qL / 2, upward positive'),
          metric('Right Reaction RB', r.reactionB, 'N', 'qL / 2, upward positive'),
          metric('Max Shear |Q|max', r.shearMax, 'N', 'At supports x = 0 and x = L'),
          metric('Bending Stress |σ|', r.bendingStress, r.bendingStress === null ? 'Enter W to calculate' : 'MPa', r.bendingStress === null ? '' : 'At midspan section')
        ] : [
          metric('跨中最大弯矩 Mmax', r.momentExtremeNm, 'N·m', `x = ${fmt(r.L / 2)} mm（剪力零点）`, true),
          metric('跨中最大挠度 vmid', r.deflection, 'mm', r.deflection > 0 ? '向下' : r.deflection < 0 ? '向上' : '无挠度', true),
          metric('左支座反力 RA', r.reactionA, 'N', 'qL / 2，向上为正'),
          metric('右支座反力 RB', r.reactionB, 'N', 'qL / 2，向上为正'),
          metric('最大剪力幅值 |Q|max', r.shearMax, 'N', '发生于 x = 0 与 x = L'),
          metric('外缘弯曲正应力幅值', r.bendingStress, r.bendingStress === null ? '选填 W 后计算' : 'MPa', r.bendingStress === null ? '' : '发生于跨中截面')
        ],
        steps: (x, r) => en ? [
          `E = ${fmt(num(x.E))} × 1000 MPa; total load qL = ${fmt(num(x.q) * num(x.L))} N`,
          `RA = RB = qL / 2 = ${fmt(r.reactionA)} N`,
          `Q(x) = ${fmt(r.reactionA)} − ${fmt(num(x.q))}·x; zero shear at x = ${fmt(r.L / 2)} mm`,
          `Mmax = qL² / 8 = ${fmt(r.momentExtreme)} N·mm = ${fmt(r.momentExtremeNm)} N·m`,
          `vmid = 5qL⁴ / (384EI) = ${fmt(r.deflection)} mm`,
          r.bendingStress === null ? 'W omitted: bending stress skipped.' : `|σ| = |Mmax| / W = ${fmt(r.bendingStress)} MPa`
        ] : [
          `E = ${fmt(num(x.E))} × 1000 MPa；总载荷 qL = ${fmt(num(x.q) * num(x.L))} N`,
          `RA = RB = qL / 2 = ${fmt(r.reactionA)} N`,
          `Q(x) = ${fmt(r.reactionA)} − ${fmt(num(x.q))}·x，零点位于 x = ${fmt(r.L / 2)} mm`,
          `Mmax = qL² / 8 = ${fmt(r.momentExtreme)} N·mm = ${fmt(r.momentExtremeNm)} N·m`,
          `vmid = 5qL⁴ / (384EI) = ${fmt(r.deflection)} mm`,
          r.bendingStress === null ? '未提供 W：不计算弯曲正应力。' : `|σ| = |Mmax| / W = ${fmt(r.bendingStress)} MPa`
        ],
        warnings: (r, x) => [
          num(x.q) < 0 ? T('向上均布载荷：若支座不能抗拔，理想简支模型可能不成立。', 'Upward distributed load: if supports cannot resist uplift, the idealized simply supported model may not hold.') : '',
          Math.abs(r.deflection) / num(x.L) > 0.02 ? T('挠跨比超过 1/50，建议检查小挠度假设；这不是规范限值。', 'Deflection-to-span ratio exceeds 1/50; verify small-deflection assumption.') : ''
        ].filter(Boolean).join(' ')
      },
      cant_end: {
        label: en ? 'Cantilever · End Load' : '悬臂·端部集中',
        title: en ? 'Cantilever Beam — Free-End Point Load' : '悬臂梁自由端集中载荷',
        subtitle: en
          ? 'Fixed at left end A (x = 0), free at right end B (x = L) under end point load P'
          : '左端 A（x = 0）完全固定，右端 B（x = L）自由并承受集中载荷 P',
        fields: [
          field('P', '自由端集中载荷 P', 'Free-end point load P', 'N', 10000, '向下为正，向上为负；可为 0。', 'Downward positive, upward negative; 0 allowed.'),
          field('L', '悬臂长度 L', 'Cantilever length L', 'mm', 2000),
          field('E', '弹性模量 E', 'Elastic modulus E', 'GPa', 200, '1 GPa = 1000 MPa。', '1 GPa = 1000 MPa.'),
          field('I', '抗弯截面惯性矩 I', 'Second Moment of Area I', 'mm⁴', 8000000, '关于弯曲中性轴的截面二次矩。', 'Second moment of area about the neutral bending axis.'),
          field('W', '抗弯截面系数 W（选填）', 'Section modulus W (optional)', 'mm³', 160000, 'W = I/c；用于固定端最大弯矩截面正应力幅值。', 'W = I/c; bending stress at fixed end x = 0.', true)
        ],
        formulas: en ? [
          ['RA = P (upward), MA = PL (CCW reaction moment)', 'Fixed-end support reactions balancing external force and moment.'],
          ['Q(x) = P (0 < x < L)', 'Constant shear across the span; closed vertically at x = 0 and x = L.'],
          ['M(x) = −P(L − x), M(0) = −PL', 'Peak bending moment at fixed end; negative (top fiber in tension) for downward load.'],
          ['v(L) = PL³ / (3EI)', 'Free-end (maximum) deflection under boundary conditions v(0) = 0, v′(0) = 0.'],
          ['|σ| = |M(0)| / W = |P|L / W', 'Optional outer-fiber bending stress magnitude at fixed end.']
        ] : [
          ['RA = P（向上），MA = PL（逆时针反力偶）', '左端固定支座平衡外力与外力矩。'],
          ['Q(x) = P（0 < x < L）', '全跨剪力为常数 P，在两端分别由 RA 与 P 跳变闭合。'],
          ['M(x) = −P(L − x)，M(0) = −PL', '固定端弯矩幅值最大；向下载荷使上缘受拉，故为负弯矩。'],
          ['v(L) = PL³ / (3EI)', '自由端（即最大）挠度，向下为正（v(0) = 0, v′(0) = 0）。'],
          ['|σ| = |M(0)| / W = |P|L / W', '选填 W 后计算固定端截面外缘弯曲正应力幅值。']
        ],
        source: en
          ? 'Derivation: Fixed-end equilibrium + Euler–Bernoulli integration with v(0)=0, v′(0)=0 (Wikipedia: Euler–Bernoulli beam theory).'
          : '公式推导：固定端静力平衡 + 截面法 + Euler–Bernoulli 边界条件 v(0)=0, v′(0)=0 积分（参见 Wikipedia Euler–Bernoulli beam theory）。',
        assumptions: en ? [
          'Left end A (x = 0) is an ideal rigid clamp (zero displacement and zero slope); right end B (x = L) is completely free.',
          'Uniform cross-section, homogeneous linear-elastic slender beam, small deflections, shear deformation and root fillet stress concentration neglected.',
          'Sign convention: P and v downward positive; reaction moment MA counterclockwise positive; internal moment M positive for bottom tension (downward load gives negative M, top tension).'
        ] : [
          '左端 A（x = 0）为理想刚性固定端（竖向位移与转角均为零），右端 B（x = L）完全自由。',
          '等截面、均质线弹性、细长梁小挠度，忽略剪切变形与根部圆角应力集中。',
          '符号约定：载荷 P 与挠度 v 向下为正；固定端反力偶 MA 逆时针为正；截面弯矩 M 下缘受拉为正（向下受载时悬臂梁全跨为负弯矩，上缘受拉）。'
        ],
        results: r => en ? [
          metric('Fixed-End Moment M(0)', r.momentExtremeNm, 'N·m', r.momentExtreme < 0 ? 'Negative (top tension)' : r.momentExtreme > 0 ? 'Positive (bottom tension)' : 'Zero moment', true),
          metric('Free-End Deflection v(L)', r.deflection, 'mm', r.deflection > 0 ? 'Downward (maximum)' : r.deflection < 0 ? 'Upward (maximum)' : 'Zero deflection', true),
          metric('Fixed-End Force RA', r.reactionA, 'N', 'Upward positive'),
          metric('Fixed-End Couple MA', r.momentANm, 'N·m', 'CCW positive (opposite sign to M(0))'),
          metric('Max Shear |Q|max', r.shearMax, 'N', 'Constant across span'),
          metric('Fixed-End Stress |σ|', r.bendingStress, r.bendingStress === null ? 'Enter W to calculate' : 'MPa', r.bendingStress === null ? '' : 'At fixed end x = 0')
        ] : [
          metric('固定端弯矩 M(0)', r.momentExtremeNm, 'N·m', r.momentExtreme < 0 ? '负弯矩（上缘受拉）' : r.momentExtreme > 0 ? '正弯矩（下缘受拉）' : '无弯矩', true),
          metric('自由端最大挠度 v(L)', r.deflection, 'mm', r.deflection > 0 ? '向下' : r.deflection < 0 ? '向上' : '无挠度', true),
          metric('固定端竖向反力 RA', r.reactionA, 'N', '向上为正'),
          metric('固定端反力偶 MA', r.momentANm, 'N·m', '逆时针为正（与 M(0) 异号）'),
          metric('最大剪力幅值 |Q|max', r.shearMax, 'N', '全跨恒定剪力'),
          metric('固定端弯曲正应力幅值', r.bendingStress, r.bendingStress === null ? '选填 W 后计算' : 'MPa', r.bendingStress === null ? '' : '发生于 x = 0 固定端')
        ],
        steps: (x, r) => en ? [
          `E = ${fmt(num(x.E))} × 1000 MPa`,
          `Fixed-end reaction RA = P = ${fmt(r.reactionA)} N; reaction couple MA = PL = ${fmt(r.momentANm)} N·m (CCW positive)`,
          `Shear Q(x) = ${fmt(num(x.P))} N for 0 < x < ${fmt(r.L)} mm`,
          `Moment M(x) = −P(L − x); at fixed end M(0) = ${fmt(r.momentExtreme)} N·mm = ${fmt(r.momentExtremeNm)} N·m`,
          `Free-end deflection v(L) = PL³ / (3EI) = ${fmt(r.deflection)} mm`,
          r.bendingStress === null ? 'W omitted: bending stress skipped.' : `|σ| = |M(0)| / W = ${fmt(r.bendingStress)} MPa`
        ] : [
          `E = ${fmt(num(x.E))} × 1000 MPa`,
          `固定端反力 RA = P = ${fmt(r.reactionA)} N；反力偶 MA = PL = ${fmt(r.momentANm)} N·m（逆时针为正）`,
          `剪力 Q(x) ≡ ${fmt(num(x.P))} N（0 < x < ${fmt(r.L)} mm）`,
          `弯矩 M(x) = −P(L − x)，固定端 M(0) = ${fmt(r.momentExtreme)} N·mm = ${fmt(r.momentExtremeNm)} N·m`,
          `自由端挠度 v(L) = PL³ / (3EI) = ${fmt(r.deflection)} mm`,
          r.bendingStress === null ? '未提供 W：不计算弯曲正应力。' : `|σ| = |M(0)| / W = ${fmt(r.bendingStress)} MPa`
        ],
        warnings: (r, x) => Math.abs(r.deflection) / num(x.L) > 0.02
          ? T('自由端挠跨比超过 1/50，建议检查小挠度与线弹性假设；这不是规范限值。', 'Free-end deflection-to-span ratio exceeds 1/50; verify small-deflection assumption (not a code limit).')
          : ''
      },
      cant_udl: {
        label: en ? 'Cantilever · Uniform' : '悬臂·满跨均布',
        title: en ? 'Cantilever Beam — Uniformly Distributed Load' : '悬臂梁满跨均布载荷',
        subtitle: en
          ? 'Fixed at left end A (x = 0) with uniform load intensity q over the entire span (1 N/mm = 1 kN/m)'
          : '左端 A（x = 0）完全固定，全跨承受均匀分布载荷 q（1 N/mm = 1 kN/m）',
        fields: [
          field('q', '均布载荷集度 q', 'Distributed load q', 'N/mm', 5, '向下为正，向上为负；1 N/mm = 1 kN/m。', 'Downward positive, upward negative; 1 N/mm = 1 kN/m.'),
          field('L', '悬臂长度 L', 'Cantilever length L', 'mm', 2000),
          field('E', '弹性模量 E', 'Elastic modulus E', 'GPa', 200, '1 GPa = 1000 MPa。', '1 GPa = 1000 MPa.'),
          field('I', '抗弯截面惯性矩 I', 'Second Moment of Area I', 'mm⁴', 8000000, '关于弯曲中性轴的截面二次矩。', 'Second moment of area about the neutral bending axis.'),
          field('W', '抗弯截面系数 W（选填）', 'Section modulus W (optional)', 'mm³', 160000, 'W = I/c；用于固定端最大弯矩截面正应力幅值。', 'W = I/c; bending stress at fixed end x = 0.', true)
        ],
        formulas: en ? [
          ['RA = qL (upward), MA = qL² / 2 (CCW reaction moment)', 'Fixed-end reactions balancing total load and resultant moment.'],
          ['Q(x) = q(L − x)', 'Linear Shear Force Diagram decreasing from qL at x = 0 to 0 at x = L.'],
          ['M(x) = −q(L − x)² / 2, M(0) = −qL² / 2', 'Parabolic Bending Moment Diagram peaking at fixed end with zero slope at free end.'],
          ['v(L) = qL⁴ / (8EI)', 'Free-end (maximum) deflection (downward positive).'],
          ['|σ| = |M(0)| / W = |q|L² / (2W)', 'Optional outer-fiber bending stress magnitude at fixed end.']
        ] : [
          ['RA = qL（向上），MA = qL² / 2（逆时针反力偶）', '左端固定支座平衡总载荷与合力矩。'],
          ['Q(x) = q(L − x)', '从固定端 qL 线性减小至自由端 0。'],
          ['M(x) = −q(L − x)² / 2，M(0) = −qL² / 2', '二次抛物线，固定端弯矩幅值最大，自由端斜率为 0。'],
          ['v(L) = qL⁴ / (8EI)', '自由端（即最大）挠度，向下为正。'],
          ['|σ| = |M(0)| / W = |q|L² / (2W)', '选填 W 后计算固定端截面外缘弯曲正应力幅值。']
        ],
        source: en
          ? 'Derivation: Fixed-end equilibrium + dQ/dx = −q, dM/dx = Q + Euler–Bernoulli integration (Wikipedia: Euler–Bernoulli beam theory).'
          : '公式推导：固定端静力平衡 + 微分关系 dQ/dx = −q、dM/dx = Q + EIv″ = −M 积分（参见 Wikipedia Euler–Bernoulli beam theory）。',
        assumptions: en ? [
          'Left end A (x = 0) is an ideal rigid clamp; right end B (x = L) is free; distributed load intensity q is uniform.',
          'Uniform cross-section, homogeneous linear-elastic slender beam, small deflections, shear deformation and root stress concentration neglected.',
          'Sign convention: q and v downward positive; MA counterclockwise positive; internal moment M positive for bottom tension.'
        ] : [
          '左端 A（x = 0）为理想刚性固定端，右端 B（x = L）自由，全跨均布载荷集度 q 恒定。',
          '等截面、均质线弹性、细长梁小变形假设，忽略剪切变形与根部应力集中。',
          '符号约定：q 与挠度 v 向下为正；固定端反力偶 MA 逆时针为正；截面弯矩 M 下缘受拉为正（向下受载时为负弯矩）。'
        ],
        results: r => en ? [
          metric('Fixed-End Moment M(0)', r.momentExtremeNm, 'N·m', r.momentExtreme < 0 ? 'Negative (top tension)' : r.momentExtreme > 0 ? 'Positive (bottom tension)' : 'Zero moment', true),
          metric('Free-End Deflection v(L)', r.deflection, 'mm', r.deflection > 0 ? 'Downward (maximum)' : r.deflection < 0 ? 'Upward (maximum)' : 'Zero deflection', true),
          metric('Fixed-End Force RA', r.reactionA, 'N', 'qL, upward positive'),
          metric('Fixed-End Couple MA', r.momentANm, 'N·m', 'qL² / 2, CCW positive'),
          metric('Max Shear |Q|max', r.shearMax, 'N', 'At fixed end x = 0'),
          metric('Fixed-End Stress |σ|', r.bendingStress, r.bendingStress === null ? 'Enter W to calculate' : 'MPa', r.bendingStress === null ? '' : 'At fixed end x = 0')
        ] : [
          metric('固定端弯矩 M(0)', r.momentExtremeNm, 'N·m', r.momentExtreme < 0 ? '负弯矩（上缘受拉）' : r.momentExtreme > 0 ? '正弯矩（下缘受拉）' : '无弯矩', true),
          metric('自由端最大挠度 v(L)', r.deflection, 'mm', r.deflection > 0 ? '向下' : r.deflection < 0 ? '向上' : '无挠度', true),
          metric('固定端竖向反力 RA', r.reactionA, 'N', 'qL，向上为正'),
          metric('固定端反力偶 MA', r.momentANm, 'N·m', 'qL² / 2，逆时针为正'),
          metric('最大剪力幅值 |Q|max', r.shearMax, 'N', '发生于 x = 0 固定端'),
          metric('固定端弯曲正应力幅值', r.bendingStress, r.bendingStress === null ? '选填 W 后计算' : 'MPa', r.bendingStress === null ? '' : '发生于 x = 0 固定端')
        ],
        steps: (x, r) => en ? [
          `E = ${fmt(num(x.E))} × 1000 MPa; total load qL = ${fmt(r.reactionA)} N`,
          `Fixed-end reaction RA = ${fmt(r.reactionA)} N; reaction couple MA = qL² / 2 = ${fmt(r.momentANm)} N·m`,
          `Q(x) = q(L − x): ${fmt(r.reactionA)} N at x = 0, linearly decreasing to 0 N at x = L`,
          `M(0) = −qL² / 2 = ${fmt(r.momentExtreme)} N·mm = ${fmt(r.momentExtremeNm)} N·m`,
          `Free-end deflection v(L) = qL⁴ / (8EI) = ${fmt(r.deflection)} mm`,
          r.bendingStress === null ? 'W omitted: bending stress skipped.' : `|σ| = |M(0)| / W = ${fmt(r.bendingStress)} MPa`
        ] : [
          `E = ${fmt(num(x.E))} × 1000 MPa；总载荷 qL = ${fmt(r.reactionA)} N`,
          `固定端反力 RA = ${fmt(r.reactionA)} N；反力偶 MA = qL² / 2 = ${fmt(r.momentANm)} N·m`,
          `Q(x) = q(L − x)：x = 0 处为 ${fmt(r.reactionA)} N，线性降至 x = L 处为 0 N`,
          `M(0) = −qL² / 2 = ${fmt(r.momentExtreme)} N·mm = ${fmt(r.momentExtremeNm)} N·m`,
          `自由端挠度 v(L) = qL⁴ / (8EI) = ${fmt(r.deflection)} mm`,
          r.bendingStress === null ? '未提供 W：不计算弯曲正应力。' : `|σ| = |M(0)| / W = ${fmt(r.bendingStress)} MPa`
        ],
        warnings: (r, x) => Math.abs(r.deflection) / num(x.L) > 0.02
          ? T('自由端挠跨比超过 1/50，建议检查小挠度与线弹性假设；这不是规范限值。', 'Free-end deflection-to-span ratio exceeds 1/50; verify small-deflection assumption (not a code limit).')
          : ''
      }
    };

    const SIMPLE_CONFIGS = {
      axial: {
        title: en ? 'Axial Loading — Stress & Strain' : '轴向应力与应变',
        subtitle: en ? 'Tension and compression of a prismatic straight bar under centric axial force' : '等截面直杆在中心轴力下的拉伸与压缩',
        fields: [
          field('F', '轴力 F', 'Axial force F', 'N', 20000, '拉伸为正，压缩为负；可为 0。', 'Tension positive, compression negative; 0 allowed.'),
          field('A', '横截面面积 A', 'Cross-sectional area A', 'mm²', 200),
          field('L', '原始长度 L', 'Original length L', 'mm', 1000),
          field('E', '弹性模量 E', 'Elastic modulus E', 'GPa', 200, '1 GPa = 1000 MPa。', '1 GPa = 1000 MPa.')
        ],
        formulas: en ? [
          ['σ = F / A', 'Normal stress σ; 1 N/mm² = 1 MPa.'],
          ['ε = σ / E', 'Uniaxial Hooke’s law; dimensionless normal strain.'],
          ['ΔL = εL = FL / (EA)', 'Axial deformation; elongation positive, shortening negative.']
        ] : [
          ['σ = F / A', '正应力 σ；1 N/mm² = 1 MPa。'],
          ['ε = σ / E', '单轴胡克定律；线应变无量纲。'],
          ['ΔL = εL = FL / (EA)', '轴向变形；伸长为正，缩短为负。']
        ],
        source: en
          ? 'Reference: Axial equilibrium and uniaxial Hooke’s law (Engineering LibreTexts: Mechanics of Materials).'
          : '公式来源：轴向拉压基本静力平衡与胡克定律（参见 Engineering LibreTexts: Mechanics of Materials）。',
        assumptions: en ? [
          'Prismatic straight bar; homogeneous, isotropic, linear-elastic material.',
          'Axial load passes through the cross-section centroid; end stress concentrations and other loads neglected.',
          'Small strain; elastic modulus E remains constant over the load range.',
          'Tension is positive and compression is negative for stress, strain, and deformation.',
          'Does not check column buckling, plasticity, or allowable design stress.'
        ] : [
          '均匀、等截面直杆，材料均质、各向同性、线弹性。',
          '轴力沿杆轴通过截面形心；忽略端部应力集中和其他载荷。',
          '变形较小；E 在计算范围内为常量。',
          '拉伸为正，压缩为负（应力、应变、变形均遵循）。',
          '不计算压杆屈曲、塑性或强度许用值；压缩细长杆需另作稳定性校核。'
        ],
        results: r => en ? [
          metric('Normal Stress σ', r.stress, 'MPa', r.stress > 0 ? 'Tensile stress' : r.stress < 0 ? 'Compressive stress' : 'Zero stress', true),
          metric('Axial Elongation ΔL', r.delta, 'mm', r.delta > 0 ? 'Elongation' : r.delta < 0 ? 'Shortening' : 'Zero deformation', true),
          metric('Normal Strain ε', r.strain, 'dimensionless'),
          metric('Microstrain', r.microstrain, 'με', '1 με = 10⁻⁶')
        ] : [
          metric('正应力 σ', r.stress, 'MPa', r.stress > 0 ? '拉应力' : r.stress < 0 ? '压应力' : '无轴向应力', true),
          metric('轴向变形 ΔL', r.delta, 'mm', r.delta > 0 ? '伸长' : r.delta < 0 ? '缩短' : '无变形', true),
          metric('线应变 ε', r.strain, '无量纲'),
          metric('线应变（微应变）', r.microstrain, 'με', '1 με = 10⁻⁶')
        ],
        steps: (x, r) => en ? [
          `E = ${fmt(num(x.E))} × 1000 = ${fmt(num(x.E) * 1000)} MPa`,
          `σ = ${fmt(num(x.F))} / ${fmt(num(x.A))} = ${fmt(r.stress)} MPa`,
          `ε = ${fmt(r.stress)} / ${fmt(num(x.E) * 1000)} = ${fmt(r.strain)}`,
          `ΔL = ε × ${fmt(num(x.L))} = ${fmt(r.delta)} mm`
        ] : [
          `E = ${fmt(num(x.E))} × 1000 = ${fmt(num(x.E) * 1000)} MPa`,
          `σ = ${fmt(num(x.F))} / ${fmt(num(x.A))} = ${fmt(r.stress)} MPa`,
          `ε = ${fmt(r.stress)} / ${fmt(num(x.E) * 1000)} = ${fmt(r.strain)}`,
          `ΔL = ε × ${fmt(num(x.L))} = ${fmt(r.delta)} mm`
        ],
        warnings: r => Math.abs(r.strain) > 0.01
          ? T('应变量级较大，请检查小变形和线弹性假设。此提示不是材料失效判据。', 'Strain magnitude is large; verify small-strain and linear-elastic assumptions (not a material failure criterion).')
          : ''
      },
      torsion: {
        title: en ? 'Torsion of Circular Shafts' : '圆轴扭转',
        subtitle: en ? 'Pure torsion of solid or concentric hollow circular shafts under constant internal torque' : '实心或空心圆截面轴在恒定内扭矩下的纯扭转',
        fields: [
          field('T', '内扭矩 T', 'Internal torque T', 'N·m', 500, '绕所选 +x 轴按右手定则为正。', 'Positive by right-hand rule along +x axis.'),
          field('D', '外径 D', 'Outer diameter D', 'mm', 40),
          field('d', '内径 d', 'Inner diameter d', 'mm', 0, '实心轴填 0；空心轴须满足 0 < d < D。', 'Enter 0 for solid shaft; 0 < d < D for hollow shaft.'),
          field('L', '轴段长度 L', 'Shaft length L', 'mm', 1000),
          field('G', '剪切模量 G', 'Shear modulus G', 'GPa', 80, '1 GPa = 1000 MPa。', '1 GPa = 1000 MPa.')
        ],
        formulas: en ? [
          ['J = π(D⁴ − d⁴) / 32', 'Polar moment of area (equals Saint-Venant torsion constant for circular shafts).'],
          ['Wp = J / (D/2)', 'Polar section modulus.'],
          ['τmax = |T| / Wp', 'Maximum shear stress magnitude at outer surface; signed value is T/Wp.'],
          ['φ = TL / (GJ)', 'Signed angle of twist in radians; multiply by 180/π for degrees.']
        ] : [
          ['J = π(D⁴ − d⁴) / 32', '截面对圆心的极惯性矩（圆截面亦等于圣维南扭转常数）。'],
          ['Wp = J / (D/2)', '抗扭截面系数。'],
          ['τmax = |T| / Wp', '最大切应力幅值在外缘，有符号值为 T/Wp。'],
          ['φ = TL / (GJ)', '有符号扭转角，单位 rad；乘 180/π 换算为度。']
        ],
        source: en
          ? 'Reference: Pure torsion of circular shafts under plane-section assumption (Engineering LibreTexts; Wikipedia: Torsion constant).'
          : '公式来源：圆轴纯扭转平面假设与剪切胡克定律（参见 Engineering LibreTexts / Wikipedia Torsion constant）。',
        assumptions: en ? [
          'Prismatic solid or concentric hollow circular shaft; internal torque T is constant along the segment.',
          'Homogeneous, isotropic, linear-elastic material under small strains and pure circular torsion.',
          'Cross-sections remain plane during twist; end effects, stress concentrations, and combined loads neglected.',
          'Right-hand rule about +x defines positive torque; φ keeps its sign while τmax is non-negative magnitude.',
          'Does not apply to non-circular sections, eccentric bores, stepped shafts, or plastic torsion.'
        ] : [
          '等截面实心或同心圆环轴；内扭矩 T 在该段为常量。',
          '材料均质、各向同性、线弹性，满足小应变、圆轴纯扭转假设。',
          '横截面旋转而保持平面；忽略端部效应、应力集中及其他载荷。',
          '取 +x 为参考轴，正扭矩与右手定则一致；φ 保留符号，τmax 始终为非负幅值。',
          '非圆截面、非同心孔、多段变截面轴、塑性扭转不适用。'
        ],
        results: r => en ? [
          metric('Max Shear Stress τmax', r.tauMax, 'MPa', 'Outer-surface magnitude', true),
          metric('Angle of Twist φ', r.theta, 'rad', r.theta < 0 ? 'Negative twist' : r.theta > 0 ? 'Positive twist' : 'No twist', true),
          metric('Angle of Twist φ', r.degrees, '°'),
          metric('Signed Surface Shear τ', r.tau, 'MPa', 'Matches torque sign'),
          metric('Polar Moment of Area J', r.J, 'mm⁴'),
          metric('Polar Section Modulus Wp', r.Wp, 'mm³')
        ] : [
          metric('最大切应力 τmax', r.tauMax, 'MPa', '外缘应力幅值', true),
          metric('扭转角 φ', r.theta, 'rad', r.theta < 0 ? '负向旋转' : r.theta > 0 ? '正向旋转' : '无扭转', true),
          metric('扭转角 φ', r.degrees, '°'),
          metric('有符号外缘切应力', r.tau, 'MPa', '按扭矩正负'),
          metric('极惯性矩 J', r.J, 'mm⁴'),
          metric('抗扭截面系数 Wp', r.Wp, 'mm³')
        ],
        steps: (x, r) => en ? [
          `T = ${fmt(num(x.T))} × 1000 = ${fmt(num(x.T) * 1000)} N·mm; G = ${fmt(num(x.G))} × 1000 MPa`,
          `J = π(${fmt(num(x.D))}⁴ − ${fmt(num(x.d))}⁴) / 32 = ${fmt(r.J)} mm⁴`,
          `Wp = J / (${fmt(num(x.D))} / 2) = ${fmt(r.Wp)} mm³`,
          `τmax = |T| / Wp = ${fmt(r.tauMax)} MPa`,
          `φ = TL / (GJ) = ${fmt(r.theta)} rad = ${fmt(r.degrees)}°`
        ] : [
          `T = ${fmt(num(x.T))} × 1000 = ${fmt(num(x.T) * 1000)} N·mm；G = ${fmt(num(x.G))} × 1000 MPa`,
          `J = π(${fmt(num(x.D))}⁴ − ${fmt(num(x.d))}⁴) / 32 = ${fmt(r.J)} mm⁴`,
          `Wp = J / (${fmt(num(x.D))} / 2) = ${fmt(r.Wp)} mm³`,
          `τmax = |T| / Wp = ${fmt(r.tauMax)} MPa`,
          `φ = TL / (GJ) = ${fmt(r.theta)} rad = ${fmt(r.degrees)}°`
        ],
        warnings: r => Math.abs(r.theta) > 0.2
          ? T('总扭转角较大，请结合材料与实际轴段核对模型适用性；这不是刚度允许值。', 'Total twist angle is large; verify small-deformation applicability (not a stiffness limit).')
          : ''
      }
    };

    return { SECTION_SUBS, BEAM_SUBS, SIMPLE_CONFIGS };
  }

  const initCfgs = buildConfigs();
  const makeState = fields => Object.fromEntries(fields.map(f => [f.key, String(f.example)]));
  const state = {
    axial: makeState(initCfgs.SIMPLE_CONFIGS.axial.fields),
    torsion: makeState(initCfgs.SIMPLE_CONFIGS.torsion.fields),
    beam: Object.fromEntries(Object.entries(initCfgs.BEAM_SUBS).map(([k, c]) => [k, makeState(c.fields)])),
    section: Object.fromEntries(Object.entries(initCfgs.SECTION_SUBS).map(([k, c]) => [k, makeState(c.fields)]))
  };
  let current = 'axial';
  let beamCaseKey = 'ss_center';
  let sectionTypeKey = 'rect';
  let lastCopyText = '';
  let lastTransfer = null;

  const div = (cls, value) => {
    const e = document.createElement('div');
    e.className = cls;
    if (value !== undefined) e.textContent = value;
    return e;
  };

  function getActiveConfig() {
    const cfgs = buildConfigs();
    if (current === 'beam') return cfgs.BEAM_SUBS[beamCaseKey];
    if (current === 'section') return cfgs.SECTION_SUBS[sectionTypeKey];
    return cfgs.SIMPLE_CONFIGS[current];
  }

  function getActiveValues() {
    if (current === 'beam') return state.beam[beamCaseKey];
    if (current === 'section') return state.section[sectionTypeKey];
    return state[current];
  }

  function renderTransferBanner() {
    const banner = $('transfer-banner');
    if (!banner) return;
    if (!lastTransfer) {
      banner.textContent = '';
      return;
    }
    const tr = lastTransfer;
    const shape = tr.type === 'rect'
      ? T(`矩形 b=${fmt(tr.b)} mm, h=${fmt(tr.h)} mm`, `Rectangle b=${fmt(tr.b)} mm, h=${fmt(tr.h)} mm`)
      : tr.type === 'circle'
        ? T(`实心圆 D=${fmt(tr.D)} mm`, `Solid Circle D=${fmt(tr.D)} mm`)
        : T(`空心圆 D=${fmt(tr.D)} mm, d=${fmt(tr.d)} mm`, `Hollow Circle D=${fmt(tr.D)} mm, d=${fmt(tr.d)} mm`);
    if (tr.target === 'axial') {
      banner.textContent = T(`已从截面性质（${shape}）带入面积 A = ${fmt(tr.A)} mm²。`, `Imported from Section Properties (${shape}): A = ${fmt(tr.A)} mm².`);
    } else if (tr.target === 'torsion') {
      banner.textContent = T(`已从截面性质（${shape}）带入外径 D = ${fmt(tr.D)} mm、内径 d = ${fmt(tr.d)} mm。`, `Imported from Section Properties (${shape}): D = ${fmt(tr.D)} mm, d = ${fmt(tr.d)} mm.`);
    } else {
      const axis = tr.axis === 'y' ? 'y' : 'x';
      banner.textContent = T(
        `已从截面性质（${shape}）带入绕 ${axis} 轴抗弯参数 I = ${fmt(tr.I)} mm⁴、W = ${fmt(tr.W)} mm³。`,
        `Imported from Section Properties (${shape}, about ${axis}-axis): I = ${fmt(tr.I)} mm⁴, W = ${fmt(tr.W)} mm³.`
      );
    }
  }

  function applyStaticLang() {
    const s = STATIC_TEXT[lang];
    if (typeof document !== 'undefined') {
      if (document.documentElement) document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
      document.title = s.docTitle;
    }
    const setText = (id, txt) => { const el = $(id); if (el) el.textContent = txt; };
    setText('brand-title', s.brandTitle);
    setText('brand-subtitle', s.brandSubtitle);
    setText('version-text', s.version);
    setText('side-label', s.sideLabel);
    for (const k of ['axial', 'torsion', 'beam', 'section']) {
      setText(`nav-${k}-title`, s.nav[k][0]);
      setText(`nav-${k}-sub`, s.nav[k][1]);
    }
    const sn = $('side-note');
    if (sn) {
      sn.replaceChildren();
      const strong = document.createElement('strong');
      strong.textContent = s.sideNoteTitle;
      sn.append(strong, document.createElement('br'), div('', s.sideNoteBody1), div('', s.sideNoteBody2));
    }
    setText('input-card-title', s.inputCardTitle);
    setText('input-card-sub', s.inputCardSub);
    setText('submit-btn', s.submitBtn);
    setText('example', s.exampleBtn);
    setText('clear', s.clearBtn);
    setText('result-card-title', s.resultCardTitle);
    setText('transfer-heading', s.transferHeading);
    setText('beam-panel-title', s.beamPanelTitle);
    setText('beam-panel-sub', s.beamPanelSub);
    setText('notes-formula-title', s.notesFormulaTitle);
    setText('copy-steps', s.copyBtn);
    setText('notes-assumptions-title', s.notesAssumptionsTitle);
    setText('footer-text', s.footer);
    const navEl = $('module-nav');
    if (navEl) navEl.setAttribute('aria-label', s.sideLabel);
    const subEl = $('sub-modes');
    if (subEl) subEl.setAttribute('aria-label', T('子工况选择', 'Case selection'));
    if (typeof document.querySelectorAll === 'function') {
      try {
        document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
      } catch { /* minimal mock DOM may not support [data-lang] */ }
    }
    renderTransferBanner();
  }

  function renderSubModes() {
    const box = $('sub-modes');
    if (!box) return;
    box.replaceChildren();
    const cfgs = buildConfigs();
    if (current === 'beam') {
      Object.entries(cfgs.BEAM_SUBS).forEach(([k, cfg]) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.dataset.beamCase = k;
        btn.setAttribute('aria-pressed', String(k === beamCaseKey));
        btn.textContent = cfg.label;
        btn.addEventListener('click', () => {
          beamCaseKey = k;
          lastTransfer = null;
          renderTransferBanner();
          showForm();
        });
        box.append(btn);
      });
    } else if (current === 'section') {
      Object.entries(cfgs.SECTION_SUBS).forEach(([k, cfg]) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.dataset.sectionType = k;
        btn.setAttribute('aria-pressed', String(k === sectionTypeKey));
        btn.textContent = cfg.label;
        btn.addEventListener('click', () => {
          sectionTypeKey = k;
          lastTransfer = null;
          renderTransferBanner();
          showForm();
        });
        box.append(btn);
      });
    }
  }

  function showForm() {
    applyStaticLang();
    const s = STATIC_TEXT[lang];
    const c = getActiveConfig();
    const vals = getActiveValues();
    $('module-title').textContent = c.title;
    $('module-subtitle').textContent = c.subtitle;
    document.querySelectorAll('[data-module]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.module === current)));
    renderSubModes();
    $('fields').replaceChildren();
    c.fields.forEach(f => {
      const labelText = isEn() ? f.labelEn : f.labelZh;
      const hintText = isEn() ? f.hintEn : f.hintZh;
      const container = div('field');
      const label = document.createElement('label');
      label.htmlFor = 'input-' + f.key;
      label.textContent = labelText;
      if (!f.optional) {
        const req = document.createElement('small');
        req.textContent = s.required;
        label.append(req);
      }
      const wrap = div('input-wrap');
      const input = document.createElement('input');
      input.type = 'text';
      input.inputMode = 'decimal';
      input.id = 'input-' + f.key;
      input.name = f.key;
      input.value = vals[f.key];
      input.autocomplete = 'off';
      input.spellcheck = false;
      input.required = !f.optional;
      const unit = document.createElement('span');
      unit.id = 'unit-' + f.key;
      unit.textContent = f.unit;
      input.setAttribute('aria-describedby', unit.id + (hintText ? ' hint-' + f.key : ''));
      wrap.append(input, unit);
      container.append(label, wrap);
      if (hintText) {
        const p = div('hint', hintText);
        p.id = 'hint-' + f.key;
        container.append(p);
      }
      input.addEventListener('input', () => {
        vals[f.key] = input.value;
        invalidate(STATIC_TEXT[lang].statusDirty);
      });
      $('fields').append(container);
    });
    $('formulas').replaceChildren();
    c.formulas.forEach(([eq, desc]) => {
      const el = div('formula');
      const code = document.createElement('code');
      code.textContent = eq;
      const p = document.createElement('p');
      p.textContent = desc;
      el.append(code, p);
      $('formulas').append(el);
    });
    $('assumptions').replaceChildren();
    c.assumptions.forEach(item => {
      const li = document.createElement('li');
      li.textContent = item;
      $('assumptions').append(li);
    });
    const srcNote = $('source-note');
    if (srcNote) srcNote.textContent = c.source || '';
    const beamPanel = $('beam-panel');
    if (beamPanel) beamPanel.hidden = current !== 'beam';
    const transferBox = $('transfer-box');
    if (transferBox) transferBox.hidden = current !== 'section';
    calculate();
  }

  function renderTransferActions(r) {
    const box = $('transfer-box');
    const bar = $('transfer-bar');
    const note = $('transfer-note');
    if (!box || !bar || !note) return;
    if (current !== 'section') {
      box.hidden = true;
      return;
    }
    box.hidden = false;
    bar.replaceChildren();
    if (!r) {
      note.textContent = T(
        '完成有效截面计算后，可将适用参数一键传递至轴向、扭转或梁模块。',
        'After a valid section calculation, transfer applicable properties to Axial Loading, Torsion, or Beams.'
      );
      return;
    }

    const addBtn = (id, label, disabled, onClick) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip-btn';
      btn.id = id;
      btn.textContent = label;
      btn.disabled = disabled;
      if (!disabled) btn.addEventListener('click', onClick);
      bar.append(btn);
    };

    addBtn('transfer-axial', T(`传至轴向拉压（A = ${fmt(r.A)} mm²）`, `Send to Axial Loading (A = ${fmt(r.A)} mm²)`), false, () => {
      state.axial.A = fmtInput(r.A);
      lastTransfer = { target: 'axial', type: r.type, b: r.b, h: r.h, D: r.D, d: r.d, A: r.A };
      current = 'axial';
      showForm();
    });

    addBtn(
      'transfer-torsion',
      r.isCircular
        ? T(`传至圆轴扭转（D=${fmt(r.D)}, d=${fmt(r.d)} mm）`, `Send to Torsion (D=${fmt(r.D)}, d=${fmt(r.d)} mm)`)
        : T('圆轴扭转不适用（矩形存在翘曲）', 'Torsion unavailable (rectangle warps)'),
      !r.isCircular,
      () => {
        state.torsion.D = fmtInput(r.D);
        state.torsion.d = fmtInput(r.d);
        lastTransfer = { target: 'torsion', type: r.type, D: r.D, d: r.d };
        current = 'torsion';
        showForm();
      }
    );

    addBtn('transfer-beam-x', T('传至梁模块·绕 x 轴（Ix, Wx）', 'Send to Beams · x-axis (Ix, Wx)'), false, () => {
      Object.values(state.beam).forEach(bState => {
        bState.I = fmtInput(r.Ix);
        bState.W = fmtInput(r.Wx);
      });
      lastTransfer = { target: 'beam', axis: 'x', type: r.type, b: r.b, h: r.h, D: r.D, d: r.d, I: r.Ix, W: r.Wx };
      current = 'beam';
      showForm();
    });

    if (r.type === 'rect') {
      addBtn('transfer-beam-y', T('传至梁模块·绕 y 轴（Iy, Wy）', 'Send to Beams · y-axis (Iy, Wy)'), false, () => {
        Object.values(state.beam).forEach(bState => {
          bState.I = fmtInput(r.Iy);
          bState.W = fmtInput(r.Wy);
        });
        lastTransfer = { target: 'beam', axis: 'y', type: r.type, b: r.b, h: r.h, I: r.Iy, W: r.Wy };
        current = 'beam';
        showForm();
      });
    }

    note.textContent = r.isCircular
      ? T('圆截面与空心圆截面纯扭转无翘曲，支持传递至轴向、圆轴扭转与梁三个模块。', 'Circular and hollow circular sections do not warp under pure torsion and transfer cleanly to Axial Loading, Torsion, and Beams.')
      : T('提示：矩形截面仅可传递 A 至轴向模块、传递 Ix/Wx 或 Iy/Wy 至梁模块；几何极惯性矩 Ix+Iy 不是圣维南扭转常数，已禁止传给圆轴扭转。', 'Note: Rectangular sections transfer only A to Axial Loading and Ix/Wx or Iy/Wy to Beams. Polar moment Ix+Iy is NOT the Saint-Venant torsion constant, so transfer to Torsion is disabled.');
  }

  function invalidate(note, error = '') {
    const s = STATIC_TEXT[lang];
    lastCopyText = '';
    $('error').textContent = error;
    $('warning').textContent = '';
    $('result-status').textContent = note;
    $('results').replaceChildren(div('empty', note));
    $('steps').replaceChildren(div('muted', s.stepsPlaceholder));
    const known = $('known-list');
    if (known) known.replaceChildren();
    const copyBtn = $('copy-steps');
    if (copyBtn) copyBtn.disabled = true;
    const copyStatus = $('copy-status');
    if (copyStatus) copyStatus.textContent = '';
    renderTransferActions(null);
    draw(null);
    if (current === 'beam') drawBeamInternal(null);
  }

  function calculate() {
    const s = STATIC_TEXT[lang];
    const c = getActiveConfig();
    const x = getActiveValues();
    try {
      let r;
      if (current === 'axial') r = Mechanics.axial({ ...x, lang });
      else if (current === 'torsion') r = Mechanics.torsion({ ...x, lang });
      else if (current === 'section') r = Mechanics.section({ type: sectionTypeKey, ...x, lang });
      else r = Mechanics.beamCase({ caseType: beamCaseKey, ...x, lang });

      $('error').textContent = '';
      $('result-status').textContent = s.statusDone;
      const grid = div('result-grid');
      const resultItems = c.results(r);
      for (const m of resultItems) {
        const box = div('metric' + (m.hero ? ' hero' : ''));
        const name = div('name', m.name);
        const value = div('value', m.value === null && current === 'section' ? s.notApplicable : fmt(m.value));
        const unit = div('unit', m.unit);
        box.append(name, value, unit);
        if (m.detail) box.append(div('detail', m.detail));
        grid.append(box);
      }
      $('results').replaceChildren(grid);

      const warnText = c.warnings(r, x);
      $('warning').textContent = warnText;

      const known = $('known-list');
      if (known) {
        known.replaceChildren();
        c.fields.forEach(f => {
          const valStr = String(x[f.key] ?? '').trim();
          const labelText = isEn() ? f.labelEn : f.labelZh;
          known.append(div('known-tag', `${labelText} = ${valStr === '' ? s.notFilled : valStr + ' ' + f.unit}`));
        });
      }

      const stepList = c.steps(x, r);
      const h = document.createElement('h4');
      h.textContent = s.stepsHeading;
      const ol = document.createElement('ol');
      stepList.forEach(stepStr => {
        const li = document.createElement('li');
        li.textContent = stepStr;
        ol.append(li);
      });
      $('steps').replaceChildren(h, ol);

      lastCopyText = Mechanics.formatCalculationText({
        lang,
        title: c.title,
        subtitle: c.subtitle,
        inputs: c.fields.map(f => ({
          label: isEn() ? f.labelEn : f.labelZh,
          value: String(x[f.key] ?? '').trim() || s.notFilled,
          unit: String(x[f.key] ?? '').trim() ? f.unit : '',
          note: isEn() ? f.hintEn : f.hintZh
        })),
        formulas: c.formulas,
        steps: stepList,
        results: resultItems.map(m => ({
          name: m.name,
          displayValue: m.value === null && current === 'section' ? s.notApplicable : fmt(m.value),
          unit: m.unit,
          detail: m.detail
        })),
        warning: warnText,
        assumptions: c.assumptions,
        source: c.source
      });
      const copyBtn = $('copy-steps');
      if (copyBtn) copyBtn.disabled = false;
      const copyStatus = $('copy-status');
      if (copyStatus) copyStatus.textContent = '';

      renderTransferActions(current === 'section' ? r : null);
      draw(r);
      if (current === 'beam') drawBeamInternal(r);
    } catch (e) {
      invalidate(s.statusInvalid, e instanceof Mechanics.InputError ? e.message : s.unexpectedError);
    }
  }

  function makeHelpers(ctx) {
    const dark = '#164542', accent = '#087b70', force = '#b34a33', muted = '#536e6a', line = '#a6c8c2';
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const segment = (x1, y1, x2, y2, color = dark, lw = 2, dash = []) => {
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      ctx.setLineDash(dash);
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.setLineDash([]);
    };
    const text = (t, x, y, c = dark, size = 17, align = 'center') => {
      ctx.fillStyle = c;
      ctx.font = `${size}px system-ui, Microsoft YaHei, sans-serif`;
      ctx.textAlign = align;
      ctx.textBaseline = 'middle';
      ctx.fillText(t, x, y);
    };
    const arrow = (x1, y1, x2, y2, c = force, lw = 2.8) => {
      segment(x1, y1, x2, y2, c, lw);
      const a = Math.atan2(y2 - y1, x2 - x1);
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - 12 * Math.cos(a - 0.44), y2 - 12 * Math.sin(a - 0.44));
      ctx.lineTo(x2 - 12 * Math.cos(a + 0.44), y2 - 12 * Math.sin(a + 0.44));
      ctx.closePath();
      ctx.fill();
    };
    const dim = (a, b, y, label) => {
      segment(a, y, b, y, muted, 1.5);
      segment(a, y - 8, a, y + 8, muted, 1.5);
      segment(b, y - 8, b, y + 8, muted, 1.5);
      text(label, (a + b) / 2, y + 18, muted, 15);
    };
    const rect = (x, y, W, H, fill = '#d9ece7') => {
      ctx.fillStyle = fill;
      ctx.fillRect(x, y, W, H);
      ctx.strokeStyle = dark;
      ctx.lineWidth = 2.4;
      ctx.strokeRect(x, y, W, H);
    };
    const arcArrow = (cx, cy, rad, start, end, reverse = false, c = force) => {
      const a = reverse ? end : start;
      const b = reverse ? start : end;
      ctx.beginPath();
      ctx.strokeStyle = c;
      ctx.lineWidth = 2.8;
      ctx.arc(cx, cy, rad, a, b, reverse);
      ctx.stroke();
      const px = cx + rad * Math.cos(b);
      const py = cy + rad * Math.sin(b);
      const ang = b + (reverse ? -Math.PI / 2 : Math.PI / 2);
      arrow(px - 12 * Math.cos(ang), py - 12 * Math.sin(ang), px, py, c, 2.5);
    };
    return { dark, accent, force, muted, line, segment, text, arrow, dim, rect, arcArrow };
  }

  function draw(r) {
    const canvas = $('diagram');
    const ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
    if (!ctx) return;
    const w = 720, h = 320;
    ctx.clearRect(0, 0, w, h);
    const { dark, accent, force, muted, line, segment, text, arrow, dim, rect, arcArrow } = makeHelpers(ctx);

    if (current === 'axial') {
      const f = r ? num(state.axial.F) : 1;
      rect(175, 119, 370, 72);
      segment(80, 155, 640, 155, line, 1.5, [9, 7]);
      text(T('等截面直杆', 'Uniform Straight Bar'), 360, 92, dark, 18);
      text('A', 360, 176, muted, 18);
      if (f !== 0) {
        if (f > 0) { arrow(175, 155, 77, 155); arrow(545, 155, 643, 155); }
        else { arrow(77, 155, 175, 155); arrow(643, 155, 545, 155); }
        text('F', 108, 125, force, 19);
        text('F', 612, 125, force, 19);
      } else {
        text('F = 0', 360, 64, force, 19);
      }
      dim(175, 545, 232, T('原长 L', 'Original Length L'));
      $('diagram-note').textContent = r
        ? (f > 0 ? T('拉伸（正）', 'Tension (+)') : f < 0 ? T('压缩（负）', 'Compression (−)') : T('零载荷', 'Zero load'))
          + T(' · 受力示意，非比例绘制', ' · Schematic diagram (not to scale)')
        : T('示意图默认展示拉伸正方向，待计算。', 'Schematic shows positive tension direction by default; awaiting calculation.');
    } else if (current === 'torsion') {
      const t = r ? num(state.torsion.T) : 1;
      const D = r ? num(state.torsion.D) : 40;
      const d = r ? num(state.torsion.d) : 0;
      rect(125, 116, 340, 69);
      ctx.fillStyle = '#b8dcd3';
      ctx.beginPath();
      ctx.ellipse(465, 150.5, 18, 34.5, 0, 0, 2 * Math.PI);
      ctx.fill();
      ctx.strokeStyle = dark;
      ctx.lineWidth = 2;
      ctx.stroke();
      segment(82, 150, 517, 150, line, 1.4, [7, 6]);
      arrow(250, 89, 339, 89, accent);
      text(T('参考 +x', 'Ref +x'), 294, 67, accent, 16);
      if (t !== 0) {
        arcArrow(126, 150, 59, -1.15, 3.4, t > 0);
        arcArrow(465, 150, 59, -1.15, 3.4, t < 0);
        text(t > 0 ? '−T' : '+|T|', 88, 70, force, 18);
        text(t > 0 ? '+T' : '−|T|', 476, 70, force, 18);
      } else {
        text('T = 0', 295, 48, force, 18);
      }
      dim(125, 465, 238, T('轴段长度 L', 'Shaft Length L'));
      ctx.fillStyle = '#d9ece7';
      ctx.beginPath();
      ctx.arc(616, 150, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = dark;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      if (d > 0 && d < D) {
        ctx.beginPath();
        ctx.arc(616, 150, 48 * d / D, 0, Math.PI * 2);
        ctx.fillStyle = '#f5f9f8';
        ctx.fill();
        ctx.strokeStyle = dark;
        ctx.stroke();
      }
      segment(568, 150, 664, 150, muted, 1.5, [5, 4]);
      text(d > 0 ? T('空心截面', 'Hollow') : T('实心截面', 'Solid'), 616, 219, dark, 15);
      text(T('外径 D', 'Outer D'), 616, 87, muted, 15);
      if (d > 0) text(T('内径 d', 'Inner d'), 616, 150, muted, 13);
      $('diagram-note').textContent = T('双端扭矩示意 · 正负按 +x 右手定则，非比例绘制', 'Shaft torsion schematic · Right-hand rule about +x (not to scale)');
    } else if (current === 'section') {
      const cx = 345, cy = 156;
      segment(cx - 175, cy, cx + 175, cy, accent, 1.5, [7, 5]);
      segment(cx, cy - 115, cx, cy + 115, accent, 1.5, [7, 5]);
      arrow(cx + 150, cy, cx + 184, cy, accent, 1.8);
      arrow(cx, cy - 92, cx, cy - 124, accent, 1.8);
      text(T('x（形心轴）', 'x (centroidal)'), cx + 194, cy, accent, 14, 'left');
      text(T('y（形心轴）', 'y (centroidal)'), cx + 14, cy - 118, accent, 14, 'left');

      if (sectionTypeKey === 'rect') {
        const bVal = r ? r.b : 60;
        const hVal = r ? r.h : 100;
        const ratio = Math.max(0.28, Math.min(3.2, bVal / hVal));
        const maxH = 156, maxW = 240;
        let rw = maxH * ratio, rh = maxH;
        if (rw > maxW) { rw = maxW; rh = maxW / ratio; }
        rect(cx - rw / 2, cy - rh / 2, rw, rh);
        dim(cx - rw / 2, cx + rw / 2, cy + rh / 2 + 24, T(`宽 b = ${fmt(bVal)} mm`, `Width b = ${fmt(bVal)} mm`));
        const dx = cx - rw / 2 - 28;
        segment(dx, cy - rh / 2, dx, cy + rh / 2, muted, 1.5);
        segment(dx - 8, cy - rh / 2, dx + 8, cy - rh / 2, muted, 1.5);
        segment(dx - 8, cy + rh / 2, dx + 8, cy + rh / 2, muted, 1.5);
        text(T(`高 h = ${fmt(hVal)} mm`, `Height h = ${fmt(hVal)} mm`), dx - 10, cy, muted, 14, 'right');
        $('diagram-note').textContent = T(
          '矩形截面图 · 形心 O 位于几何中心；绕 x 轴弯曲对应 Ix、Wx，绕 y 轴对应 Iy、Wy。',
          'Rectangular cross-section · Centroid O at center; bending about x uses Ix/Wx, about y uses Iy/Wy.'
        );
      } else {
        const DVal = r ? r.D : 40;
        const dVal = sectionTypeKey === 'hollow' ? (r ? r.d : 20) : 0;
        const R = 84;
        ctx.fillStyle = '#d9ece7';
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = dark;
        ctx.lineWidth = 2.5;
        ctx.stroke();
        if (sectionTypeKey === 'hollow' && dVal > 0 && dVal < DVal) {
          const ri = R * dVal / DVal;
          ctx.beginPath();
          ctx.arc(cx, cy, ri, 0, Math.PI * 2);
          ctx.fillStyle = '#f5f9f8';
          ctx.fill();
          ctx.strokeStyle = dark;
          ctx.lineWidth = 2.2;
          ctx.stroke();
          segment(cx - ri, cy + 28, cx + ri, cy + 28, force, 1.5);
          text(T(`内径 d = ${fmt(dVal)} mm`, `Inner d = ${fmt(dVal)} mm`), cx, cy + 44, force, 13.5);
          text(T(`壁厚 t = ${fmt((DVal - dVal) / 2)} mm`, `Wall t = ${fmt((DVal - dVal) / 2)} mm`), cx - R - 18, cy - 42, muted, 13.5, 'right');
        }
        dim(cx - R, cx + R, cy + R + 22, T(`外径 D = ${fmt(DVal)} mm`, `Outer D = ${fmt(DVal)} mm`));
        $('diagram-note').textContent = sectionTypeKey === 'hollow'
          ? T('空心圆环截面图（按 d/D 比例绘制）· 极惯性矩 J 等于圣维南扭转常数。', 'Hollow circular section (drawn to d/D ratio) · Polar moment J equals Saint-Venant torsion constant.')
          : T('实心圆截面图 · 任意过圆心直径轴均为主形心轴（Ix = Iy）。', 'Solid circular section · Every diameter axis through O is a principal axis (Ix = Iy).');
      }
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fill();
      text('O', cx + 12, cy + 14, dark, 14);
    } else {
      const A = 122, B = 598, Y = 148, span = B - A;
      const loadVal = r ? r.loadValue : 1;
      const isCant = beamCaseKey === 'cant_end' || beamCaseKey === 'cant_udl';
      const isUdl = beamCaseKey === 'ss_udl' || beamCaseKey === 'cant_udl';

      rect(A, Y, span, 16);

      if (isCant) {
        segment(A, Y - 46, A, Y + 64, dark, 3.5);
        for (let yy = Y - 42; yy <= Y + 58; yy += 12) segment(A, yy, A - 16, yy + 10, muted, 1.5);
        text(T('固定端 A (x=0)', 'Fixed End A (x=0)'), A + 8, Y + 86, muted, 13.5);
        text(T('自由端 B (x=L)', 'Free End B (x=L)'), B - 8, Y + 86, muted, 13.5);
      } else {
        for (const x of [A, B]) {
          ctx.beginPath();
          ctx.moveTo(x, Y + 16);
          ctx.lineTo(x - 21, Y + 44);
          ctx.lineTo(x + 21, Y + 44);
          ctx.closePath();
          ctx.strokeStyle = dark;
          ctx.lineWidth = 2.2;
          ctx.stroke();
          if (x === B) {
            for (const k of [-10, 10]) {
              ctx.beginPath();
              ctx.arc(x + k, Y + 50, 4.5, 0, 2 * Math.PI);
              ctx.stroke();
            }
          }
          const yy = x === B ? Y + 57 : Y + 45;
          segment(x - 28, yy, x + 28, yy, muted, 1.8);
          for (let i = -22; i <= 22; i += 11) segment(x + i, yy, x + i - 6, yy + 6, muted, 1);
        }
        text(T('左铰支 A (x=0)', 'Pin A (x=0)'), A, Y + 78, muted, 13.5);
        text(T('右滚支 B (x=L)', 'Roller B (x=L)'), B, Y + 78, muted, 13.5);
      }

      if (loadVal !== 0) {
        if (isUdl) {
          const topY = loadVal > 0 ? 58 : 226;
          const tipY = loadVal > 0 ? Y : Y + 16;
          segment(A, topY, B, topY, force, 2.2);
          const count = 9;
          for (let i = 0; i <= count; i++) {
            const x = A + span * i / count;
            arrow(x, topY, x, tipY, force, 2.2);
          }
          text(`q = ${fmt(loadVal)} N/mm`, (A + B) / 2, loadVal > 0 ? 38 : 244, force, 15.5);
        } else {
          const frac = beamCaseKey === 'cant_end' ? 1 : (r && r.a != null ? r.a / r.L : 0.5);
          const px = A + span * frac;
          if (loadVal > 0) arrow(px, 48, px, Y, force, 3);
          else arrow(px, Y + 16, px, 232, force, 3);
          text(`P = ${fmt(loadVal)} N`, Math.min(px + 20, 628), loadVal > 0 ? 34 : 244, force, 15);
          if (beamCaseKey === 'ss_point' && r) {
            dim(A, px, Y + 98, `a = ${fmt(r.a)} mm`);
            dim(px, B, Y + 98, `b = ${fmt(r.b)} mm`);
          }
        }

        if (isCant) {
          if (loadVal > 0) arrow(A - 42, Y + 40, A - 42, Y - 10, accent, 2.6);
          else arrow(A - 42, Y - 10, A - 42, Y + 40, accent, 2.6);
          text('RA', A - 42, Y - 24, accent, 15);
          arcArrow(A - 28, Y + 8, 22, -Math.PI * 0.75, Math.PI * 0.55, loadVal > 0, accent);
          text('MA', A - 64, Y + 8, accent, 14);
        } else {
          if (loadVal > 0) {
            arrow(A - 46, Y + 40, A - 46, Y - 8, accent, 2.6);
            arrow(B + 46, Y + 40, B + 46, Y - 8, accent, 2.6);
          } else {
            arrow(A - 46, Y - 8, A - 46, Y + 40, accent, 2.6);
            arrow(B + 46, Y - 8, B + 46, Y + 40, accent, 2.6);
          }
          text('RA', A - 46, Y - 22, accent, 15);
          text('RB', B + 46, Y - 22, accent, 15);
        }

        ctx.beginPath();
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2;
        ctx.setLineDash([7, 5]);
        if (isCant) {
          const dir = loadVal > 0 ? 1 : -1;
          ctx.moveTo(A, Y + 8);
          ctx.quadraticCurveTo(A + span * 0.55, Y + 8 + dir * 12, B, Y + 8 + dir * 62);
        } else {
          const dir = loadVal > 0 ? 1 : -1;
          const peakX = beamCaseKey === 'ss_point' && r ? A + span * (r.deflectionMaxX / r.L) : (A + B) / 2;
          ctx.moveTo(A, Y + 8);
          ctx.quadraticCurveTo(peakX, Y + 8 + dir * 74, B, Y + 8);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        text(isUdl ? 'q = 0' : 'P = 0', (A + B) / 2, 76, force, 18);
      }

      if (beamCaseKey !== 'ss_point') dim(A, B, 276, T(`跨长 L = ${fmt(r ? r.L : num(getActiveValues().L || 2000))} mm`, `Span L = ${fmt(r ? r.L : num(getActiveValues().L || 2000))} mm`));
      $('diagram-note').textContent = T(
        '虚线为挠曲趋势示意，不按计算值比例绘制；完整 Q(x)、M(x) 内力图见下方。',
        'Dashed curve illustrates deflection shape (not to scale); full Shear Force & Bending Moment Diagrams appear below.'
      );
    }
    canvas.setAttribute('aria-label', getActiveConfig().title + ': ' + $('diagram-note').textContent);
  }

  function drawBeamInternal(r) {
    const canvas = $('beam-diagrams');
    const note = $('beam-diagram-note');
    const ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
    if (!ctx) return;
    const W = 720, H = 440;
    ctx.clearRect(0, 0, W, H);
    const { dark, accent, force, muted, segment, text } = makeHelpers(ctx);

    const x0 = 66, x1 = 674, span = x1 - x0;
    const yQ0 = 124, ampQ = 50;
    const yM0 = 336, ampM = 54;

    text(T('剪力图 Q(x)（单位：N）', 'Shear Force Diagram Q(x) (N)'), x0, 24, dark, 14.5, 'left');
    text(T('符号约定：顺时针剪力为正（左↑右↓）', 'Sign: Clockwise shear positive (left ↑ right ↓)'), x1, 24, muted, 11.5, 'right');
    text(T('弯矩图 M(x)（单位：N·m）', 'Bending Moment Diagram M(x) (N·m)'), x0, 232, dark, 14.5, 'left');
    text(T('符号约定：下缘受拉为正（向上绘）', 'Sign: Bottom tension positive (plotted upward)'), x1, 232, muted, 11.5, 'right');

    segment(x0, yQ0, x1, yQ0, muted, 1.5);
    segment(x0, yM0, x1, yM0, muted, 1.5);
    text('0', x0 - 12, yQ0, muted, 13, 'right');
    text('0', x0 - 12, yM0, muted, 13, 'right');

    if (!r) {
      text(T('等待有效输入参数后绘制 Q(x) 与 M(x) 内力图', 'Enter valid inputs to render Q(x) & M(x) diagrams'), (x0 + x1) / 2, 170, muted, 14);
      if (note) note.textContent = T('参数无效或待计算，暂不绘制内力图。', 'Diagrams paused until valid inputs are calculated.');
      return;
    }

    const L = r.L;
    const mapX = x => x0 + (x / L) * span;

    const guides = new Set([0, L]);
    if (r.a != null && r.a > 0 && r.a < L) guides.add(r.a);
    (r.shearZeros || []).forEach(z => guides.add(z));
    guides.forEach(gx => {
      const px = mapX(gx);
      segment(px, 44, px, 404, '#cbdcd8', 1.2, [5, 5]);
    });

    const maxQ = Math.max(r.shearMax || 0, ...r.shearSegments.flat().map(pt => Math.abs(pt.y)));
    const mapQY = q => (maxQ === 0 ? yQ0 : yQ0 - (q / maxQ) * ampQ);

    if (maxQ === 0) {
      segment(x0, yQ0, x1, yQ0, accent, 2.5);
      text(T('Q(x) ≡ 0 N（零载荷）', 'Q(x) = 0 N (Zero Load)'), (x0 + x1) / 2, yQ0 - 20, muted, 13);
    } else {
      for (const seg of r.shearSegments) {
        if (seg.length < 2) continue;
        for (let i = 0; i < seg.length - 1; i++) {
          const p1 = seg[i], p2 = seg[i + 1];
          const avg = (p1.y + p2.y) / 2;
          ctx.fillStyle = avg >= 0 ? 'rgba(8,123,112,0.16)' : 'rgba(179,74,51,0.16)';
          ctx.beginPath();
          ctx.moveTo(mapX(p1.x), yQ0);
          ctx.lineTo(mapX(p1.x), mapQY(p1.y));
          ctx.lineTo(mapX(p2.x), mapQY(p2.y));
          ctx.lineTo(mapX(p2.x), yQ0);
          ctx.closePath();
          ctx.fill();
        }
        ctx.beginPath();
        ctx.strokeStyle = dark;
        ctx.lineWidth = 2.6;
        seg.forEach((pt, idx) => {
          const px = mapX(pt.x), py = mapQY(pt.y);
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();
      }

      for (const jp of r.shearJumps) {
        const px = mapX(jp.x);
        const yFrom = mapQY(jp.from);
        const yTo = mapQY(jp.to);
        const isInterior = jp.x > 0 && jp.x < L;
        segment(px, yFrom, px, yTo, isInterior ? force : dark, isInterior ? 2.6 : 2, isInterior ? [4, 3] : []);
        if (isInterior) {
          for (const yy of [yFrom, yTo]) {
            ctx.fillStyle = '#fff';
            ctx.strokeStyle = force;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(px, yy, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
          const lblX = px + (px > 510 ? -10 : 10);
          const align = px > 510 ? 'right' : 'left';
          const lblY = (px > 510 ? jp.from : jp.to) < 0 ? yQ0 - 18 : yQ0 + 18;
          text(T(`跳变 ΔQ=${fmt(jp.delta)} N`, `Jump ΔQ=${fmt(jp.delta)} N`), lblX, lblY, force, 12, align);
        }
      }

      r.shearSegments.forEach(seg => {
        const first = seg[0], last = seg[seg.length - 1];
        if (first.y !== 0) {
          const px = mapX(first.x) + 8;
          const py = mapQY(first.y) + (first.y > 0 ? -13 : 14);
          text(`${first.y > 0 ? '+' : ''}${fmt(first.y)} N`, Math.min(px, x1 - 58), py, dark, 12, 'left');
        }
        if (last.x === L && last.y !== 0 && last.y !== first.y) {
          const py = mapQY(last.y) + (last.y > 0 ? -13 : 14);
          text(`${last.y > 0 ? '+' : ''}${fmt(last.y)} N`, x1 - 6, py, dark, 12, 'right');
        }
      });
      (r.shearZeros || []).forEach(zx => {
        const px = mapX(zx);
        ctx.fillStyle = '#fff';
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(px, yQ0, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        text(T(`零点 x=${fmt(zx)} mm`, `Zero x=${fmt(zx)} mm`), px, yQ0 - 16, accent, 12, zx >= L ? 'right' : 'center');
      });
    }

    const maxMNm = Math.max(Math.abs(r.momentExtremeNm || 0), ...r.momentPoints.map(pt => Math.abs(pt.yNm)));
    const mapMY = mNm => (maxMNm === 0 ? yM0 : yM0 - (mNm / maxMNm) * ampM);

    if (maxMNm === 0) {
      segment(x0, yM0, x1, yM0, accent, 2.5);
      text(T('M(x) ≡ 0 N·m（零载荷）', 'M(x) = 0 N·m (Zero Load)'), (x0 + x1) / 2, yM0 - 20, muted, 13);
    } else {
      const mSign = r.momentExtremeNm >= 0 ? 1 : -1;
      ctx.fillStyle = mSign >= 0 ? 'rgba(8,123,112,0.17)' : 'rgba(179,74,51,0.17)';
      ctx.beginPath();
      ctx.moveTo(mapX(r.momentPoints[0].x), yM0);
      r.momentPoints.forEach(pt => ctx.lineTo(mapX(pt.x), mapMY(pt.yNm)));
      ctx.lineTo(mapX(r.momentPoints[r.momentPoints.length - 1].x), yM0);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.strokeStyle = dark;
      ctx.lineWidth = 2.7;
      r.momentPoints.forEach((pt, idx) => {
        const px = mapX(pt.x), py = mapMY(pt.yNm);
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();

      for (const mj of r.momentJumps || []) {
        const px = mapX(mj.x);
        segment(px, mapMY(mj.from / 1000), px, mapMY(mj.to / 1000), force, 2.5);
      }

      for (const ex of r.momentExtremes || []) {
        const px = mapX(ex.x);
        const py = mapMY(ex.yNm);
        ctx.fillStyle = force;
        ctx.beginPath();
        ctx.arc(px, py, 4.8, 0, Math.PI * 2);
        ctx.fill();
        const align = ex.x === 0 ? 'left' : ex.x === L ? 'right' : 'center';
        const tx = ex.x === 0 ? px + 8 : ex.x === L ? px - 8 : px;
        const ty = ex.yNm >= 0 ? py - 15 : py + 16;
        text(`${ex.label} = ${fmt(ex.yNm)} N·m (x=${fmt(ex.x)} mm)`, tx, ty, force, 12.5, align);
      }

      for (const zx of r.momentZeros || []) {
        const px = mapX(zx);
        ctx.fillStyle = '#fff';
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px, yM0, 3.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    text('x = 0', x0, 420, muted, 12, 'left');
    if (r.a != null && r.a > 0 && r.a < L) {
      text(`x = a = ${fmt(r.a)} mm`, mapX(r.a), 420, force, 12, 'center');
    } else if (beamCaseKey === 'ss_udl') {
      text(`x = L/2 = ${fmt(L / 2)} mm`, mapX(L / 2), 420, accent, 12, 'center');
    }
    text(`x = L = ${fmt(L)} mm`, x1, 420, muted, 12, 'right');

    const noteText = T(
      `Q(x) 与 M(x) 共用水平坐标 x ∈ [0, ${fmt(L)} mm]；|Q|max = ${fmt(r.shearMax)} N，极值弯矩 ${fmt(r.momentExtremeNm)} N·m（${r.momentExtremePosLabel}）。`,
      `Q(x) & M(x) aligned on x ∈ [0, ${fmt(L)} mm]; |Q|max = ${fmt(r.shearMax)} N, extreme moment ${fmt(r.momentExtremeNm)} N·m (${r.momentExtremePosLabel}).`
    );
    if (note) note.textContent = noteText;
    canvas.setAttribute('aria-label', T('剪力图与弯矩图：', 'Shear Force & Bending Moment Diagrams: ') + noteText);
  }

  function copyCalculation() {
    const s = STATIC_TEXT[lang];
    const status = $('copy-status');
    if (!lastCopyText) return;
    const done = msg => { if (status) status.textContent = msg; };
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      Promise.resolve(navigator.clipboard.writeText(lastCopyText))
        .then(() => done(s.copySuccess))
        .catch(() => fallbackCopy(done));
    } else {
      fallbackCopy(done);
    }
  }

  function fallbackCopy(done) {
    const s = STATIC_TEXT[lang];
    try {
      const ta = document.createElement('textarea');
      ta.value = lastCopyText;
      ta.setAttribute('readonly', '');
      if (ta.style) { ta.style.position = 'fixed'; ta.style.opacity = '0'; }
      document.body.append(ta);
      if (typeof ta.select === 'function') ta.select();
      const ok = typeof document.execCommand === 'function' && document.execCommand('copy');
      if (typeof ta.remove === 'function') ta.remove();
      done(ok ? s.copySuccess : s.copyFallbackFail);
    } catch {
      done(s.copyFallbackFail);
    }
  }

  function setLanguage(nextLang) {
    if (nextLang !== 'zh' && nextLang !== 'en') return;
    lang = nextLang;
    try {
      if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE_KEY, lang);
    } catch { /* ignore storage errors gracefully */ }
    showForm();
  }

  document.querySelectorAll('[data-module]').forEach(b => b.addEventListener('click', () => {
    current = b.dataset.module;
    lastTransfer = null;
    showForm();
  }));
  try {
    document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => {
      setLanguage(b.dataset.lang);
    }));
  } catch { /* minimal mock DOM compatibility */ }

  $('calculator').addEventListener('submit', e => {
    e.preventDefault();
    calculate();
  });
  $('example').addEventListener('click', () => {
    const c = getActiveConfig();
    const fresh = makeState(c.fields);
    if (current === 'beam') state.beam[beamCaseKey] = fresh;
    else if (current === 'section') state.section[sectionTypeKey] = fresh;
    else state[current] = fresh;
    lastTransfer = null;
    showForm();
  });
  $('clear').addEventListener('click', () => {
    const c = getActiveConfig();
    const empty = Object.fromEntries(c.fields.map(f => [f.key, '']));
    if (current === 'beam') state.beam[beamCaseKey] = empty;
    else if (current === 'section') state.section[sectionTypeKey] = empty;
    else state[current] = empty;
    lastTransfer = null;
    showForm();
    invalidate(STATIC_TEXT[lang].statusCleared);
    const firstInput = document.querySelector('#fields input');
    if (firstInput) firstInput.focus();
  });
  const copyBtn = $('copy-steps');
  if (copyBtn) copyBtn.addEventListener('click', copyCalculation);

  if (typeof window !== 'undefined') {
    window.__getCalculationText = () => lastCopyText;
    window.__getLang = () => lang;
  }

  showForm();
})();
