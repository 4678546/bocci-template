# Integration & TypeScript API Reference

**English** | [简体中文](./usage-integration.zh-CN.md) | [日本語](./usage-integration.ja-JP.md)

This kit follows **strict TypeScript (ES2022 + ESM + Bundler resolution)** standards: the core package `bocchi-misayos-ui` has zero runtime dependencies while offering optional subpath adapters for React, Vue 3, and Element Plus.

---

## 1. Pure TypeScript / Vanilla DOM

> The core entry `bocchi-misayos-ui` runs **100% standalone** with **zero runtime dependencies**—you do not need to install Vue, React, or any UI library. It works in Vite, esbuild, Webpack, Rollup, Svelte, Astro, or plain TypeScript/DOM projects.

```ts
import 'bocchi-misayos-ui/styles'
import {
  applyBocchiTokens,
  createSplashCurtain,
  createLoginStageController
} from 'bocchi-misayos-ui'

applyBocchiTokens()

const splash = createSplashCurtain({
  brandTag: 'BOCCHI THE ROCK! · STARRY',
  spriteSrc: '/bocchi/bocchi_loading.png'
})
splash.mount()

const stage = createLoginStageController({
  stage: document.querySelector('#stage'),
  artWrap: document.querySelector('#artWrap'),
  bgLayer: document.querySelector('#bgLayer'),
  pinkBackdrop: document.querySelector('#pinkBackdrop'),
  charLayer: document.querySelector('#charLayer'),
  card: document.querySelector('#loginCard'),
  toggleBtn: document.querySelector('#toggleBtn'),
  replayBtn: document.querySelector('#replayBtn'),
  onCardHiddenChange: (hidden) => {
    const btn = document.querySelector('#toggleBtn')
    if (btn) btn.textContent = hidden ? 'Show Card' : 'Hide Card'
  }
})
stage.mount()
```

### Pure TypeScript Core API Summary

| Export | Module | Purpose |
| :--- | :--- | :--- |
| `BOCCHI_PALETTE`, `BOCCHI_GRADIENTS`, `KESSOKU_BAND_COLORS`, `BOCCHI_CSS_VARS` | [src/tokens/palette.ts](../src/tokens/palette.ts) | Strongly typed palette, gradient, and CSS variable constants |
| `applyBocchiTokens`, `getCssVar`, `toCssVarRef` | [src/tokens/cssVars.ts](../src/tokens/cssVars.ts) | Runtime `--bocchi-*` injection & resolved value readers (SSR-safe) |
| `createParallaxController`, `prefersReducedMotion` | [src/motion/parallax.ts](../src/motion/parallax.ts) | Zero-thrashing `rAF` + Lerp GPU parallax engine (auto-stops when idle) |
| `createSplashCurtain` | [src/motion/splashController.ts](../src/motion/splashController.ts) | Pure DOM opening splash curtain with sprite runner & keyboard/click skip |
| `triggerBocchiSplashReplay`, `onBocchiSplashFinished` | [src/motion/splashEvents.ts](../src/motion/splashEvents.ts) | Window custom event helpers for replaying or awaiting splash completion |
| `createLoginStageController` | [src/motion/loginStageController.ts](../src/motion/loginStageController.ts) | Orchestrates magazine stage parallax, auto-reveal, and intro replay |
| `BOCCHI_I18N_MESSAGES`, `getBocchiMessages`, `resolveBocchiLocale` | [src/i18n/messages.ts](../src/i18n/messages.ts) | Built-in `en` / `zh-CN` / `ja-JP` dictionaries and locale resolver |

---

## 2. Optional: React / Next.js (`bocchi-misayos-ui/react`)

> `react` is marked `optional: true` in `package.json`. Install/import this subpath only if your project uses React 18/19.

```tsx
import { useRef } from 'react'
import 'bocchi-misayos-ui/styles'
import { useBocchiParallax } from 'bocchi-misayos-ui/react'

export function BocchiStageCard() {
  const pinkRef = useRef<HTMLDivElement>(null)
  const charRef = useRef<HTMLDivElement>(null)

  const { onMouseMove, onMouseLeave } = useBocchiParallax({
    layers: () => [
      { element: pinkRef.current, maxX: -10, maxY: -8, baseTransform: 'skewX(-6deg)' },
      { element: charRef.current, maxX: -22, maxY: -14 }
    ]
  })

  return (
    <div className="bocchi-login-page" onMouseMove={onMouseMove} onMouseLeave={onMouseLeave}>
      <div className="bocchi-magazine-art-wrap">
        <div ref={pinkRef} className="bocchi-pink-backdrop" />
        <div ref={charRef} className="bocchi-character-layer">
          <div className="bocchi-character-shadow" />
          <img src="/bocchi/bocchi.png" alt="Gotoh Hitori" className="bocchi-character-img" decoding="async" />
        </div>
      </div>
      <div className="bocchi-login-shell">
        <div className="bocchi-login-card">
          <input className="bocchi-input" placeholder="Username" />
          <button className="bocchi-btn bocchi-btn-primary">Sign In</button>
        </div>
      </div>
    </div>
  )
}
```

---

## 3. Optional: Vue 3 & Element Plus (`bocchi-misayos-ui/vue`)

> `vue` is marked `optional: true` in `package.json`. Install/import this subpath only if your project uses Vue 3.4+.

```ts
import 'bocchi-misayos-ui/styles'
import 'bocchi-misayos-ui/styles/element-plus.css' // optional when using Element Plus
```

```vue
<script setup lang="ts">
import { BocchiSplashCurtain, BocchiLoginStage, BocchiHairCubes } from 'bocchi-misayos-ui/vue'
</script>

<template>
  <BocchiSplashCurtain />
  <BocchiLoginStage character-src="/bocchi/bocchi.png">
    <BocchiHairCubes />
    <input class="bocchi-input" placeholder="Username" />
    <button class="bocchi-btn bocchi-btn-primary">Sign In</button>
  </BocchiLoginStage>
</template>
```

---

## 4. Asset Sync, Local Preview & Acknowledgments

Fetch the character & loading sprite textures into your static public directory (via built-in CLI or local script):

```bash
npx bocchi-sync-assets ./public/bocchi
# or inside this repo:
node scripts/sync-bocchi-assets.mjs ./public/bocchi
```

Double-click [demo/preview.html](../demo/preview.html) directly for an interactive zero-build preview.

- Special thanks to **[github.com/baier233/bocchi-template-1.21.5](https://github.com/baier233/bocchi-template-1.21.5)** for the **CC0-1.0** character and sprite textures.
- TypeScript source and CSS stylesheets in this kit are licensed under the **MIT License**.
