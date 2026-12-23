# Changelog / 更新日志

All notable changes to this project will be documented in this file.

## [0.2.0] - 2026-12-23

### Added / 新增
- **Section Properties module (`Mechanics.section`)**:
  - Supports Rectangle (`b`, `h`), Solid Circle (`D`), and Hollow Circle (`D`, `d` using factored $D^4 - d^4$ form for thin-walled numerical stability).
  - Outputs area $A$, centroidal second moments of area $I_x, I_y$, section moduli $W_x, W_y$, and for circular sections polar moment of area $J$ and $W_p$.
  - Explicitly blocks misusing non-circular polar moment of area $I_x + I_y$ as a Saint-Venant torsion constant (omits $J/W_p$ and disables transfer to Torsion for rectangles).
  - Proportional cross-section Canvas diagram with axis/dimension labels and one-click property transfer to Axial Loading, Torsion, and Beams (`Ix/Wx` or `Iy/Wy`).
- **Expanded Beams & Internal Force Diagrams (`Mechanics.beamCase`)**:
  - Added 5 classical determinate beam cases: Simply Supported (midspan point load, arbitrary point load, full-span uniform load) and Cantilever (free-end point load, full-span uniform load), while retaining the v0.1 `Mechanics.beam` input and result interface.
  - For arbitrary point loads, reports under-load deflection $v(a)$, midspan deflection $v(L/2)$, and exact maximum deflection $v_{\max}$ at $x_v$ separately without mislabeling midspan deflection as maximum.
  - Added aligned Canvas **Shear Force Diagram $Q(x)$** and **Bending Moment Diagram $M(x)$** on a shared $x \in [0, L]$ axis with vertical shear jumps at point loads (never interpolated diagonally), zero crossings, extrema, units, and explicit sign conventions.
- **Full Chinese / English Bilingual Interface & Plain-Text Export**:
  - Prominent top-bar **中文 / English** switcher (auto-detects `zh*` vs. other browser locales; persists selection via `localStorage` with graceful fallback; preserves inputs and results across switches).
  - Unified bilingual dictionary across all UI labels, sub-cases, error messages, Canvas diagrams, formulas, assumptions, and one-click **Copy Calculation** (`Mechanics.formatCalculationText`).
- **Expanded Verification**:
  - Verified 37 Node tests (33 core and 4 UI), including a new regression test for uniform-load sample coordinates. Ran Chrome browser checks on desktop (`1280×800`) and simulated narrow-screen (`375×812`) viewports, with Chinese and English interaction checks.

### Fixed / 修复
- **UDL moment sampling coordinate overflow (`ss_udl`, `cant_udl`)**: Computed `x = L * (i / steps)` instead of `L * i / steps` in `src/core.js` so extreme spans with zero load (e.g., `L = 1e308, q = 0`) keep all 41 moment-point positions finite with exact endpoints (`0`, `L`) and zero moment.

## [0.1.0] - 2026-12-23

### Added / 新增
- Zero-dependency offline Chinese web toolbox (`index.html`) and modular source (`src/core.js`, `src/ui.js`, `src/template.html`, `build.js`).
- Three Mechanics of Materials calculation modules with explicit unit conversions, step-by-step substitution, Canvas force diagrams, and applicability assumptions:
  - Axial tension/compression (`Mechanics.axial`)
  - Circular shaft torsion — solid & hollow (`Mechanics.torsion`)
  - Simply supported beam with central point load (`Mechanics.beam`)
- Automated Node.js test suites (`tests/core.test.js`, `tests/ui.test.js`) and browser verification harness (`tests/browser.html`).
- Open-source packaging: bilingual (Chinese / English) `README.md`, `LICENSE` (MIT), `.gitignore`, `CHANGELOG.md`, and GitHub Actions CI + GitHub Pages deployment workflow (`.github/workflows/ci-and-pages.yml`).
