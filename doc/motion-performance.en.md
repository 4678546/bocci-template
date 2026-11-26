# High-FPS Motion & GPU Parallax Guide

**English** | [简体中文](./motion-performance.zh-CN.md) | [日本語](./motion-performance.ja-JP.md)

To maintain smooth 60fps+ / 144Hz frame rates across integrated GPUs, 4K displays, and high-refresh monitors, this kit systematically eliminates common browser compositing bottlenecks.

---

## 1. Four Bottlenecks & Optimizations

| Area | Original Bottleneck | Kit Solution | Performance Gain |
| :--- | :--- | :--- | :--- |
| **Login Card** | `backdrop-filter: blur(22px)` over a horizontally translating `18vw` character layer | **Specular dark-violet gradient glass** (`inset 0 1px 0` top highlight) + delayed `visibility: hidden` | 100% pure texture GPU compositing on show/hide transitions |
| **Background Orbs** | Infinite `filter: blur(74px)` animations | Pre-softened `radial-gradient(circle, ...)` fills | Zero real-time large-radius Gaussian blur fill-rate cost |
| **Character Shadow** | Full-viewport transparent PNG with `filter: drop-shadow(...)` | Static elliptical ground shadow `.bocchi-character-shadow` + `decoding="async"` | Eliminates per-pixel alpha-contour blur recomputation |
| **Pointer Parallax** | `mousemove` calling `getBoundingClientRect()` & triggering framework re-renders | Cached stage size on `mounted`/`resize`; `createParallaxController` uses `rAF` + **Lerp (`0.12`)** directly on `translate3d` | **Zero framework re-renders**; auto-stops when idle (0% CPU) |

---

## 2. How `rAF` + Lerp Parallax Works ([src/motion/parallax.ts](../src/motion/parallax.ts))

1. **Zero Layout Thrashing**: Measures stage dimensions only on mount and passive `resize`; `mousemove` performs pure arithmetic normalization `[-1, 1]`.
2. **Independent Depth Layers**: Backdrop panel (`maxX: -10, maxY: -8`) and foreground character (`maxX: -22, maxY: -14`) animate independently from the outer `.bocchi-magazine-art-wrap` showcase shift (`translate3d(18vw, 0, 0)`), keeping pointer parallax smooth even while toggling the login card.
3. **Idle Auto-Sleep**: Once `|target - current| < 0.001`, values snap and `requestAnimationFrame` terminates automatically (zero idle CPU/GPU usage).
4. **Accessibility**: Respects `@media (prefers-reduced-motion: reduce)` in CSS and `prefersReducedMotion()` in TypeScript.

---

## 3. Acknowledgments

Opening sprite runner and magazine motion inspiration are credited to **[github.com/baier233/bocchi-template-1.21.5](https://github.com/baier233/bocchi-template-1.21.5)**.
