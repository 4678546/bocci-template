# Bocchi Misayos UI (`v2.0.4`)

**English** | [简体中文](./doc/README.zh-CN.md) | [日本語](./doc/README.ja.md)

[![Live Demo](https://img.shields.io/badge/Live_Demo-Bocchi_Preview-fc67a7?style=for-the-badge)](https://4678546.github.io/bocci-template/demo/preview.html)
[![npm version](https://img.shields.io/npm/v/bocchi-misayos-ui?style=for-the-badge&color=38bdf8)](https://www.npmjs.com/package/bocchi-misayos-ui)
[![CI](https://img.shields.io/github/actions/workflow/status/4678546/bocci-template/ci.yml?branch=main&style=for-the-badge&label=CI)](https://github.com/4678546/bocci-template/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-facc15?style=for-the-badge)](./LICENSE)

A **100% pure TypeScript Canvas 2D UI & chained cubic-bezier motion engine** delivering **1:1 visual and motion parity** with the upstream repository **[`baier233/bocchi-template-1.21.5`](https://github.com/baier233/bocchi-template-1.21.5)** (`SplashUI` + `MainMenuMisayosScreen` + `MainMenuScreen` Poulsen), with zero-setup **Vue 3** and **React 18/19** pre-integration.

> **v2.0.0 Upstream Parity & Pure TypeScript Architecture**
> All legacy CSS/SFC dashboard shells have been removed in `v2.0.0`. The core package, Vue 3 adapter (`bocchi-misayos-ui/vue`), and React 18/19 adapter (`bocchi-misayos-ui/react`) are compiled from **strict TypeScript** into standard ESM `.js` + `.d.ts` with **zero runtime framework dependencies** and **zero `.vue` / `.tsx` compiler requirements**.
>
> **v2.0.4 Mobile Page Optimization & Asset Preloading**
> - **Mobile Optimization**: Dedicated portrait magazine layouts, ultrawide mobile landscape (`> 2.15:1`) with native side-wing extensions, `env(safe-area-inset-*)` notch/cutout avoidance, touch-scaled `Misayos` drawer, and collapsible mobile preview dock (`100dvh`).
> - **Asset Preloading & Ready Gate**: `SplashUI` preloads & decodes all 6 static textures, waits for web fonts, and pre-bakes offscreen canvases (`preloadBocchiAssets`), blocking early entry until 100% loaded for zero-flash transitions.

---

## Live Previews (Captured Directly from Browser)

![Bocchi Misayos UI — Misayos Stage](./doc/assets/image.jpg)

> Live interactive preview: **[Open Demo](https://4678546.github.io/bocci-template/demo/preview.html)** (`SplashUI` → `Misayos` / `Poulsen`). Locally, run `npm run build && npm run preview` and open `http://127.0.0.1:4173/demo/preview.html`.

| `SplashUI` Loading Bar (`destination-out` Cutout) | `Misayos` Stage (Resting) |
| :---: | :---: |
| ![SplashUI Loading Progress Bar](./doc/assets/preview-splash.jpg) | ![Misayos Resting Stage](./doc/assets/image.jpg) |
| **`Misayos` Drawer Expanded (+ Stage Blur & 1.05× Zoom)** | **`Poulsen` Pop-Magazine Stage** |
| ![Misayos Expanded Drawer](./doc/assets/preview-misayos-drawer.jpg) | ![Poulsen Pop-Magazine Stage](./doc/assets/preview-poulsen.jpg) |

---

## Features (1:1 Upstream Motion & Visual Parity)

- **`SplashUI` (`createBocchiSplash`)**: `#1F1F1F` backdrop, `destination-out` sprite-cutout rounded progress bar with 20-frame running `bocchi_loading.png`, real texture/font preloading (`preloadBocchiAssets`) + cached offscreen canvas pre-baking, strict ready gate (blocks early click/key skip until 100% loaded), glowing breathing `TAP TO START`, and `cubic-bezier(0.9, 0, 0.1, 1)` shared-element `logo.png` flight to the main menu.
- **`Misayos` Magazine Stage (`createMisayosStage`)**: `#07021C → #492F49` vertical gradient, flush-top dual-tone `block1`, shadowed `block3` with 7% `bocchi.png` watermark, animated chevron dashed guides & localized 48° blinds (spacing `7 → 2`), `SOCIAL  PHOBIA` + `BOCCHI / THE ROCK!` poster typography, rotating procedural vinyl record (`AlbumRenderer`), 3-pass `bocchi.png` with pure white dilated sticker outline & foot-pivot breathing sway, 9 quadratic-Bezier tilted squares, and right-edge collapsible `#F5F5F5` drawer supporting **both hover and click-to-pin** (`drawerTrigger: 'both' | 'hover' | 'click'`, `#FC67A7` pin indicator dot, click-outside-scrim close) triggering stage blur + `1.05×` zoom.
- **`Poulsen` Pop-Magazine Stage (`createPoulsenStage`)**: `#FFFFFF` / `#F567B4` / `#F198D3` tri-band layout, 18% mirrored `gotoh.png` backdrop, giant `HITORI` / `GOTO` typography, `後藤 ひとり` + furigana, `“ギターヒーロー”`, `FEBRUARY 21` profile card, twin white-framed photos (`gotoh_image_1/2.png`), and 5×8 gradient dot matrix.
- **Trilingual i18n with Main-Visual Protection (`en` / `zh-CN` / `ja-JP`)**: Graphic poster typography (`BOCCHI / THE ROCK!`, `HITORI / GOTO`, etc.) stays 1:1 upstream by default, while interactive menus, `SplashUI` prompt (`TAP TO START` / `点击任意处开始` / `タップして開始`), and preview controls switch live via `locale`, `setLocale()`, and the drawer language icon.
- **Responsive Mobile Portrait, Ultrawide & Cutout-Safe Layout (`computeStageViewport`)**: Reads `env(safe-area-inset-*)` (`readSafeAreaInsets`) to avoid notches/cutouts, switches smoothly to a portrait magazine layout on vertical phones, frames ultrawide mobile landscape (`> 2.15:1`) with native side-wing accents, scales the `Misayos` drawer for touch, and provides a collapsible single-row mobile preview dock (`100dvh`).
- **Chained Cubic-Bezier Timeline (`BezierAnimation`)**: 26+ upstream easing presets (`BezierControlPoints`), `.then(next, triggerProgress)` progress-chained triggers, `BreathingUtil`, and nearest-edge `calculateStartPosition` fly-ins.
- **Pure TS Vue 3 & React 18/19 Pre-Integration**: Ready-to-mount components (`BocchiShowcase`, `BocchiMisayosStage`, `BocchiPoulsenStage`, `BocchiSplash`, `BocchiHairCubes`), hooks/composables (`useBocchiStage`), and `BocchiUIPlugin`.

---

## Architecture & Exports

| Import Path | Source | Framework Dependency | Purpose |
| :--- | :--- | :--- | :--- |
| `bocchi-misayos-ui` | [src/index.ts](./src/index.ts) | **None (Pure TS)** | `createBocchiShowcase`, `createBocchiSplash`, `createMisayosStage`, `createPoulsenStage`, `BezierAnimation`, geometry, icons, tokens, i18n |
| `bocchi-misayos-ui/vue` | [adapters/vue/index.ts](./adapters/vue/index.ts) | Optional Vue 3.4+ | Pure TS `BocchiShowcase`, `BocchiMisayosStage`, `BocchiPoulsenStage`, `BocchiSplash`, `BocchiUIPlugin`, `useBocchiStage` |
| `bocchi-misayos-ui/react` | [adapters/react/index.ts](./adapters/react/index.ts) | Optional React 18/19 | Pure TS `BocchiShowcase`, `BocchiMisayosStage`, `BocchiPoulsenStage`, `BocchiSplash` (`forwardRef`), `useBocchiStage` |
| `bocchi-misayos-ui/styles` | [src/styles/index.css](./src/styles/index.css) | **None (Pure CSS)** | `:root` `--bocchi-*` tokens, scrollbars, `.bocchi-hair-cubes`, `.bocchi-stage-host` |
| `bocchi-misayos-ui/styles/tokens.css` | [src/styles/tokens.css](./src/styles/tokens.css) | **None (Pure CSS)** | Standalone token stylesheet |

---

## Documentation (`doc/`)

| Document | Description |
| :--- | :--- |
| [Design Tokens & Upstream Palette](./doc/design-tokens.en.md) | `BOCCHI_UPSTREAM_PALETTE`, Kessoku Band 4 colors & CSS token helpers |
| [Chained Bezier Motion & Canvas Pipeline](./doc/motion-performance.en.md) | 1:1 `BezierAnimation` timelines, `destination-out` sprite mask & offscreen baking |
| [Integration & TypeScript API Reference](./doc/usage-integration.en.md) | Pure TS / Vue 3 / React 18/19 setup, asset sync & v1 → v2 migration |

---

## Quick Start

### 1. Install & Sync Upstream Assets (CC0-1.0)

```bash
npm install bocchi-misayos-ui

# Sync bocchi.png, bocchi_loading.png, gotoh.png, gotoh_image_1/2.png, logo.png
npx bocchi-sync-assets ./public/bocchi
```

### 2. Pure TypeScript / Vanilla DOM

```ts
import { createBocchiShowcase } from 'bocchi-misayos-ui'

const showcase = createBocchiShowcase({
  container: document.getElementById('app')!,
  initialScene: 'misayos', // or 'poulsen'
  locale: 'en', // 'en' | 'zh-CN' | 'ja-JP'
  showSplash: true,
  assets: { baseUrl: '/bocchi' },
  misayosOptions: { drawerTrigger: 'both', pinOnHover: true }, // 'both' | 'hover' | 'click'
  onAction: (id, item, scene) => console.log(scene, id, item)
})
showcase.mount()
```

### 3. Vue 3 & React 18/19 Pre-Integration

```ts
// Vue 3 (pure TS compiled ESM, no SFC loader required)
import { BocchiUIPlugin, BocchiShowcase } from 'bocchi-misayos-ui/vue'
// app.use(BocchiUIPlugin) -> <BocchiShowcase scene="misayos" :show-splash="true" />

// React 18/19 (pure TS compiled ESM, no JSX loader required)
import { BocchiShowcase } from 'bocchi-misayos-ui/react'
// <BocchiShowcase scene="misayos" showSplash assets={{ baseUrl: '/bocchi' }} />
```

See [Integration & TypeScript API Reference](./doc/usage-integration.en.md) for complete examples.

---

## Acknowledgments

- Visual layout, chained cubic-bezier timelines, 48° localized blinds, loading sprite sheet, SVG icons, and character textures are **1:1 ported** from **[github.com/baier233/bocchi-template-1.21.5](https://github.com/baier233/bocchi-template-1.21.5)**.
- Character and sprite textures (`bocchi.png`, `bocchi_loading.png`, `gotoh.png`, `gotoh_image_1.png`, `gotoh_image_2.png`, `logo.png`) follow the upstream **CC0-1.0** license; source code and stylesheets in this package are licensed under the **MIT License** ([LICENSE](./LICENSE)).
