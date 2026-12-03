# Integration & TypeScript API Reference (`v2.0.0`)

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
  showSplash: true,
  assets: { baseUrl: '/bocchi' },
  onSceneChange: (scene) => console.log('Switched to:', scene),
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
  <BocchiShowcase :scene="scene" :show-splash="true" :assets="{ baseUrl: '/bocchi' }" />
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
      showSplash
      assets={{ baseUrl: '/bocchi' }}
      onAction={(id, _item, scene) => console.log(scene, id)}
    />
  )
}
```

Also exports `BocchiMisayosStage`, `BocchiPoulsenStage`, `BocchiSplash`, `BocchiHairCubes`, and `useBocchiStage`.

## 5. Migrating from `v1.x` to `v2.0.0`

- Legacy CSS/DOM shells (`createSplashCurtain`, `createLoginStageController`, `createParallaxController`, `shell.css`, `login-stage.css`, `element-plus.css`, and `.vue` SFCs) were removed in `v2.0.0` in favor of 1:1 upstream Canvas 2D parity.
- Replace `createSplashCurtain` / `createLoginStageController` with `createBocchiShowcase` (or `createBocchiSplash` + `createMisayosStage` / `createPoulsenStage`).
