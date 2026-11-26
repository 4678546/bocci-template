# 设计令牌与后藤一里特征色规范

[English](./design-tokens.en.md) | **简体中文** | [日本語](./design-tokens.ja-JP.md)

本套件的视觉真值统一收口在 CSS `:root` 变量（[src/styles/tokens.css](../src/styles/tokens.css)）与严格类型化的 TypeScript 常量（[src/tokens/palette.ts](../src/tokens/palette.ts)）中，同时服务于 DOM 样式与 ECharts / Canvas 渲染。

---

## 1. 后藤一里特征色与结束乐队色板

| 语义角色 | CSS 变量 | TypeScript 常量 | 色值 |
| :--- | :--- | :--- | :--- |
| 波奇粉主色 | `--bocchi-primary` | `BOCCHI_PALETTE.primary` | `#fc67a7` |
| 波奇粉悬浮态 | `--bocchi-primary-hover` | `BOCCHI_PALETTE.primaryHover` | `#ff85b3` |
| 浅粉高光 | `--bocchi-primary-light` | `BOCCHI_PALETTE.primaryLight` | `#fba0be` |
| 粉雾文字强调 | `--bocchi-primary-text` | `BOCCHI_PALETTE.primaryText` | `#ffd0e4` |
| 刘海黄色方块发饰 | `--bocchi-cube-yellow` | `BOCCHI_PALETTE.cubeYellow` | `#facc15` |
| 刘海蓝色方块发饰 | `--bocchi-cube-blue` | `BOCCHI_PALETTE.cubeBlue` | `#38bdf8` |
| 暗紫吉他包底色 | `--bocchi-bg-app` | `BOCCHI_PALETTE.bgApp` | `#0c081a` |
| 舞台渐变背景 | `--bocchi-bg-gradient` | `BOCCHI_GRADIENTS.stageBg` | `155deg, #0c081a -> #1c1232 -> #3a1d40 -> #522d4c` |

### 结束乐队四色状态令牌（`KESSOKU_BAND_COLORS`）

- **波奇粉（`bocchiPink`）**：`#fc67a7` — 主交互、主数据曲线
- **虹夏黄（`nijikaYellow`）**：`#facc15` — 警告态、次级对比系列
- **凉蓝（`ryoBlue`）**：`#38bdf8` — 信息态、向量/缓存系列
- **喜多红（`kitaRose`）**：`#fb7185` — 危险态、告警水位线
- **健康绿（`healthyEmerald`）**：`#34d399` — 在线探针与健康状态

---

## 2. TypeScript 运行时令牌工具

```ts
import {
  BOCCHI_PALETTE,
  KESSOKU_BAND_COLORS,
  applyBocchiTokens,
  getCssVar,
  toCssVarRef
} from 'bocchi-misayos-ui'

// 1. 以编程方式注入全部 --bocchi-* 变量（支持局部覆盖）
applyBocchiTokens({
  '--bocchi-primary': '#fc67a7'
})

// 2. 在 ECharts / Canvas 中读取计算后的颜色真值
const primaryColor = getCssVar('--bocchi-primary') || BOCCHI_PALETTE.primary
const refString = toCssVarRef('--bocchi-cube-blue') // "var(--bocchi-cube-blue)"
```

---

## 3. 致谢

视觉色板与杂志风徽章设计灵感致谢上游项目 **[github.com/baier233/bocchi-template-1.21.5](https://github.com/baier233/bocchi-template-1.21.5)**。
