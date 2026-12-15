# Integration & TypeScript API Reference (`v2.0.4`)

**English** | [简体中文](./usage-integration.zh-CN.md) | [日本語](./usage-integration.ja-JP.md)

## 1. Install & Sync Upstream CC0-1.0 Assets

```bash
npm install bocchi-misayos-ui
npx bocchi-sync-assets ./public/bocchi
```

Required textures under `assets.baseUrl` (default `/bocchi`):
- `bocchi.png`, `bocchi_loading.png`, `logo.png` (for `SplashUI` & `Misayos`)
- `gotoh.png`, `gotoh_image_1.png`, `gotoh_image_2.png` (for `Poulsen`)

## 2. Pure TypeScript / Vanilla DOM

```ts
import { createBocchiShowcase } from 'bocchi-misayos-ui'

const showcase = createBocchiShowcase({
  container: document.getElementById('app')!,
  initialScene: 'misayos', // 'misayos' | 'poulsen'
  locale: 'en', // 'en' | 'zh-CN' | 'ja-JP'
  showSplash: true,
  assets: { baseUrl: '/bocchi' },
  misayosOptions: { drawerTrigger: 'both' }, // 'both' | 'hover' | 'click'
  onSceneChange: (scene) => console.log('Switched to:', scene),
  onLocaleChange: (locale) => console.log('Locale:', locale),
  onAction: (id, item, scene) => console.log('Clicked:', scene, id, item)
})

showcase.mount()
```

Individual stages can also be mounted standalone via `createBocchiSplash`, `createMisayosStage`, and `createPoulsenStage`.

## 3. Vue 3 Pre-Integration (`bocchi-misayos-ui/vue`)

Compiled to pure ESM `.js` + `.d.ts` (zero `.vue` SFC loader needed):

```ts
// main.ts
import { createApp } from 'vue'
import { BocchiUIPlugin } from 'bocchi-misayos-ui/vue'
import App from './App.vue'

createApp(App).use(BocchiUIPlugin).mount('#app')
```

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { BocchiShowcase } from 'bocchi-misayos-ui/vue'

const scene = ref<'misayos' | 'poulsen'>('misayos')
</script>

<template>
  <BocchiShowcase
    :scene="scene"
    locale="zh-CN"
    :show-splash="true"
    :assets="{ baseUrl: '/bocchi' }"
    :misayos-options="{ drawerTrigger: 'both' }"
  />
</template>
```

Also exports `BocchiMisayosStage`, `BocchiPoulsenStage`, `BocchiSplash`, `BocchiHairCubes`, and `useBocchiStage`.

## 4. React 18 / 19 Pre-Integration (`bocchi-misayos-ui/react`)

Compiled to pure ESM `.js` + `.d.ts` (zero `.tsx` / JSX compiler needed):

```tsx
import { useRef } from 'react'
import { BocchiShowcase, type BocchiShowcaseHandle } from 'bocchi-misayos-ui/react'

export function App() {
  const ref = useRef<BocchiShowcaseHandle>(null)
  return (
    <BocchiShowcase
      ref={ref}
      scene="misayos"
      locale="en"
      showSplash
      assets={{ baseUrl: '/bocchi' }}
      misayosOptions={{ drawerTrigger: 'both' }}
      onAction={(id, _item, scene) => console.log(scene, id)}
    />
  )
}
```

Also exports `BocchiMisayosStage`, `BocchiPoulsenStage`, `BocchiSplash`, `BocchiHairCubes`, and `useBocchiStage`.

## 5. Trilingual i18n & Dual Click/Hover Drawer (`v2.0.1+`)

- **Trilingual UI with Main-Visual Protection (`en` / `zh-CN` / `ja-JP`)**:
  - Poster graphic typography (`BOCCHI / THE ROCK!`, `SOCIAL  PHOBIA`, `Gotoh Hitori`, `HITORI / GOTO`, `後藤 ひとり`, `ギターヒーロー`, `FEBRUARY 21`) stays 1:1 upstream by default across all locales. Explicit option overrides (such as `heroLines` or `firstName`) remain supported if customized.
  - Interactive UI switches live via `locale`, `showcase.setLocale(locale)` / `showcase.getLocale()`, `onLocaleChange`, and `autoCycleLocaleOnLangAction` (defaults to `true`, cycling `en -> zh-CN -> ja-JP` when clicking the Misayos drawer language icon). Exports `BOCCHI_LOCALE_LABELS` and `getNextBocchiLocale`.
- **Dual Click + Hover Misayos Drawer (`drawerTrigger?: MisayosDrawerTrigger`, `pinOnHover?: boolean`)**:
  - `'both'` (default): Hovering the right-edge arrow or drawer opens it and with `pinOnHover: true` (default since `v2.0.3`) pins it open immediately (dot turns `#FC67A7`); clicking the arrow or dark scrim outside closes it without hover re-open conflicts. Set `pinOnHover: false` to restore close-on-leave hover behavior. Touch pointers automatically bypass hover.
  - `'hover'` / `'click'`: Restricts the drawer to hover-only or click-only behavior.
- **Preview URL Query Parameters**:
  - `?scene=misayos|poulsen`, `?lang=en|zh-CN|ja-JP`, `?drawer=both|hover|click`, `?splash=0|1`, `?splashProgress=0.68`.

## 6. Responsive Mobile, Ultrawide Cutout-Safe Layout & Asset Preloading (`v2.0.4+`)

- **Real Asset Preloading & Splash Ready Gate (`preloadBocchiAssets`, `getCachedBocchiImage`)**:
  - By default (`preloadAssets: true` in `createBocchiSplash`), `SplashUI` loads and decodes all 6 upstream textures, waits for `document.fonts.ready` (with timeout fallback), and pre-bakes offscreen sticker/vinyl canvases while animating the progress bar.
  - Clicking or pressing keys cannot skip `SplashUI` until loading reaches 100% and `TAP TO START` appears (`triggerFadeOut(true)` can still force-skip programmatically if needed).
- **Mobile Portrait, Ultrawide & Notch/Cutout Safe-Area (`computeStageViewport`, `readSafeAreaInsets`)**:
  - Reads CSS `env(safe-area-inset-*)` to keep interactive handles, drawer, and logos away from screen cutouts while keeping backgrounds full-bleed.
  - Portrait (`aspect < 1.15`) switches `Misayos` and `Poulsen` to dedicated vertical magazine layouts; ultrawide mobile landscape (`aspect > 2.15`) centers a `2.1` safe-zone stage with native side-wing accents; compact screens scale the `Misayos` drawer for touch (`~220px` max in portrait).
  - `demo/preview.html` uses `100dvh`, `viewport-fit=cover`, a single-row landscape dock, and a `×`/`☰` collapse toggle.

## 7. Migrating from `v1.x` to `v2.0.0+`

- Legacy CSS/DOM shells (`createSplashCurtain`, `createLoginStageController`, `createParallaxController`, `shell.css`, `login-stage.css`, `element-plus.css`, and `.vue` SFCs) were removed in `v2.0.0` in favor of 1:1 upstream Canvas 2D parity.
- Replace `createSplashCurtain` / `createLoginStageController` with `createBocchiShowcase` (or `createBocchiSplash` + `createMisayosStage` / `createPoulsenStage`).
