# Design Tokens & Gotoh Hitori Palette

**English** | [简体中文](./design-tokens.zh-CN.md) | [日本語](./design-tokens.ja-JP.md)

Visual tokens are centralized in CSS `:root` custom properties ([src/styles/tokens.css](../src/styles/tokens.css)) and strictly typed TypeScript constants ([src/tokens/palette.ts](../src/tokens/palette.ts)), serving both DOM styling and ECharts / Canvas rendering.

---

## 1. Gotoh Hitori & Kessoku Band Palette

| Role | CSS Variable | TypeScript Constant | Value |
| :--- | :--- | :--- | :--- |
| Bocchi Pink (Primary) | `--bocchi-primary` | `BOCCHI_PALETTE.primary` | `#fc67a7` |
| Bocchi Pink Hover | `--bocchi-primary-hover` | `BOCCHI_PALETTE.primaryHover` | `#ff85b3` |
| Light Pink Highlight | `--bocchi-primary-light` | `BOCCHI_PALETTE.primaryLight` | `#fba0be` |
| Pink Accent Text | `--bocchi-primary-text` | `BOCCHI_PALETTE.primaryText` | `#ffd0e4` |
| Hair Cube Yellow | `--bocchi-cube-yellow` | `BOCCHI_PALETTE.cubeYellow` | `#facc15` |
| Hair Cube Blue | `--bocchi-cube-blue` | `BOCCHI_PALETTE.cubeBlue` | `#38bdf8` |
| Guitar Case Dark Base | `--bocchi-bg-app` | `BOCCHI_PALETTE.bgApp` | `#0c081a` |
| Stage Gradient | `--bocchi-bg-gradient` | `BOCCHI_GRADIENTS.stageBg` | `155deg, #0c081a -> #1c1232 -> #3a1d40 -> #522d4c` |

### Kessoku Band 4-Color Semantic Tokens (`KESSOKU_BAND_COLORS`)

- **Bocchi Pink (`bocchiPink`)**: `#fc67a7` — Primary actions, primary chart series
- **Nijika Yellow (`nijikaYellow`)**: `#facc15` — Warning states, secondary comparison series
- **Ryo Blue (`ryoBlue`)**: `#38bdf8` — Info states, vector/cache series
- **Kita Rose (`kitaRose`)**: `#fb7185` — Danger states, alert waterlines
- **Healthy Emerald (`healthyEmerald`)**: `#34d399` — Healthy probes & online status

---

## 2. TypeScript Runtime Token Utilities

```ts
import {
  BOCCHI_PALETTE,
  KESSOKU_BAND_COLORS,
  applyBocchiTokens,
  getCssVar,
  toCssVarRef
} from 'bocchi-misayos-ui'

// 1. Programmatically inject --bocchi-* variables into :root (with optional overrides)
applyBocchiTokens({
  '--bocchi-primary': '#fc67a7'
})

// 2. Read resolved colors for ECharts / Canvas
const primaryColor = getCssVar('--bocchi-primary') || BOCCHI_PALETTE.primary
const refString = toCssVarRef('--bocchi-cube-blue') // "var(--bocchi-cube-blue)"
```

---

## 3. Acknowledgments

Color palette and magazine badge inspiration are credited to the upstream project **[github.com/baier233/bocchi-template-1.21.5](https://github.com/baier233/bocchi-template-1.21.5)**.
