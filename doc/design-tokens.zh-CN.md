# 设计令牌与上游色板规范（`v2.0.0`）

[English](./design-tokens.en.md) | **简体中文** | [日本語](./design-tokens.ja-JP.md)

`bocchi-misayos-ui@2.0.0` 的色板常量与 CSS 变量与上游仓库 **[`baier233/bocchi-template-1.21.5`](https://github.com/baier233/bocchi-template-1.21.5)** 保持 1:1 一致。

## 1. 上游场景精确色板（`BOCCHI_UPSTREAM_PALETTE`）

| 令牌 | 色值 | 对应舞台元素 |
| :--- | :--- | :--- |
| `splashBg` | `#1F1F1F` | `SplashUI` 纯灰深色背景 |
| `misayosBgTop` / `misayosBgBottom` | `#07021C` → `#492F49` | `Misayos` 纵向背景渐变 |
| `misayosBlock1Lower` / `misayosBlock1Upper` | `#FC67A7` / `#FB85AE` | `Misayos` 顶边齐平双色 `block1` |
| `misayosBlock3Start` / `misayosBlock3End` | `#F69DB2` → `#FF78BB` | `Misayos` 对角渐变 `block3` |
| `misayosDrawerBorder` / `misayosDrawerBody` / `misayosDrawerInk` | `#FFFFFF` / `#F5F5F5` / `#353535` | `Misayos` 右侧抽屉边框、底色与文字 |
| `misayosButtonHover` | `#FBA0BE` | `Misayos` 抽屉按钮悬停高亮粉 |
| `poulsenBgWhite` / `poulsenBandPink` / `poulsenBandLilac` | `#FFFFFF` / `#F567B4` / `#F198D3` | `Poulsen` 三分栏白粉波普背景 |
| `poulsenInkPink` / `poulsenInkLightPink` | `#E95A9F` / `#FF86C0` | `Poulsen` 巨型字母与装饰方块 |
| `poulsenCircleRed` / `poulsenCircleMagenta` / `poulsenCircleSoft` | `#F24949` / `#E5439B` / `#FF90C5` | `Poulsen` 左上角三色圆点 |

## 2. 结束乐队四色与 CSS 变量注入

```ts
import {
  BOCCHI_UPSTREAM_PALETTE,
  BOCCHI_PALETTE,
  KESSOKU_BAND_COLORS,
  applyBocchiTokens
} from 'bocchi-misayos-ui'

applyBocchiTokens()
```

- `KESSOKU_BAND_COLORS`：`bocchiPink`（`#fc67a7`）、`nijikaYellow`（`#facc15`）、`ryoBlue`（`#38bdf8`）、`kitaRose`（`#fb7185`）、`healthyEmerald`（`#34d399`）。
- CSS 样式入口：`import 'bocchi-misayos-ui/styles'`（或 `bocchi-misayos-ui/styles/tokens.css`）。
