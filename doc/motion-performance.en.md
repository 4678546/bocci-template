# Chained Bezier Motion & Canvas Pipeline (`v2.0.4`)

**English** | [简体中文](./motion-performance.zh-CN.md) | [日本語](./motion-performance.ja-JP.md)

`bocchi-misayos-ui@2.0.4` reproduces the exact animation architecture of **[`baier233/bocchi-template-1.21.5`](https://github.com/baier233/bocchi-template-1.21.5)** in pure TypeScript + Canvas 2D.

## 1. Chained `BezierAnimation` Timeline

- **`BezierControlPoints`**: All 26+ upstream cubic-bezier presets (`EASE_IN_OUT`, `CUBIC_OUT`, `CIRC_OUT`, `BACK_OUT`, etc.) solved via an 11-sample lookup table + Newton-Raphson + bisection fallback.
- **Progress-Chained Triggers**: `animA.then(animB, 0.4)` starts `animB` automatically once `animA` reaches 40% progress — matching `MainMenuMisayosScreen` and `MainMenuScreen` (Poulsen) frame-for-frame.
- **Nearest-Edge Fly-In (`calculateStartPosition`)**: Computes whether an element enters from the left, right, top, or bottom viewport edge (+`50` logical px offset).

## 2. High-FPS Rendering Optimizations

- **`SplashUI` `destination-out` Cutout**: Renders the rounded progress bar into an offscreen mask canvas and cuts out the 20-frame running `bocchi_loading.png` sprite via `globalCompositeOperation = 'destination-out'`, followed by `cubic-bezier(0.9, 0, 0.1, 1)` shared-element `logo.png` flight.
- **Pre-Baked Offscreen Canvases**:
  - `createDilatedTintCanvas`: Pre-bakes the 8-direction dilated pure-white sticker outline and dark silhouette shadow of `bocchi.png` once on load (zero per-frame blur filter cost).
  - `createVinylCanvas`: Pre-bakes the procedural vinyl record (`AlbumRenderer`), rotating at 60–144Hz with a single `drawImage`.
- **Two-Canvas GPU Blur Handoff**: `Misayos` separates the stage canvas from the interactive drawer canvas (`uiCanvas`), applying hardware-composited `filter: blur(...)` + `scale(1.05)` to `stageCanvas` only while the drawer expands.

## 3. Splash Asset Preloading & Mobile Page Optimization

- **Full-Asset Preloading & Ready Gate (`preloadBocchiAssets`)**: During `SplashUI`, all 6 static textures are downloaded and decoded (`img.decode()`), `document.fonts.ready` is awaited with a timeout fallback, and offscreen sticker/vinyl canvases are pre-baked and cached (`getCachedBocchiImage`). `SplashUI` blocks early clicks or key presses (`waitingForInput`) until loading completes at 100%, ensuring zero-flash stage transitions.
- **Mobile Portrait, Ultrawide & Cutout-Safe Layout (`computeStageViewport`)**: Reads `env(safe-area-inset-*)` (`readSafeAreaInsets`) to avoid notches and camera cutouts while keeping backgrounds full-bleed. Portrait viewports (`aspect < 1.15`) switch `Misayos` and `Poulsen` to dedicated vertical magazine compositions; ultrawide mobile landscape (`aspect > 2.15`) frames a `2.1` safe-zone with native side-wing accents; compact screens scale the `Misayos` drawer for touch, paired with a `100dvh` collapsible mobile dock in `demo/preview.html`.
