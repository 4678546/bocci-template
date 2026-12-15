# Bocchi Misayos UI (`v2.0.4`)

[English](../README.md) | **简体中文** | [日本語](./README.ja.md)

[![在线预览](https://img.shields.io/badge/Live_Demo-Bocchi_Preview-fc67a7?style=for-the-badge)](https://4678546.github.io/bocci-template/demo/preview.html)
[![npm version](https://img.shields.io/npm/v/bocchi-misayos-ui?style=for-the-badge&color=38bdf8)](https://www.npmjs.com/package/bocchi-misayos-ui)
[![CI](https://img.shields.io/github/actions/workflow/status/4678546/bocci-template/ci.yml?branch=main&style=for-the-badge&label=CI)](https://github.com/4678546/bocci-template/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-facc15?style=for-the-badge)](../LICENSE)

基于 **100% 纯 TypeScript + Canvas 2D** 构建的高帧率 UI 与链式贝塞尔动效引擎，**与上游仓库 [`baier233/bocchi-template-1.21.5`](https://github.com/baier233/bocchi-template-1.21.5) 保持 1:1 视觉与动效一致**（完整复刻 `SplashUI` + `MainMenuMisayosScreen` + `MainMenuScreen` Poulsen），并内置开箱即用的 **Vue 3** 与 **React 18/19** 纯 TS 预接入层。

> **v2.0.0 上游一致版 & 纯 TypeScript 架构说明**
> `v2.0.0` 已彻底移除早期非上游风格的暗色后台/登录页样式与 `.vue` SFC 依赖。核心引擎、Vue 3 适配层（`bocchi-misayos-ui/vue`）与 React 18/19 适配层（`bocchi-misayos-ui/react`）全部由 **严格模式 TypeScript** 编译为标准 ESM `.js` + `.d.ts`，**零框架运行时依赖**，下游无需 `.vue` 或 `.tsx` 编译插件即可直接导入。
>
> **v2.0.4 移动端页面优化 & 静态资源预加载**
> - **移动端适配优化**：竖屏专属杂志构图、超宽横屏（`> 2.15:1`）原生风格左右侧翼延伸、`env(safe-area-inset-*)` 异形屏/挖孔避让、触控放大抽屉及可折叠移动端预览底栏（`100dvh`）。
> - **资源预加载与就绪门禁**：`SplashUI` 在开屏加载期间并行下载并解码全部 6 张静态纹理、等待字体就绪并预烘焙离屏画布（`preloadBocchiAssets`），加载未达 100% 前禁止点击/按键跳过，进入主舞台零闪烁。

---

## 实机预览（直接截取自最新浏览器渲染）

![Bocchi Misayos UI — Misayos 主舞台](./assets/image.jpg)

> 在线交互预览：**[打开在线 Demo](https://4678546.github.io/bocci-template/demo/preview.html)**（`SplashUI` 开屏 → `Misayos` / `Poulsen`）。本地开发运行 `npm run build && npm run preview` 后访问 `http://127.0.0.1:4173/demo/preview.html`。

| `SplashUI` 加载进度条（`destination-out` 挖空） | `Misayos` 主舞台（静止态） |
| :---: | :---: |
| ![SplashUI 加载进度条](./assets/preview-splash.jpg) | ![Misayos 主舞台静止态](./assets/image.jpg) |
| **`Misayos` 抽屉展开（联动景深模糊 + 1.05× 缩放）** | **`Poulsen` 白粉波普杂志舞台** |
| ![Misayos 抽屉展开态](./assets/preview-misayos-drawer.jpg) | ![Poulsen 杂志舞台](./assets/preview-poulsen.jpg) |

---

## 核心特性（与上游仓库动效 1:1 一致）

- **`SplashUI` 开屏与共享元素转场（`createBocchiSplash`）**：`#1F1F1F` 深灰底、`destination-out` 精灵挖空圆角进度条（20 帧奔跑 `bocchi_loading.png`），同步预加载全部 6 张静态纹理、Web 字体与离屏烘焙缓存（`preloadBocchiAssets`）并启用严格就绪门禁（100% 加载完毕前屏蔽点击/按键跳过），发光呼吸 `TAP TO START`，点击后 `logo.png` 沿 `cubic-bezier(0.9, 0, 0.1, 1)` 无缝飞入主菜单左上角。
- **`Misayos` 杂志主舞台（`createMisayosStage`）**：`#07021C → #492F49` 纵向渐变、顶边齐平双色 `block1`、带投影与 7% `bocchi.png` 水印的渐变 `block3`、动态斜向虚线与局部收紧 48° 百叶窗（间距 `7 → 2`）、`SOCIAL  PHOBIA` + `BOCCHI / THE ROCK!` 海报排版、实时旋转黑胶唱片（`AlbumRenderer`）、纯白扩张贴纸描边与脚底支点呼吸立绘、9 颗二次贝塞尔方块，以及右侧 `#F5F5F5` 白灰抽屉（**同时支持悬停展开与点击固定**，`drawerTrigger: 'both' | 'hover' | 'click'`，固定时圆点呈 `#FC67A7` 粉色，支持点击外部遮罩收起，并联动背景高斯模糊 + `1.05×` 缩放）。
- **`Poulsen` 白粉波普杂志舞台（`createPoulsenStage`）**：`#FFFFFF` / `#F567B4` / `#F198D3` 三色构图、18% 镜像 `gotoh.png` 背景、巨型 `HITORI` / `GOTO` 排版、日文注音 `後藤 ひとり`、`“ギターヒーロー”`、`FEBRUARY 21` 档案卡、双白框剧照（`gotoh_image_1/2.png`）与 5×8 渐隐点阵。
- **中日英三语切换与主视觉保护（`en` / `zh-CN` / `ja-JP`）**：默认锁定 `BOCCHI / THE ROCK!`、`HITORI / GOTO` 等 1:1 上游海报图形字；抽屉菜单、Poulsen 按钮、`SplashUI` 提示语（`TAP TO START` / `点击任意处开始` / `タップして開始`）及预览栏支持通过 `locale`、`setLocale()` 或抽屉语言图标实时切换。
- **移动端竖屏、超宽横屏与异形屏安全区适配（`computeStageViewport`）**：自动读取 `env(safe-area-inset-*)`（`readSafeAreaInsets`）避让挖孔/刘海；手机竖屏切换专属杂志构图、超宽横屏补全原生风格侧翼延伸、移动端抽屉自动放大并避让右侧安全区，预览页支持 `100dvh` 与可折叠控制栏。
- **链式贝塞尔时间轴（`BezierAnimation`）**：完整移植 26+ 上游缓动预设（`BezierControlPoints`）、`.then(next, triggerProgress)` 进度链式触发、`BreathingUtil` 与最近边缘飞入计算（`calculateStartPosition`）。
- **纯 TS Vue 3 & React 18/19 预接入层**：提供可直接挂载的组件（`BocchiShowcase`、`BocchiMisayosStage`、`BocchiPoulsenStage`、`BocchiSplash`、`BocchiHairCubes`）、Hooks/Composables（`useBocchiStage`）及 `BocchiUIPlugin`。

---

## 架构与导出清单

| 导入路径 | 源码位置 | 框架依赖 | 用途 |
| :--- | :--- | :--- | :--- |
| `bocchi-misayos-ui` | [src/index.ts](../src/index.ts) | **无（纯 TS）** | `createBocchiShowcase`、`createBocchiSplash`、`createMisayosStage`、`createPoulsenStage`、`BezierAnimation`、几何/图标/令牌/i18n |
| `bocchi-misayos-ui/vue` | [adapters/vue/index.ts](../adapters/vue/index.ts) | 可选 Vue 3.4+ | 纯 TS `BocchiShowcase`、`BocchiMisayosStage`、`BocchiPoulsenStage`、`BocchiSplash`、`BocchiUIPlugin`、`useBocchiStage` |
| `bocchi-misayos-ui/react` | [adapters/react/index.ts](../adapters/react/index.ts) | 可选 React 18/19 | 纯 TS `BocchiShowcase`、`BocchiMisayosStage`、`BocchiPoulsenStage`、`BocchiSplash`（`forwardRef`）、`useBocchiStage` |
| `bocchi-misayos-ui/styles` | [src/styles/index.css](../src/styles/index.css) | **无（纯 CSS）** | `:root` `--bocchi-*` 令牌、滚动条、`.bocchi-hair-cubes`、`.bocchi-stage-host` |
| `bocchi-misayos-ui/styles/tokens.css` | [src/styles/tokens.css](../src/styles/tokens.css) | **无（纯 CSS）** | 独立 CSS 变量令牌表 |

---

## 详细文档导航（`doc/`）

| 文档 | 说明 |
| :--- | :--- |
| [设计令牌与上游色板规范](./design-tokens.zh-CN.md) | `BOCCHI_UPSTREAM_PALETTE`、结束乐队四色与 CSS 变量工具 |
| [链式贝塞尔动效与渲染管线](./motion-performance.zh-CN.md) | 1:1 `BezierAnimation` 时间轴、`destination-out` 遮罩与离屏烘焙 |
| [多框架预接入与 API 手册](./usage-integration.zh-CN.md) | Pure TS / Vue 3 / React 18/19 接入、素材同步与 v1 → v2 迁移 |

---

## 快速上手

### 1. 安装与同步上游素材（CC0-1.0）

```bash
npm install bocchi-misayos-ui

# 一键拉取 bocchi.png, bocchi_loading.png, gotoh.png, gotoh_image_1/2.png, logo.png
npx bocchi-sync-assets ./public/bocchi
```

### 2. 纯 TypeScript / 原生 DOM

```ts
import { createBocchiShowcase } from 'bocchi-misayos-ui'

const showcase = createBocchiShowcase({
  container: document.getElementById('app')!,
  initialScene: 'misayos', // 或 'poulsen'
  locale: 'zh-CN', // 'en' | 'zh-CN' | 'ja-JP'
  showSplash: true,
  assets: { baseUrl: '/bocchi' },
  misayosOptions: { drawerTrigger: 'both', pinOnHover: true }, // 'both' | 'hover' | 'click'
  onAction: (id, item, scene) => console.log(scene, id, item)
})
showcase.mount()
```

### 3. Vue 3 & React 18/19 预接入（纯 TS 产物，免 SFC/JSX 配置）

```ts
// Vue 3
import { BocchiUIPlugin, BocchiShowcase } from 'bocchi-misayos-ui/vue'
// app.use(BocchiUIPlugin) -> <BocchiShowcase scene="misayos" :show-splash="true" />

// React 18/19
import { BocchiShowcase } from 'bocchi-misayos-ui/react'
// <BocchiShowcase scene="misayos" showSplash assets={{ baseUrl: '/bocchi' }} />
```

完整 API 示例请参阅 [多框架预接入与 API 手册](./usage-integration.zh-CN.md)。

---

## 致谢（Acknowledgments）

- 画面构图、链式三次贝塞尔时间轴、局部 48° 百叶窗、加载精灵动画、SVG 图标及角色立绘均 **1:1 移植致谢上游仓库 [github.com/baier233/bocchi-template-1.21.5](https://github.com/baier233/bocchi-template-1.21.5)**。
- 纹理素材（`bocchi.png`、`bocchi_loading.png`、`gotoh.png`、`gotoh_image_1.png`、`gotoh_image_2.png`、`logo.png`）遵循上游 **CC0-1.0** 协议；本库代码与样式文件基于 **MIT License**（[LICENSE](../LICENSE)）开源。
