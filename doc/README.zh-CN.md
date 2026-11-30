# Bocchi Misayos UI

[English](../README.md) | **简体中文** | [日本語](./README.ja.md)

[![在线预览](https://img.shields.io/badge/Live_Demo-Bocchi_Preview-fc67a7?style=for-the-badge)](https://4678546.github.io/bocci-template/demo/preview.html?lang=zh-CN)
[![npm version](https://img.shields.io/npm/v/bocchi-misayos-ui?style=for-the-badge&color=38bdf8)](https://www.npmjs.com/package/bocchi-misayos-ui)
[![CI](https://img.shields.io/github/actions/workflow/status/4678546/bocci-template/ci.yml?branch=main&style=for-the-badge&label=CI)](https://github.com/4678546/bocci-template/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-facc15?style=for-the-badge)](../LICENSE)

基于《孤独摇滚！》**后藤一里（小孤独 / Bocchi）**特征色与 `bocchi-template` 杂志视觉风格打造的高帧率 UI 主题与动效库。

> **TypeScript & 现代主流开发规范声明**
> 本项目核心模块完全基于 **严格模式 TypeScript（ESM + 完整类型定义）** 编写，核心入口零框架运行时依赖，原生兼容 **Vite、React / Next.js、Vue 3、Svelte 以及纯原生 TypeScript / HTML 项目**，可直接通过 `npx tsc --noEmit` 严格类型校验，契合当前主流前端工程化开发标准。

---

## 预览截图（Preview）

![Bocchi Misayos UI 实机预览截图](./assets/image.jpg)

> 在线预览内置**杂志人物舞台**（`?scene=stage`）、**48° 百叶窗工作台与全量组件画廊**（[`?scene=shell`](https://4678546.github.io/bocci-template/demo/preview.html?lang=zh-CN&scene=shell)）及**开屏幕布动效**；也可本地直接双击 [demo/preview.html](../demo/preview.html)（`file://`）免构建体验。

---

## 核心特性

- **后藤一里特征色体系**：波奇粉（`#fc67a7` / `#ff85b3`）、刘海黄蓝方块发饰（`#facc15` / `#38bdf8`）与暗紫吉他包底色（`#0c081a -> #522d4c`），并内置结束乐队四色语义令牌。
- **开箱即用的框架无关 CSS 原语**：提供 `.bocchi-card`、`.bocchi-btn`、`.bocchi-input`、`.bocchi-pill`、`.bocchi-badge`、`.bocchi-tabs`、48° 斜切百叶窗外壳与杂志登录舞台样式。
- **高帧率（60fps+ / 144Hz）GPU 合成优化**：
  - 登录卡片采用暗紫高光渐变玻璃（移除运动层上的高开销 `backdrop-filter`），配合延迟 `visibility: hidden` 与 `contain: layout style`。
  - 使用预柔化 `radial-gradient` 光球与脚底静态椭圆投影替代全屏 `filter: blur(74px)` 及逐像素 PNG `drop-shadow`。
- **`rAF` + Lerp 阻尼视差引擎**：纯 TypeScript 控制器（`createParallaxController`、`createSplashCurtain`、`createLoginStageController`）脱离框架响应式，鼠标静止到位后自动停帧（0 CPU 占用）。
- **内置中日英三语支持（`en` / `zh-CN` / `ja-JP`）**：提供 `BOCCHI_I18N_MESSAGES`、`getBocchiMessages`、`resolveBocchiLocale` 纯 TS 语言包，并在 [demo/preview.html](../demo/preview.html) 内置 `EN | 中文 | 日本語` 实时切换器。
- **可选多框架子路径适配**：内置 `bocchi-misayos-ui/react`、`bocchi-misayos-ui/vue` 与可选 `bocchi-misayos-ui/styles/element-plus.css`。

---

## 架构分层：纯 TypeScript 核心 + 可选框架适配

核心入口 **完全脱离 Vue 与 React**（`package.json` 中 `peerDependenciesMeta` 已将 `vue` 与 `react` 均标记为 `optional: true`）。纯 TS、Vanilla DOM、Svelte 或 Astro 项目无需安装任何框架即可独立运行：

| 导入路径 | 源码位置 | 框架依赖 | 用途 |
| :--- | :--- | :--- | :--- |
| `bocchi-misayos-ui` | [src/index.ts](../src/index.ts) | **无（纯 TypeScript）** | 配色令牌、CSS 变量工具、GPU 视差、开屏幕布与舞台控制器 |
| `bocchi-misayos-ui/styles` | [src/styles/index.css](../src/styles/index.css) | **无（纯 CSS）** | CSS 变量、GPU 关键帧、通用 UI 原语、开屏幕布、外壳与人物舞台 |
| `bocchi-misayos-ui/react` | [adapters/react/index.ts](../adapters/react/index.ts) | 可选 React 18/19 | 封装 `createParallaxController` 的 `useBocchiParallax` Hook |
| `bocchi-misayos-ui/vue` | [adapters/vue/index.ts](../adapters/vue/index.ts) | 可选 Vue 3.4+ | `useBocchiParallax` 组合式函数与 `<Bocchi*>` SFC 组件 |
| `bocchi-misayos-ui/styles/element-plus.css` | [src/styles/element-plus.css](../src/styles/element-plus.css) | 可选 Element Plus | 暗夜波奇粉 `--el-*` 主题覆写 |

---

## 详细文档导航（`doc/`）

| 文档 | 说明 |
| :--- | :--- |
| [设计令牌与后藤一里特征色规范](./design-tokens.zh-CN.md) | `--bocchi-*` 变量、结束乐队四色与 TypeScript 令牌 API |
| [高帧率动效与 GPU 视差优化指南](./motion-performance.zh-CN.md) | 掉帧排查、方案 B 暗紫高光玻璃与 `rAF` Lerp 视差原理 |
| [多框架集成与 TypeScript API 手册](./usage-integration.zh-CN.md) | Pure TS / React / Vue 3 / Element Plus 接入与素材同步 |

---

## 快速上手

### 1. 安装与拉取素材（可选 CC0-1.0 立绘/精灵图）

```bash
npm install bocchi-misayos-ui

# 通过内置 CLI 一键拉取角色立绘与加载精灵图
npx bocchi-sync-assets ./public/bocchi
```

> 若从源码仓库本地开发，可执行 `npm run build` 生成 `dist/`（ESM + `.d.ts` + CSS），或直接用浏览器打开 [demo/preview.html](../demo/preview.html) 免构建预览。

### 2. 纯 TypeScript / 原生 DOM 接入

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

### 3. React / Vue 3 接入

- **React**：`import { useBocchiParallax } from 'bocchi-misayos-ui/react'`
- **Vue 3**：`import { BocchiSplashCurtain, BocchiLoginStage, BocchiHairCubes } from 'bocchi-misayos-ui/vue'`

完整示例请参阅 [多框架集成与 TypeScript API 手册](./usage-integration.zh-CN.md)。

---

## 样式导出清单

| 导出路径 | 说明 |
| :--- | :--- |
| `bocchi-misayos-ui/styles` | 通用完整包（`tokens` + `animations` + `components` + `splash` + `shell` + `login-stage`） |
| `bocchi-misayos-ui/styles/tokens.css` | `:root` `--bocchi-*` 配色/圆角/字体令牌、滚动条与 `.bocchi-hair-cubes` |
| `bocchi-misayos-ui/styles/animations.css` | 纯 GPU `translate3d` 关键帧与 `prefers-reduced-motion` |
| `bocchi-misayos-ui/styles/components.css` | 通用 `.bocchi-card`、`.bocchi-btn`、`.bocchi-input` 等 UI 原语 |
| `bocchi-misayos-ui/styles/splash.css` | 开场揭幕进度遮罩与精灵图跑条样式 |
| `bocchi-misayos-ui/styles/shell.css` | 48° 斜切百叶窗外壳、Navigation Rail 与右下角轻量立绘 |
| `bocchi-misayos-ui/styles/login-stage.css` | 杂志风全尺寸立绘舞台与高光渐变登录卡片 |
| `bocchi-misayos-ui/styles/element-plus.css` | 可选 Element Plus 暗夜波奇粉覆写样式 |

---

## 致谢（Acknowledgments）

- 本项目的杂志风排版灵感、斜切百叶窗视觉语言、加载精灵图及角色立绘素材均参考并致谢上游开源仓库 **[github.com/baier233/bocchi-template-1.21.5](https://github.com/baier233/bocchi-template-1.21.5)**。
- 角色与精灵图纹理素材（`bocchi.png`、`bocchi_loading.png` 等）遵循上游仓库的 **CC0-1.0** 协议；本项目代码与样式文件基于 **MIT License**（详见 [LICENSE](../LICENSE)）开源。
