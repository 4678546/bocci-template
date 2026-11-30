# Bocchi Misayos UI

**English** | [简体中文](./doc/README.zh-CN.md) | [日本語](./doc/README.ja.md)

[![Live Demo](https://img.shields.io/badge/Live_Demo-Bocchi_Preview-fc67a7?style=for-the-badge)](https://4678546.github.io/bocci-template/demo/preview.html)
[![npm version](https://img.shields.io/npm/v/bocchi-misayos-ui?style=for-the-badge&color=38bdf8)](https://www.npmjs.com/package/bocchi-misayos-ui)
[![CI](https://img.shields.io/github/actions/workflow/status/4678546/bocci-template/ci.yml?branch=main&style=for-the-badge&label=CI)](https://github.com/4678546/bocci-template/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-facc15?style=for-the-badge)](./LICENSE)

A high-FPS UI theme & GPU motion kit inspired by **Gotoh Hitori (Bocchi the Rock!)** and the `bocchi-template` magazine visual style.

> **TypeScript & Modern Mainstream Development**
> Core modules are written in **strict TypeScript (ESM + full type definitions)** with **zero runtime framework dependencies**. It works seamlessly with **Vite, React / Next.js, Vue 3, Svelte, and pure Vanilla TypeScript**, passing `npx tsc --noEmit` cleanly in modern frontend toolchains.

---

## Preview

![Bocchi Misayos UI Live Preview](./doc/assets/image.jpg)

> Interactive live gallery includes **Magazine Login Stage** (`?scene=stage`), **48° Blinds App Shell & UI Primitives** ([`?scene=shell`](https://4678546.github.io/bocci-template/demo/preview.html?scene=shell)), and **Opening Splash Curtain**, or double-click [demo/preview.html](./demo/preview.html) locally (`file://`) for zero-build preview.

---

## Features

- **Gotoh Hitori Signature Palette**: Bocchi Pink (`#fc67a7` / `#ff85b3`), Yellow & Blue Hair Cubes (`#facc15` / `#38bdf8`), dark guitar-case violet (`#0c081a -> #522d4c`), and Kessoku Band 4-color semantic tokens.
- **Framework-Agnostic CSS Primitives**: `.bocchi-card`, `.bocchi-btn`, `.bocchi-input`, `.bocchi-pill`, `.bocchi-badge`, `.bocchi-tabs`, 48° blinds app shell, and magazine login stage.
- **60fps+ / 144Hz GPU Compositing**:
  - Specular dark-violet gradient login card (zero animated `backdrop-filter` lag), delayed `visibility: hidden`, and `contain: layout style`.
  - Pre-softened `radial-gradient` orbs and static ground shadow ellipse instead of `filter: blur(74px)` or per-pixel PNG `drop-shadow`.
- **`rAF` + Lerp Parallax Engine**: Framework-agnostic TypeScript controllers (`createParallaxController`, `createSplashCurtain`, `createLoginStageController`) decoupled from reactive state, auto-stopping when idle (0% CPU).
- **Built-in Trilingual i18n (`en` / `zh-CN` / `ja-JP`)**: Includes `BOCCHI_I18N_MESSAGES`, `getBocchiMessages`, `resolveBocchiLocale`, plus a live `EN | 中文 | 日本語` switcher in [demo/preview.html](./demo/preview.html).
- **Optional Framework Subpath Adapters**: `bocchi-misayos-ui/react`, `bocchi-misayos-ui/vue`, and `bocchi-misayos-ui/styles/element-plus.css`.

---

## Architecture: Pure TypeScript Core + Optional Adapters

The core package is **100% detached from Vue and React** (`peerDependenciesMeta` marks both `vue` and `react` as `optional: true`). Pure TypeScript / Vanilla DOM / Svelte / Astro projects never need to install any UI framework:

| Entry / Subpath | Source | Framework Dependency | Purpose |
| :--- | :--- | :--- | :--- |
| `bocchi-misayos-ui` | [src/index.ts](./src/index.ts) | **None (Pure TS)** | Design tokens, CSS var helpers, GPU parallax, splash & stage controllers |
| `bocchi-misayos-ui/styles` | [src/styles/index.css](./src/styles/index.css) | **None (Pure CSS)** | Variables, GPU keyframes, UI primitives, splash, shell & magazine stage |
| `bocchi-misayos-ui/react` | [adapters/react/index.ts](./adapters/react/index.ts) | Optional React 18/19 | `useBocchiParallax` hook wrapping `createParallaxController` |
| `bocchi-misayos-ui/vue` | [adapters/vue/index.ts](./adapters/vue/index.ts) | Optional Vue 3.4+ | `useBocchiParallax` composable & `<Bocchi*>` SFC wrappers |
| `bocchi-misayos-ui/styles/element-plus.css` | [src/styles/element-plus.css](./src/styles/element-plus.css) | Optional Element Plus | Dark Bocchi Pink `--el-*` overrides |

---

## Documentation (`doc/`)

| Document | Description |
| :--- | :--- |
| [Design Tokens & Gotoh Hitori Palette](./doc/design-tokens.en.md) | `--bocchi-*` CSS variables, Kessoku Band 4 colors & TypeScript token API |
| [High-FPS Motion & GPU Parallax Guide](./doc/motion-performance.en.md) | Frame-drop diagnostics, specular card design & `rAF` Lerp parallax |
| [Integration & TypeScript API Reference](./doc/usage-integration.en.md) | Pure TS / React / Vue 3 / Element Plus setup & asset sync |

---

## Quick Start

### 1. Install & Sync Assets (Optional CC0-1.0 Textures)

```bash
npm install bocchi-misayos-ui

# Fetch CC0-1.0 character & loading sprite textures via built-in CLI
npx bocchi-sync-assets ./public/bocchi
```

> Developing from source? Run `npm run build` to emit `dist/` (ESM + `.d.ts` + CSS), or open [demo/preview.html](./demo/preview.html) directly in any browser for a zero-build preview.

### 2. Pure TypeScript / Vanilla DOM

```ts
import 'bocchi-misayos-ui/styles'
import {
  applyBocchiTokens,
  createSplashCurtain,
  createLoginStageController
} from 'bocchi-misayos-ui'

applyBocchiTokens()

const splash = createSplashCurtain({ spriteSrc: '/bocchi/bocchi_loading.png' })
splash.mount()

const stage = createLoginStageController({
  stage: document.querySelector('.bocchi-login-page'),
  artWrap: document.querySelector('.bocchi-magazine-art-wrap'),
  bgLayer: document.querySelector('.bocchi-bg-layer'),
  pinkBackdrop: document.querySelector('.bocchi-pink-backdrop'),
  charLayer: document.querySelector('.bocchi-character-layer'),
  card: document.querySelector('.bocchi-login-card'),
  toggleBtn: document.querySelector('#toggleBtn'),
  replayBtn: document.querySelector('#replayBtn')
})
stage.mount()
```

### 3. React / Vue 3

- **React**: `import { useBocchiParallax } from 'bocchi-misayos-ui/react'`
- **Vue 3**: `import { BocchiSplashCurtain, BocchiLoginStage, BocchiHairCubes } from 'bocchi-misayos-ui/vue'`

See [Integration & TypeScript API Reference](./doc/usage-integration.en.md) for full examples.

---

## Stylesheet Exports

| Import Path | Contents |
| :--- | :--- |
| `bocchi-misayos-ui/styles` | Full framework-agnostic bundle (`tokens` + `animations` + `components` + `splash` + `shell` + `login-stage`) |
| `bocchi-misayos-ui/styles/tokens.css` | `:root` `--bocchi-*` tokens, scrollbars & `.bocchi-hair-cubes` |
| `bocchi-misayos-ui/styles/animations.css` | Pure GPU `translate3d` keyframes & `prefers-reduced-motion` |
| `bocchi-misayos-ui/styles/components.css` | `.bocchi-card`, `.bocchi-btn`, `.bocchi-input`, `.bocchi-pill`, `.bocchi-badge`, `.bocchi-tabs` |
| `bocchi-misayos-ui/styles/splash.css` | Opening splash curtain & sprite runner styles |
| `bocchi-misayos-ui/styles/shell.css` | 48° blinds shell, Navigation Rail & corner character layer |
| `bocchi-misayos-ui/styles/login-stage.css` | Magazine character stage & specular gradient card |
| `bocchi-misayos-ui/styles/element-plus.css` | Optional Element Plus dark Bocchi Pink theme |

---

## Acknowledgments

- Magazine layout inspiration, 48° blinds visual language, loading sprite sheet, and character textures are credited to the upstream open-source repository **[github.com/baier233/bocchi-template-1.21.5](https://github.com/baier233/bocchi-template-1.21.5)**.
- Character and sprite textures (`bocchi.png`, `bocchi_loading.png`, etc.) fetched via `scripts/sync-bocchi-assets.mjs` follow the upstream **CC0-1.0** license; source code and stylesheets in this kit are licensed under the **MIT License** ([LICENSE](./LICENSE)).
