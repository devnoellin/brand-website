# Brand Website — Agent Instructions

Inherits the global `side-project-factory` engineering constitution (≤ 450 lines/file, semantic naming, zero `any`/`v-html`/empty `catch`, public-repo security). Only project-specific rules are listed below.

## Stack & Layout
- **Stack**: Vue 3.5, TypeScript 5.8, Vite 8, Pinia, Vue Router 4, Vue I18n 11, Tailwind CSS 3.4, GSAP 3, Lenis, Lucide, Vitest 5, Playwright.
- **Core & Layouts**: `src/core/` (`canvas`, `data`, `error`, `i18n`, `motion`, `router`), `src/layouts/`, `src/components/visual/`.
- **Capabilities & Tests**: `src/modules/` (`expeditions`, `home/{hero,intersection,location,mountain3d,overview,prologue,seasons}`, `inquiry`, `journal/{detail,list}`, `stays/{detail,list}`), `tests/`, `docs/`.

## Module & Boundary Rules
- **Enterprise Capability Tree**: Place features under `src/modules/<capability>/` or `src/modules/<domain>/<capability>/`; forbid `*Module` suffixes and `view/action/store/api` technical folders.
- **Shared Components**: Put cross-module pure UI in `src/components/<controlType>/` using direct `.vue` imports (zero `index.ts` barrels; zero imports from `@/modules/**`, router, data, or stores).
- **Pure Core**: Keep `src/core/` strictly business-agnostic infrastructure (no `state/`, `stores/`, `use*Store/State/Action.ts`, or `__tests__/`).
- **Pure-State Stores**: `use*Store.ts` holds reactive state (`ref`/`reactive`) and `computed` only—zero functions or side effects.
- **Zero Lifecycle in Actions**: Never call `onMounted`/`onUnmounted` inside `use*Action.ts`; expose plain methods invoked by views.
- **Declarative Views & Tests**: `*View.vue` / `*Drawer.vue` stay presentation-only (read-only store access, zero business refs/watchers/control flow); keep all unit and E2E tests in `tests/`.

## Project Invariants
- **Low-Saturation Alpine Palette**: Use semantic tokens in `docs/contracts/design-tokens.md`; forbid high-saturation neon colors and `DEV MOCK` copy.
- **Offscreen Pixel Shaders**: Render slat shaders via offscreen `Uint32Array` single `putImageData` (`src/core/canvas/slatShaderUtils.ts`).
- **Zero-GC 3D Buffers**: Pre-allocate 3D mountain geometry vertex/face buffers in `alpine3dGeometry.ts` with `IntersectionObserver` pause and `ResizeObserver`.
- **Scroll & Reduced Motion**: Keep Lenis synchronized with native `window.scroll` / GSAP ScrollTrigger and honor `prefers-reduced-motion`.
- **Bilingual i18n**: Maintain 100% key parity between `src/core/i18n/locales/zh-TW.ts` and `en-US.ts` with zero inline locale checks in `.vue` files.

## Verification Commands
- Full DoD gate: `npm run verify` (`verify:i18n` → `verify:guardrails` → `lint` → `type-check` → `test:unit` → `build`).
- Individual checks: `npm run verify:i18n`, `npm run verify:guardrails`, `npm run lint`, `npm run type-check`, `npm run test:unit`.
- Browser E2E: `npm run test:e2e`.

## Commit & Forbidden Terms
- Format: `[Feature|Fix|Docs|Test|Chore] <verb><concise Taiwan Traditional Chinese description>` (≤ 40 chars; never `--no-verify`).
- Enforced by `commitlint.config.cjs` and `scripts/verify-commit-msg.mjs`.
- All UI copy, docs, and commits must pass the shared `side-project-factory` `rules/forbidden-terms.json` guardrails.
