# 材料力学与机械工程学习计算工具箱 | Mechanics of Materials Learning Toolbox

[中文说明](#中文说明) | [English Documentation](#english-documentation)

> **版本**：`v0.2`（学习版） · **零第三方依赖** · **单文件离线运行** · **中英文双语界面**

---

## 中文说明

### 项目定位与简介

一款**零第三方依赖、单文件离线运行、支持完整中英文切换**的材料力学学习辅助计算工具（`v0.2` 学习版）。面向工科本科生与课程复习，将经典教材公式、统一单位换算、逐步代入推导、Canvas 截面/受力/内力图、纯文本计算书复制与适用假设整合于同一离线页面，用于**学习理解与手算核对**（**不替代实际工程结构设计与安全校核软件**）。

### 核心功能模块（v0.2）

1. **轴向拉压 (`Mechanics.axial`)**
   - 输入：轴力 $F$（N）、面积 $A$（$\text{mm}^2$）、原长 $L$（mm）、弹性模量 $E$（GPa）。
   - 输出：正应力 $\sigma = F/A$（MPa）、线应变 $\varepsilon = \sigma/E$ 与微应变 $\mu\varepsilon$、轴向变形 $\Delta L = FL/(EA)$（mm）。
   - 符号约定：拉伸为正，压缩为负。
2. **圆轴扭转 (`Mechanics.torsion`)**
   - 输入：内扭矩 $T$（$\text{N}\cdot\text{m}$）、外径 $D$（mm）、内径 $d$（mm，$d=0$ 为实心轴）、轴长 $L$（mm）、剪切模量 $G$（GPa）。
   - 输出：极惯性矩 $J = \frac{\pi}{32}(D-d)(D+d)(D^2+d^2)$、抗扭截面系数 $W_p = J/(D/2)$、外缘有符号切应力 $\tau$、最大切应力幅值 $\tau_{\max}$、扭转角 $\varphi$（rad 与 °）。
3. **梁内力图与挠度 (`Mechanics.beamCase` + 兼容 `Mechanics.beam`)**
   - 支持 **5 种经典静定梁工况**：
     - 简支梁 · 跨中单个集中载荷（`ss_center`）
     - 简支梁 · 任意位置单个集中载荷（`ss_point`，同时输出载荷处挠度 $v(a)$、跨中挠度 $v(L/2)$ 与精确最大挠度 $v_{\max}$ 及位置 $x_v$，绝不把跨中挠度误称为最大值）
     - 简支梁 · 满跨均布载荷（`ss_udl`）
     - 悬臂梁 · 自由端集中载荷（`cant_end`）
     - 悬臂梁 · 满跨均布载荷（`cant_udl`）
   - **剪力图 $Q(x)$ 与弯矩图 $M(x)$**：同一坐标轴 $x \in [0, L]$ 上下对齐绘制，明确标注零点、集中力处竖直跳变（**绝不用斜线插值伪装跳变**）、极值、单位、支座、载荷位置与统一符号约定。
   - 挠度严格遵循等截面 Euler–Bernoulli 小变形线弹性梁理论，向下为正、向上为负。
4. **截面几何性质 (`Mechanics.section`)**
   - 支持 **矩形**（$b, h$）、**实心圆**（$D$）、**空心圆**（$D, d$）。
   - 输出面积 $A$、形心轴惯性矩 $I_x, I_y$、抗弯截面系数 $W_x, W_y$，以及圆截面的极惯性矩 $J$ 与抗扭截面系数 $W_p$。
   - **关键概念保护**：矩形为非圆截面，扭转时存在截面翘曲，几何极惯性矩 $I_x + I_y$ **不是**圣维南扭转常数，故矩形不输出圆轴扭转项且禁止传递至圆轴扭转模块。
   - 绘制带中文/英文尺寸与形心轴的截面图，并支持一键将适用参数（$A$、$D/d$、$I_x/W_x$ 或 $I_y/W_y$）传递至轴向、扭转或梁模块。
5. **教学交互与双语体验**
   - 每个模块及子工况均预置原创典型算例，一键载入；完整展示已知量、符号定义、单位换算、公式来源、代入步骤、适用条件。
   - 支持**一键复制纯文本计算过程**；顶部提供明显 **中文 / English** 切换入口（中文浏览器默认中文、其他环境默认英文，自动记忆选择且 `localStorage` 不可用时正常降级，切换语言不重置输入或结果）。

### 统一单位与符号约定

- **内部统一单位**：`N`、`mm`、`MPa`（$\text{N}/\text{mm}^2$）；输入 $E, G$（GPa）自动乘 1000 换算为 MPa，$T$（$\text{N}\cdot\text{m}$）自动乘 1000 换算为 $\text{N}\cdot\text{mm}$；均布载荷 $1\text{ N/mm} = 1\text{ kN/m}$。
- **梁统一符号约定**：坐标 $x \in [0, L]$ 从左端 $A$ 指向右端 $B$；载荷 $P, q$ 与挠度 $v$ **向下为正**；支反力 $R_A, R_B$ **向上为正**；悬臂固定端反力偶 $M_A$ **逆时针为正**；剪力 $Q(x)$ **顺时针（左↑右↓）为正**；弯矩 $M(x)$ **下缘受拉为正（向上绘）**。

### 公式来源与公开参考

本项目公式均基于材料力学基础静力平衡、平面二次矩积分定义与 Euler–Bernoulli 梁微分方程 $EI v''(x) = -M(x)$ 独立推导并核验，未复制任何版权教材正文或插图。公开参考资料：
- Euler–Bernoulli beam theory（简支梁与悬臂梁内力/挠度方程）：https://en.wikipedia.org/wiki/Euler%E2%80%93Bernoulli_beam_theory
- List of second moments of area（矩形、实心圆与空心圆截面二次矩）：https://en.wikipedia.org/wiki/List_of_second_moments_of_area
- Torsion constant（圆截面极惯性矩与非圆截面圣维南扭转常数区别）：https://en.wikipedia.org/wiki/Torsion_constant
- Engineering LibreTexts（剪力与弯矩符号、梁弯曲和圆轴扭转）：[Beam Bending, Buckling, and Torsion](https://eng.libretexts.org/Courses/California_State_Polytechnic_University_Humboldt/Mechanical_Behavior_of_Material/Chapter_8%3A_Beam_Bending%2C_Buckling%2C_and_Torsion)

### 目录结构

```text
.
├── index.html                           # 单文件构建版（双击即可完全离线使用）
├── build.js                             # 零依赖打包脚本
├── src/
│   ├── core.js                          # 纯计算内核、输入校验与双语计算书格式化
│   ├── ui.js                            # 双语字典、表单交互、参数传递与 Canvas 绘图
│   └── template.html                    # 页面结构与桌面/375px 窄屏响应式 CSS
├── tests/
│   ├── core.test.js                     # 33 项内核算例、边界、对称/退化、溢出回归与跳变测试
│   ├── ui.test.js                       # 4 项 UI 模拟 DOM 测试（含原 14 场景 + v0.2 双语与零残留检验）
│   └── browser.html                     # 真实浏览器自动化交互验收页
├── .github/workflows/ci-and-pages.yml   # GitHub Actions 自动化测试与 Pages 部署
├── TEST_RESULTS.md                      # 实测验收记录与手算对照表
├── test-output.txt                      # 原始 Node.js 测试输出日志
├── CHANGELOG.md                         # 版本变更日志
└── LICENSE                              # MIT 开源许可证
```

### 快速上手、构建与测试

- **离线直接使用**：双击打开根目录 [`index.html`](index.html)，无需联网或安装任何依赖。
- **构建与自动化测试**（Node.js 20+，零 `npm install`）：
  ```bash
  node build.js
  node --test tests/core.test.js tests/ui.test.js
  ```
- **真实浏览器交互测试**：在仓库根目录启动仅绑定 `127.0.0.1` 的本地静态服务器（如已安装 Python，可运行 `python -m http.server 8000 --bind 127.0.0.1`），再在浏览器打开 `http://127.0.0.1:8000/tests/browser.html` 或 `http://127.0.0.1:8000/index.html`。
- **复现与贡献指引**：修改 `src/` 后请运行 `node build.js` 同步更新 `index.html`，并确保 `node --test tests/core.test.js tests/ui.test.js`（当前共 37 项）全部通过；提交 PR 前请保持零第三方依赖与 `Mechanics.beam` 向后兼容。

### 适用范围、数值边界与免责声明

- 本工具仅覆盖理想化、等截面、均质各向同性、小变形线弹性教学模型，**不含**压杆稳定/屈曲、组合变形、变截面梁、剪切变形（Timoshenko 梁）、塑性分析或任何工程设计规范安全系数校核。
- **浮点与数值边界**：内部使用 IEEE 754 双精度浮点运算，极端量级导致溢出或非零结果下溢时主动报错拒绝；界面约展示 6 位有效数字，内部计算不按显示值舍入。
- **不替代实际工程结构设计与安全审查**。

### 开源协议

本项目基于 [MIT License](LICENSE) 开源（Copyright © 2026 zj）。

---

## English Documentation

### Overview & Educational Scope

**Mechanics of Materials Learning Toolbox (`v0.2`)** is a **zero-dependency, single-file offline, bilingual (Chinese / English)** web application built for undergraduate mechanical and civil engineering students. It brings together textbook formulas, consistent unit conversions (`N`, `mm`, `MPa`), step-by-step substitution, Canvas cross-section and Shear/Bending Moment diagrams, plain-text calculation export, and explicit engineering assumptions in one standalone [`index.html`](index.html) file.

> **Educational Disclaimer**: This tool implements idealized linear-elastic Mechanics of Materials models for study and hand-calculation verification only. It does **not** perform design-code safety checks, buckling analysis, combined-loading checks, or structural engineering sign-off.

### Implemented Modules (`v0.2`)

1. **Axial Loading (`Mechanics.axial`)**: Normal stress $\sigma = F/A$, strain $\varepsilon = \sigma/E$ (and microstrain $\mu\varepsilon$), and axial elongation $\Delta L = FL/(EA)$ (tension positive, compression negative).
2. **Torsion (`Mechanics.torsion`)**: Solid ($d=0$) and concentric hollow ($0 < d < D$) circular shafts — polar moment of area $J = \frac{\pi}{32}(D-d)(D+d)(D^2+d^2)$ (factored for thin-walled numerical stability), polar section modulus $W_p = J/(D/2)$, signed and maximum surface shear stress $\tau, \tau_{\max}$, and angle of twist $\varphi$ (rad & deg).
3. **Beams & Shear/Moment Diagrams (`Mechanics.beamCase` + v0.1-compatible `Mechanics.beam`)**:
   - **Simply Supported Beam**: Midspan point load (`ss_center`), arbitrary point load (`ss_point`, reporting $v(a)$, midspan $v(L/2)$, and exact maximum deflection $v_{\max}$ at $x_v$ separately), and full-span uniformly distributed load (`ss_udl`).
   - **Cantilever Beam** (fixed at left end $A$, free at right end $B$): Free-end point load (`cant_end`) and full-span uniformly distributed load (`cant_udl`).
   - **Aligned Diagrams**: Renders **Shear Force Diagram $Q(x)$** (N) and **Bending Moment Diagram $M(x)$** ($\text{N}\cdot\text{m}$) aligned on a shared horizontal axis $x \in [0, L]$, with exact vertical shear jumps at point loads (never disguised as diagonal slopes), zero crossings, extrema, support/load indicators, and explicit sign conventions.
4. **Section Properties (`Mechanics.section`)**:
   - **Rectangle** ($b, h$), **Solid Circle** ($D$), and **Hollow Circle** ($D, d$).
   - Outputs area $A$, centroidal **Second Moment of Area** $I_x, I_y$, section moduli $W_x, W_y$, and for circular sections polar moment of area $J$ and polar section modulus $W_p$.
   - Explicitly prevents confusing the rectangular polar moment of area $I_x + I_y$ with the Saint-Venant torsion constant (rectangular sections warp under torsion; transfer to Torsion is disabled for rectangles).
   - Draws a labeled cross-section Canvas diagram and offers one-click property transfer (`A`, `D/d`, `Ix/Wx`, `Iy/Wy`) into Axial Loading, Torsion, or Beams.
5. **Bilingual UI & Plain-Text Export**:
   - Prominent **中文 / English** switcher in the top bar (defaults to Chinese on `zh*` browser locales and English elsewhere; persists choice via `localStorage` with graceful fallback when storage is unavailable; switching languages preserves all inputs and calculated results).
   - One-click **Copy Calculation** exports a complete plain-text calculation sheet in the active language.

### Quick Start (Offline & Local Testing)

1. **Use Offline**: Download the repository and double-click [`index.html`](index.html) in any modern browser (Chrome, Edge, Firefox, Safari). Click **English** in the top bar if your browser locale is Chinese.
2. **Build & Run Automated Tests** (Node.js 20+, zero `npm install`):
   ```bash
   node build.js
   node --test tests/core.test.js tests/ui.test.js
   ```
3. **Browser Verification**: Serve the repository root on `127.0.0.1` (e.g., if Python is installed: `python -m http.server 8000 --bind 127.0.0.1`) and open `http://127.0.0.1:8000/index.html` or `http://127.0.0.1:8000/tests/browser.html`.
4. **Contributing & Reproducing**: After editing `src/`, run `node build.js` so checked-in `index.html` stays in sync, then verify all 37 automated tests pass (`node --test tests/core.test.js tests/ui.test.js`). Keep zero runtime dependencies and `Mechanics.beam` backward compatibility.

### Worked English Example (Arbitrary Point Load on Simply Supported Beam)

Switch to **Beams & Diagrams → SS · Arbitrary Point** (preloaded default example):
- **Given**: $P = 12000\text{ N}$ (downward), $L = 3000\text{ mm}$, $a = 1000\text{ mm}$ ($b = L - a = 2000\text{ mm}$), $E = 200\text{ GPa} = 200000\text{ MPa}$, $I = 8\times 10^6\text{ mm}^4$, $W = 160000\text{ mm}^3$.
- **Reactions**: $R_A = Pb/L = 8000\text{ N}$, $R_B = Pa/L = 4000\text{ N}$ ($R_A + R_B = 12000\text{ N}$).
- **Shear Force $Q(x)$**: $+8000\text{ N}$ for $0 < x < 1000\text{ mm}$, vertical jump $\Delta Q = -12000\text{ N}$ at $x = 1000\text{ mm}$, $-4000\text{ N}$ for $1000 < x < 3000\text{ mm}$; $|Q|_{\max} = 8000\text{ N}$.
- **Bending Moment $M(x)$**: Peaks under load at $x = 1000\text{ mm}$ with $M(a) = Pab/L = 8{,}000{,}000\text{ N}\cdot\text{mm} = 8000\text{ N}\cdot\text{m}$ (bottom tension); outer-fiber stress $|\sigma| = |M(a)|/W = 50\text{ MPa}$.
- **Euler–Bernoulli Deflections** (downward positive):
  - Under load: $v(a) = Pa^2b^2/(3EIL) \approx 3.33333\text{ mm}$
  - At midspan: $v(L/2) = 3.59375\text{ mm}$ (not the maximum when $a \ne L/2$)
  - Exact maximum deflection in longer segment ($b > a$): at $x_v = L - \sqrt{(L^2 - a^2)/3} \approx 1367.01\text{ mm}$, $v_{\max} \approx 3.62887\text{ mm}$.

### Formula References & Assumptions

- Euler–Bernoulli beam equations: https://en.wikipedia.org/wiki/Euler%E2%80%93Bernoulli_beam_theory
- Cross-section second moments of area: https://en.wikipedia.org/wiki/List_of_second_moments_of_area
- Saint-Venant torsion constant vs. polar moment of area: https://en.wikipedia.org/wiki/Torsion_constant
- Engineering LibreTexts (shear and moment signs, beam deflection, and circular shaft torsion): [Beam Bending, Buckling, and Torsion](https://eng.libretexts.org/Courses/California_State_Polytechnic_University_Humboldt/Mechanical_Behavior_of_Material/Chapter_8%3A_Beam_Bending%2C_Buckling%2C_and_Torsion)
- **Assumptions & Floating-Point Limits**: Uniform cross-section, homogeneous isotropic linear-elastic material, small deflections/strains, Euler–Bernoulli beam theory (shear deformation neglected), idealized supports. Uses IEEE 754 double-precision arithmetic with explicit overflow/underflow rejection; displayed values (~6 significant digits) do not round internal calculations.

### License

Licensed under the [MIT License](LICENSE) (Copyright © 2026 zj).
