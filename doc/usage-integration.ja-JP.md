# マルチフレームワーク統合＆API リファレンス（`v2.0.0`）

[English](./usage-integration.en.md) | [简体中文](./usage-integration.zh-CN.md) | **日本語**

## 1. インストール＆上流 CC0-1.0 素材同期

```bash
npm install bocchi-misayos-ui
npx bocchi-sync-assets ./public/bocchi
```

`assets.baseUrl`（デフォルト `/bocchi`）に以下を配置します：
- `bocchi.png`, `bocchi_loading.png`, `logo.png`（`SplashUI` / `Misayos` 用）
- `gotoh.png`, `gotoh_image_1.png`, `gotoh_image_2.png`（`Poulsen` 用）

## 2. 純粋 TypeScript / バニラ DOM

```ts
import { createBocchiShowcase } from 'bocchi-misayos-ui'

const showcase = createBocchiShowcase({
  container: document.getElementById('app')!,
  initialScene: 'misayos', // 'misayos' | 'poulsen'
  showSplash: true,
  assets: { baseUrl: '/bocchi' },
  onSceneChange: (scene) => console.log('Scene:', scene),
  onAction: (id, item, scene) => console.log('Action:', scene, id, item)
})

showcase.mount()
```

`createBocchiSplash`、`createMisayosStage`、`createPoulsenStage` を個別にマウントすることもできます。

## 3. Vue 3 プレ統合（`bocchi-misayos-ui/vue`）

純粋 ESM `.js` + `.d.ts` として出力済み（`.vue` SFC ローダー不要）：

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

`BocchiMisayosStage`、`BocchiPoulsenStage`、`BocchiSplash`、`BocchiHairCubes`、`useBocchiStage` も同梱しています。

## 4. React 18 / 19 プレ統合（`bocchi-misayos-ui/react`）

純粋 ESM `.js` + `.d.ts` として出力済み（`.tsx` / JSX 設定不要）：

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

`BocchiMisayosStage`、`BocchiPoulsenStage`、`BocchiSplash`、`BocchiHairCubes`、`useBocchiStage` も同梱しています。

## 5. `v1.x` から `v2.0.0` への移行

- `v2.0.0` では旧来のダッシュボード系 CSS・コントローラ（`createSplashCurtain`、`createLoginStageController`、`createParallaxController`、`shell.css`、`login-stage.css`、`element-plus.css`、`.vue` SFC）を削除し、上流 1:1 Canvas 2D エンジンに統一しました。
- `createBocchiShowcase`（または `createBocchiSplash` + `createMisayosStage` / `createPoulsenStage`）へ置き換えてください。
