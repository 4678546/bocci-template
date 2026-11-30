# 多框架集成与 TypeScript API 手册

[English](./usage-integration.en.md) | **简体中文** | [日本語](./usage-integration.ja-JP.md)

本套件符合 **严格 TypeScript（ES2022 + ESM + Bundler 模块解析）** 主流工程规范：核心包 `bocchi-misayos-ui` 零外部运行时依赖，同时提供 React、Vue 3 与 Element Plus 可选子路径适配。

---

## 1. 纯 TypeScript / 原生 DOM 集成

> 核心入口 `bocchi-misayos-ui` **100% 脱离 Vue 与 React 独立运行**，零外部运行时依赖。无论是 Vite、esbuild、Webpack、Rollup，还是 Svelte、Astro、纯原生 TS / HTML 项目，都可以直接引入使用，无需安装任何 UI 框架。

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
    if (btn) btn.textContent = hidden ? '显示登录' : '隐藏登录'
  }
})
stage.mount()
```

### 纯 TypeScript 核心 API 速查

| 导出符号 | 所属模块 | 作用 |
| :--- | :--- | :--- |
| `BOCCHI_PALETTE`、`BOCCHI_GRADIENTS`、`KESSOKU_BAND_COLORS`、`BOCCHI_CSS_VARS` | [src/tokens/palette.ts](../src/tokens/palette.ts) | 强类型配色、渐变与 CSS 变量常量 |
| `applyBocchiTokens`、`getCssVar`、`toCssVarRef` | [src/tokens/cssVars.ts](../src/tokens/cssVars.ts) | 运行时注入/读取 `--bocchi-*` CSS 变量（兼容 SSR） |
| `createParallaxController`、`prefersReducedMotion` | [src/motion/parallax.ts](../src/motion/parallax.ts) | 零重排 `rAF` + Lerp GPU 视差引擎（静止自动停帧） |
| `createSplashCurtain` | [src/motion/splashController.ts](../src/motion/splashController.ts) | 纯 DOM 开屏幕布控制器（含精灵图跑条与点击/按键跳过） |
| `triggerBocchiSplashReplay`、`onBocchiSplashFinished` | [src/motion/splashEvents.ts](../src/motion/splashEvents.ts) | 基于 `window` 自定义事件的开屏重放与完成监听工具 |
| `createLoginStageController` | [src/motion/loginStageController.ts](../src/motion/loginStageController.ts) | 编排杂志人物舞台视差、延迟自动显隐与开场动画重放 |
| `BOCCHI_I18N_MESSAGES`、`getBocchiMessages`、`resolveBocchiLocale` | [src/i18n/messages.ts](../src/i18n/messages.ts) | 内置中/日/英三语字典（`en` / `zh-CN` / `ja-JP`）与语言解析器 |

---

## 2. 可选适配：React / Next.js（`bocchi-misayos-ui/react`）

> `package.json` 已将 `react` 标记为 `optional: true`，仅在使用 React 18/19 时按需引入。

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
          <input className="bocchi-input" placeholder="用户名" />
          <button className="bocchi-btn bocchi-btn-primary">立即登录</button>
        </div>
      </div>
    </div>
  )
}
```

---

## 3. 可选适配：Vue 3 与 Element Plus（`bocchi-misayos-ui/vue`）

> `package.json` 已将 `vue` 标记为 `optional: true`，仅在使用 Vue 3.4+ 时按需引入。

```ts
import 'bocchi-misayos-ui/styles'
import 'bocchi-misayos-ui/styles/element-plus.css' // 若项目使用 Element Plus
```

```vue
<script setup lang="ts">
import { BocchiSplashCurtain, BocchiLoginStage, BocchiHairCubes } from 'bocchi-misayos-ui/vue'
</script>

<template>
  <BocchiSplashCurtain />
  <BocchiLoginStage character-src="/bocchi/bocchi.png">
    <BocchiHairCubes />
    <input class="bocchi-input" placeholder="用户名" />
    <button class="bocchi-btn bocchi-btn-primary">立即登录</button>
  </BocchiLoginStage>
</template>
```

---

## 4. 素材同步、本地预览与上游致谢

运行内置 CLI（或仓库脚本）即可将配套立绘与加载精灵图拉取到本地静态资源目录：

```bash
npx bocchi-sync-assets ./public/bocchi
# 或在源码仓库内执行：
node scripts/sync-bocchi-assets.mjs ./public/bocchi
```

可直接双击 [demo/preview.html](../demo/preview.html) 进行免构建交互预览。

- 再次感谢上游开源仓库 **[github.com/baier233/bocchi-template-1.21.5](https://github.com/baier233/bocchi-template-1.21.5)** 提供角色立绘与加载精灵图素材（**CC0-1.0**）。
- 本套件 TypeScript 源码与 CSS 样式遵循 **MIT License**。
