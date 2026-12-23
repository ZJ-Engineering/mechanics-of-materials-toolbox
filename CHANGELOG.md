# Changelog / 更新日志

All notable changes to this project will be documented in this file.

## [0.1.0] - 2026-12-23

### Added / 新增
- Zero-dependency offline Chinese web toolbox (`index.html`) and modular source (`src/core.js`, `src/ui.js`, `src/template.html`, `build.js`).
- Three Mechanics of Materials calculation modules with explicit unit conversions, step-by-step substitution, Canvas force diagrams, and applicability assumptions:
  - Axial tension/compression (`Mechanics.axial`)
  - Circular shaft torsion — solid & hollow (`Mechanics.torsion`)
  - Simply supported beam with central point load (`Mechanics.beam`)
- Automated Node.js test suites (`tests/core.test.js`, `tests/ui.test.js`) and browser verification harness (`tests/browser.html`), with 23/23 Node tests passing on Node.js v24.24.0 (`TEST_RESULTS.md`).
- Open-source packaging: bilingual (Chinese / English) `README.md`, `LICENSE` (MIT), `.gitignore`, `CHANGELOG.md`, and GitHub Actions CI + GitHub Pages deployment workflow (`.github/workflows/ci-and-pages.yml`).
