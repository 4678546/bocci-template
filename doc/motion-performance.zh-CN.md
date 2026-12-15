# 链式贝塞尔动效与渲染管线（`v2.0.4`）

[English](./motion-performance.en.md) | **简体中文** | [日本語](./motion-performance.ja-JP.md)

`bocchi-misayos-ui@2.0.4` 在纯 TypeScript + Canvas 2D 中 1:1 复刻了上游仓库 **[`baier233/bocchi-template-1.21.5`](https://github.com/baier233/bocchi-template-1.21.5)** 的全部动效管线。

## 1. 链式 `BezierAnimation` 时间轴

- **`BezierControlPoints`**：内置上游 26+ 三次贝塞尔缓动预设（`EASE_IN_OUT`、`CUBIC_OUT`、`CIRC_OUT`、`BACK_OUT` 等），采用 11 点采样表 + 牛顿迭代 + 二分回退精确求解。
- **进度链式触发**：通过 `animA.then(animB, 0.4)` 在 `animA` 进度达到 40% 时自动启动 `animB`，与上游 `MainMenuMisayosScreen` 和 `MainMenuScreen`（Poulsen）逐帧同步。
- **最近边缘飞入（`calculateStartPosition`）**：自动计算元素距视口四边的最短距离，并从最近边缘外 `50` 逻辑像素处滑入。

## 2. 高帧率渲染与离屏烘焙优化

- **`SplashUI` `destination-out` 精灵挖空**：在离屏遮罩画布上绘制圆角进度条后，使用 `globalCompositeOperation = 'destination-out'` 将 20 帧奔跑 `bocchi_loading.png` 重叠区域镂空，并在点击后通过 `cubic-bezier(0.9, 0, 0.1, 1)` 完成 `logo.png` 跨屏飞入主菜单。
- **离屏预烘焙（0 帧间滤镜开销）**：
  - `createDilatedTintCanvas`：加载时一次性烘焙 `bocchi.png` 的纯白扩张贴纸描边与暗色阴影剪影。
  - `createVinylCanvas`：一次性绘制黑胶唱片盘面、纹路、高光与裁切封面，帧循环内仅做单次旋转 `drawImage`。
- **双画布硬件合成景深**：`Misayos` 将舞台画布（`stageCanvas`）与右侧交互抽屉画布（`uiCanvas`）分离，抽屉展开时仅在 GPU 合成层触发 `filter: blur(...)` 与 `scale(1.05)`。

## 3. 开屏静态资源预加载与移动端页面优化

- **全量预加载与严格就绪门禁（`preloadBocchiAssets`）**：`SplashUI` 加载期间并行下载并解码（`img.decode()`）全部 6 张静态纹理、等待字体就绪（带超时兜底），同时预烘焙并缓存离屏贴纸描边与黑胶画布（`getCachedBocchiImage`）。在进度到达 100% 前屏蔽点击与按键跳过（`waitingForInput`），确保切入主舞台零闪烁。
- **移动端竖屏、超宽横屏与异形屏适配（`computeStageViewport`）**：通过 `readSafeAreaInsets` 读取 `env(safe-area-inset-*)`，在保持背景全铺无黑边的同时让操作元素避开挖孔/刘海；竖屏（`aspect < 1.15`）切换为专属杂志排版，超宽手机横屏（`aspect > 2.15`）锁定 `2.1` 安全区并补全原生风格左右侧翼，窄屏自动放大 `Misayos` 抽屉，预览页 `demo/preview.html` 适配 `100dvh` 与可折叠底栏。
