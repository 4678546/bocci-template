# Design Tokens & Upstream Palette (`v2.0.0`)

**English** | [简体中文](./design-tokens.zh-CN.md) | [日本語](./design-tokens.ja-JP.md)

All palette constants and CSS variables in `bocchi-misayos-ui@2.0.0` match **[`baier233/bocchi-template-1.21.5`](https://github.com/baier233/bocchi-template-1.21.5)** 1:1.

## 1. Upstream Scene Palette (`BOCCHI_UPSTREAM_PALETTE`)

| Token | Hex | Stage Usage |
| :--- | :--- | :--- |
| `splashBg` | `#1F1F1F` | `SplashUI` solid backdrop |
| `misayosBgTop` / `misayosBgBottom` | `#07021C` → `#492F49` | `Misayos` vertical background gradient |
| `misayosBlock1Lower` / `misayosBlock1Upper` | `#FC67A7` / `#FB85AE` | `Misayos` dual-tone flush-top `block1` |
| `misayosBlock3Start` / `misayosBlock3End` | `#F69DB2` → `#FF78BB` | `Misayos` diagonal gradient `block3` |
| `misayosDrawerBorder` / `misayosDrawerBody` / `misayosDrawerInk` | `#FFFFFF` / `#F5F5F5` / `#353535` | `Misayos` right-edge drawer & typography |
| `misayosButtonHover` | `#FBA0BE` | `Misayos` drawer button hover fill & icon accent |
| `poulsenBgWhite` / `poulsenBandPink` / `poulsenBandLilac` | `#FFFFFF` / `#F567B4` / `#F198D3` | `Poulsen` tri-band magazine backdrop |
| `poulsenInkPink` / `poulsenInkLightPink` | `#E95A9F` / `#FF86C0` | `Poulsen` display typography & squares |
| `poulsenCircleRed` / `poulsenCircleMagenta` / `poulsenCircleSoft` | `#F24949` / `#E5439B` / `#FF90C5` | `Poulsen` top-left 3-circle indicator |

## 2. Kessoku Band & CSS Variables (`BOCCHI_PALETTE`, `KESSOKU_BAND_COLORS`)

```ts
import {
  BOCCHI_UPSTREAM_PALETTE,
  BOCCHI_PALETTE,
  KESSOKU_BAND_COLORS,
  applyBocchiTokens
} from 'bocchi-misayos-ui'

applyBocchiTokens()
```

- `KESSOKU_BAND_COLORS`: `bocchiPink` (`#fc67a7`), `nijikaYellow` (`#facc15`), `ryoBlue` (`#38bdf8`), `kitaRose` (`#fb7185`), `healthyEmerald` (`#34d399`).
- CSS stylesheet entry: `import 'bocchi-misayos-ui/styles'` (or `bocchi-misayos-ui/styles/tokens.css`).
