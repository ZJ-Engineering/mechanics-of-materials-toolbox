# 材料力学与机械工程学习计算工具箱 | Mechanics of Materials Learning Toolbox

[中文](#中文说明) | [English](#english-documentation)

---

## 中文说明

### 项目简介

一款**零第三方依赖、可完全离线运行**的中文材料力学学习辅助计算工具。目标是将经典本科教材公式、统一单位换算、手算代入步骤、Canvas 受力示意与适用假设整合在同一界面中，帮助工科学生核对计算与理解模型边界（不替代实际工程结构校核软件）。

### 核心功能模块

1. **轴向拉压 (`Mechanics.axial`)**
   - 输入：轴力 $F$（N）、截面面积 $A$（$\text{mm}^2$）、原长 $L$（mm）、弹性模量 $E$（GPa）。
   - 输出：正应力 $\sigma = F/A$（MPa）、线应变 $\varepsilon = \sigma/E$（含微应变 $\mu\varepsilon$）、轴向变形 $\Delta L = FL/(EA)$（mm）。
   - 约定：拉伸为正、压缩为负；适用于等截面直杆、线弹性、小变形。
2. **圆轴扭转 (`Mechanics.torsion`)**
   - 输入：内扭矩 $T$（$\text{N}\cdot\text{m}$）、外径 $D$（mm）、内径 $d$（mm，$d=0$ 为实心轴）、轴长 $L$（mm）、剪切模量 $G$（GPa）。
   - 输出：极惯性矩 $J = \frac{\pi}{32}(D-d)(D+d)(D^2+d^2)$（避免薄壁相消误差）、抗扭截面系数 $W_p = J/(D/2)$、外缘有符号切应力 $\tau$ 与最大切应力幅值 $\tau_{\max}$、扭转角 $\varphi$（rad 与度）。
3. **简支梁中心集中载荷 (`Mechanics.beam`)**
   - 输入：跨中集中载荷 $P$（N）、跨长 $L$（mm）、弹性模量 $E$（GPa）、惯性矩 $I$（$\text{mm}^4$）、选填抗弯截面系数 $W$（$\text{mm}^3$）。
   - 输出：支反力 $R_A = R_B = P/2$、最大剪力幅值 $|Q|_{\max}$、跨中弯矩 $M_{\text{mid}} = PL/4$（$\text{N}\cdot\text{mm}$ 及 $\text{N}\cdot\text{m}$）、跨中挠度 $v_{\text{mid}} = PL^3/(48EI)$、指定外缘弯曲正应力幅值 $|\sigma| = |M_{\text{mid}}|/W$。

### 内部单位约定

内部统一使用 **N、mm、MPa（$\text{N}/\text{mm}^2$）**：
- $E, G$（GPa）$\times 1000 \rightarrow$ MPa
- $T$（$\text{N}\cdot\text{m}$）$\times 1000 \rightarrow \text{N}\cdot\text{mm}$
- $M$（$\text{N}\cdot\text{mm}$）$\div 1000 \rightarrow \text{N}\cdot\text{m}$
- $\varphi$（rad）$\times 180/\pi \rightarrow$ 角度（°）

### 目录结构

```text
.
├── index.html                           # 单文件构建版（双击即可离线使用）
├── build.js                             # 零依赖打包脚本
├── src/
│   ├── core.js                          # 纯计算内核与输入校验（支持浏览器/CommonJS）
│   ├── ui.js                            # 表单交互、步骤渲染与 Canvas 受力示意
│   └── template.html                    # 页面结构与响应式 CSS
├── tests/
│   ├── core.test.js                     # 22 项核心算例、边界、量纲与比例测试
│   ├── ui.test.js                       # 14 项模拟 DOM 交互验收场景
│   └── browser.html                     # 真实浏览器交互验收页
├── .github/workflows/ci-and-pages.yml   # GitHub Actions 测试与 Pages 部署
├── TEST_RESULTS.md                      # 真实测试记录与手算对照表
├── test-output.txt                      # 原始 Node.js 测试输出日志
├── CHANGELOG.md                         # 版本变更日志
└── LICENSE                              # MIT 开源许可证
```

### 安装、构建与测试

- **直接使用**：下载仓库后双击 `index.html`，在 Chrome / Edge 等现代浏览器中离线打开即可。
- **二次开发与测试**（推荐 Node.js 22+，无需 `npm install`）：
  ```bash
  node build.js
  node --test tests/core.test.js tests/ui.test.js
  ```
- **真实浏览器交互测试**：在仓库根目录启动仅绑定 `127.0.0.1` 的本地静态服务器，访问 `/tests/browser.html` 执行 14 项页面交互断言。

### 已知限制与未来计划

- **已知限制**：
  - 当前仅覆盖上述 3 种基础理想化模型，不含压杆稳定、组合变形、弯矩/剪力图绘制或工程安全系数校核。
  - 梁的 $I$ 与 $W$ 需由用户输入，暂不从截面尺寸自动推导。
  - 真实浏览器视觉/移动端像素级检查仍需在桌面和手机浏览器中人工复核。
- **未来计划**：
  - 增加常用截面几何性质计算器（矩形、圆形、空心圆、工字钢自动算 $A, I, W, J, W_p$）。
  - 扩展悬臂梁、均布载荷及弯矩/剪力图实时绘制。
  - 增加中英文界面切换与导出计算书（Markdown/PDF）。

### 开源协议

本项目基于 [MIT License](LICENSE) 开源（Copyright © 2026 zj）。

---

## English Documentation

### Overview

**Mechanics of Materials Learning Toolbox** is a zero-dependency, offline-first Chinese web application designed for undergraduate mechanical and civil engineering coursework. It combines textbook formulas, strict unit conversions (`N`, `mm`, `MPa`), step-by-step substitution, Canvas diagrams, and explicit engineering assumptions in a single standalone `index.html` file.

### Implemented Modules

1. **Axial Tension / Compression (`Mechanics.axial`)**: Normal stress $\sigma$, strain $\varepsilon$ (and $\mu\varepsilon$), axial elongation $\Delta L$.
2. **Circular Shaft Torsion (`Mechanics.torsion`)**: Polar moment of inertia $J$ (factored form for thin-walled numerical stability), torsional section modulus $W_p$, surface shear stress $\tau$ & $\tau_{\max}$, twist angle $\varphi$ (rad & deg) for both solid ($d=0$) and hollow ($0 < d < D$) shafts.
3. **Simply Supported Beam — Central Point Load (`Mechanics.beam`)**: Reactions $R_A, R_B$, max shear $|Q|_{\max}$, midspan bending moment $M_{\text{mid}}$, midspan deflection $v_{\text{mid}}$, and optional bending stress $|\sigma|$ when section modulus $W$ is supplied.

### Quick Start & Testing

- **Offline use**: Open `index.html` directly in any modern browser.
- **Build & run tests** (Node.js 22+, zero `npm install` required):
  ```bash
  node build.js
  node --test tests/core.test.js tests/ui.test.js
  ```
- Verified test results (23/23 Node tests passing on Node.js v24.24.0) are recorded in [`TEST_RESULTS.md`](TEST_RESULTS.md).

### Known Limitations & Roadmap

- **Limitations**: Covers only the three idealized linear-elastic models above; does not perform buckling, combined-loading, or engineering code safety checks. Real-browser visual layout checks remain to be manually verified across desktop/mobile viewports.
- **Roadmap**: Built-in cross-section property calculator, cantilever & distributed-load beam modules with SFD/BMD plots, and bilingual UI toggle.

### License

Licensed under the [MIT License](LICENSE) (Copyright © 2026 zj).
