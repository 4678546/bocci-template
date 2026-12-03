# 多框架预接入与 TypeScript API 手册（`v2.0.0`）

[English](./usage-integration.en.md) | **简体中文** | [日本語](./usage-integration.ja-JP.md)

## 1. 安装与同步上游 CC0-1.0 素材

```bash
npm install bocchi-misayos-ui
npx bocchi-sync-assets ./public/bocchi
```

`assets.baseUrl`（默认 `/bocchi`）目录下包含以下素材：
- `bocchi.png`、`bocchi_loading.png`、`logo.png`（用于 `SplashUI` 与 `Misayos`）
- `gotoh.png`、`gotoh_image_1.png`、`gotoh_image_2.png`（用于 `Poulsen`）

## 2. 纯 TypeScript / 原生 DOM 接入

```ts
import { createBocchiShowcase } from 'bocchi-misayos-ui'

const showcase = createBocchiShowcase({
  container: document.getElementById('app')!,
  initialScene: 'misayos', // 'misayos' | 'poulsen'
  showSplash: true,
  assets: { baseUrl: '/bocchi' },
  onSceneChange: (scene) => console.log('切换场景:', scene),
  onAction: (id, item, scene) => console.log('点击按钮:', scene, id, item)
})

showcase.mount()
```

也可按需单独挂载 `createBocchiSplash`、`createMisayosStage` 与 `createPoulsenStage`。

## 3. Vue 3 预接入（`bocchi-misayos-ui/vue`）

编译为标准纯 ESM `.js` + `.d.ts`（无需 `.vue` SFC 解析插件）：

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

同时导出 `BocchiMisayosStage`、`BocchiPoulsenStage`、`BocchiSplash`、`BocchiHairCubes` 与 `useBocchiStage`。

## 4. React 18 / 19 预接入（`bocchi-misayos-ui/react`）

编译为标准纯 ESM `.js` + `.d.ts`（无需 `.tsx` / JSX 编译配置）：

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

同时导出 `BocchiMisayosStage`、`BocchiPoulsenStage`、`BocchiSplash`、`BocchiHairCubes` 与 `useBocchiStage`。

## 5. 从 `v1.x` 升级至 `v2.0.0`

- `v2.0.0` 彻底移除了非上游风格的旧版暗色后台/登录页（`createSplashCurtain`、`createLoginStageController`、`createParallaxController`、`shell.css`、`login-stage.css`、`element-plus.css` 及 `.vue` SFC）。
- 请统一迁移至 `createBocchiShowcase`（或组合使用 `createBocchiSplash` + `createMisayosStage` / `createPoulsenStage`）。
