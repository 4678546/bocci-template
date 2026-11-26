# 高帧率动效与 GPU 视差优化指南

[English](./motion-performance.en.md) | **简体中文** | [日本語](./motion-performance.ja-JP.md)

为了在集成显卡、4K 高分屏及 144Hz 高刷屏幕上都能稳定跑满帧率，本套件对早期的动态背景与登录卡片显隐交互进行了系统性的渲染管线治理。

---

## 1. 四大性能瓶颈与优化对比

| 问题模块 | 原始高开销写法 | 本套件高帧率解法 | 帧率收益 |
| :--- | :--- | :--- | :--- |
| **登录卡片背景** | `backdrop-filter: blur(22px)` 叠加背后人物横向平移 `18vw` | **方案 B：暗紫双层高光渐变玻璃**（`inset 0 1px 0` 高光描边），隐藏时配合延迟 `visibility: hidden` | 显隐切换 100% 走纯纹理 GPU 合成，零大半径卷积采样 |
| **背景氛围光球** | `filter: blur(74px)` 持续无限平移动画 | 改用预柔化 `radial-gradient(circle, ...)`，零实时模糊滤镜 | 消除大尺寸实时高斯模糊 GPU 填充率开销 |
| **人物立绘投影** | 全屏透明 PNG 挂 `filter: drop-shadow(...)` | 移除逐像素透明通道阴影，改用脚底轻量静态椭圆投影 `.bocchi-character-shadow` + `decoding="async"` | 人物视差/移动期间不重算透明轮廓模糊 |
| **鼠标人物视差** | `mousemove` 调 `getBoundingClientRect()` 并更新框架响应式变量 | 仅在 `mounted` / `resize` 缓存尺寸；`createParallaxController` 在 `rAF` 中用 **Lerp 阻尼（`0.12`）** 直接写 `translate3d(...)` | 鼠标移动期间 **零框架重渲染**，静止到位后自动停帧（0 CPU） |

---

## 2. `rAF` + Lerp 视差核心原理（[src/motion/parallax.ts](../src/motion/parallax.ts)）

1. **零强制回流**：初始化与 `window.resize`（`passive: true`）时缓存舞台宽高，鼠标移动事件只做纯算术归一化 `[-1, 1]`。
2. **分层景深**：背景粉色杂志色块（`maxX: -10, maxY: -8`）与前景人物立绘（`maxX: -22, maxY: -14`）挂载到不同景深层，外层 `.bocchi-magazine-art-wrap` 单独负责壁纸欣赏态的 `translate3d(18vw, 0, 0)` 平移，互不打架。
3. **空闲自动休眠**：当 `|target - current| < 0.001` 时自动吸附目标值并停止 `requestAnimationFrame` 循环，静止停留页面时 CPU 占用归零。
4. **无障碍兼容**：在 CSS `@media (prefers-reduced-motion: reduce)` 与 TypeScript `prefersReducedMotion()` 中均支持自动降级关闭动画与视差。

---

## 3. 致谢

开场加载精灵动画与杂志风视差灵感致谢上游项目 **[github.com/baier233/bocchi-template-1.21.5](https://github.com/baier233/bocchi-template-1.21.5)**。
