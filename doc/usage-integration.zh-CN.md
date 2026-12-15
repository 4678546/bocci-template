# 多框架预接入与 TypeScript API 手册（`v2.0.3`）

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
  locale: 'zh-CN', // 'en' | 'zh-CN' | 'ja-JP'
  showSplash: true,
  assets: { baseUrl: '/bocchi' },
  misayosOptions: { drawerTrigger: 'both' }, // 'both' | 'hover' | 'click'
  onSceneChange: (scene) => console.log('切换场景:', scene),
  onLocaleChange: (locale) => console.log('切换语言:', locale),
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
  <BocchiShowcase
    :scene="scene"
    locale="zh-CN"
    :show-splash="true"
    :assets="{ baseUrl: '/bocchi' }"
    :misayos-options="{ drawerTrigger: 'both' }"
  />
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
      locale="zh-CN"
      showSplash
      assets={{ baseUrl: '/bocchi' }}
      misayosOptions={{ drawerTrigger: 'both' }}
      onAction={(id, _item, scene) => console.log(scene, id)}
    />
  )
}
```

同时导出 `BocchiMisayosStage`、`BocchiPoulsenStage`、`BocchiSplash`、`BocchiHairCubes` 与 `useBocchiStage`。

## 5. 中日英三语与点击/悬停双触发抽屉（`v2.0.1+`）

- **三语切换与主视觉保护（`en` / `zh-CN` / `ja-JP`）**：
  - 默认锁定海报级图形字排版（`BOCCHI / THE ROCK!`、`SOCIAL  PHOBIA`、`Gotoh Hitori`、`HITORI / GOTO`、`後藤 ひとり`、`ギターヒーロー`、`FEBRUARY 21`），保证各语言下主视觉与上游 1:1 一致；若业务需要自定义，仍可通过 `heroLines`、`firstName` 等选项显式覆盖。
  - 交互文案支持通过 `locale`、`showcase.setLocale(locale)` / `showcase.getLocale()`、`onLocaleChange` 及 `autoCycleLocaleOnLangAction`（默认 `true`，点击 Misayos 抽屉语言图标按 `en → zh-CN → ja-JP` 循环）实时切换，并导出 `BOCCHI_LOCALE_LABELS` 与 `getNextBocchiLocale`。
- **Misayos 右侧抽屉双触发（`drawerTrigger?: MisayosDrawerTrigger`、`pinOnHover?: boolean`）**：
  - `'both'`（默认）：鼠标悬停箭头或抽屉区自动展开；自 `v2.0.3` 起 `pinOnHover` 默认为 `true`，悬停展开后即自动固定打开（箭头圆点变为 `#FC67A7` 粉色），点击箭头或外部暗色遮罩可立即收起且不会误触 Hover 重开（传入 `pinOnHover: false` 可恢复移出自动收起）；触屏指针自动忽略 Hover。
  - `'hover'` / `'click'`：限定仅悬停或仅点击触发。
- **预览页 URL 参数**：
  - 支持 `?scene=misayos|poulsen`、`?lang=en|zh-CN|ja-JP`、`?drawer=both|hover|click`、`?splash=0|1`、`?splashProgress=0.68`。

## 6. 从 `v1.x` 升级至 `v2.0.0+`

- `v2.0.0` 彻底移除了非上游风格的旧版暗色后台/登录页（`createSplashCurtain`、`createLoginStageController`、`createParallaxController`、`shell.css`、`login-stage.css`、`element-plus.css` 及 `.vue` SFC）。
- 请统一迁移至 `createBocchiShowcase`（或组合使用 `createBocchiSplash` + `createMisayosStage` / `createPoulsenStage`）。
