# デザイントークン＆上流カラー仕様（`v2.0.0`）

[English](./design-tokens.en.md) | [简体中文](./design-tokens.zh-CN.md) | **日本語**

`bocchi-misayos-ui@2.0.0` のカラー定数および CSS 変数は上流リポジトリ **[`baier233/bocchi-template-1.21.5`](https://github.com/baier233/bocchi-template-1.21.5)** と 1:1 で一致しています。

## 1. 上流シーンパレット（`BOCCHI_UPSTREAM_PALETTE`）

| トークン | カラーコード | 用途 |
| :--- | :--- | :--- |
| `splashBg` | `#1F1F1F` | `SplashUI` 背景色 |
| `misayosBgTop` / `misayosBgBottom` | `#07021C` → `#492F49` | `Misayos` 縦グラデーション背景 |
| `misayosBlock1Lower` / `misayosBlock1Upper` | `#FC67A7` / `#FB85AE` | `Misayos` 上端揃え 2 色 `block1` |
| `misayosBlock3Start` / `misayosBlock3End` | `#F69DB2` → `#FF78BB` | `Misayos` 斜めグラデーション `block3` |
| `misayosDrawerBorder` / `misayosDrawerBody` / `misayosDrawerInk` | `#FFFFFF` / `#F5F5F5` / `#353535` | `Misayos` 右側ドロワー枠・背景・文字 |
| `misayosButtonHover` | `#FBA0BE` | `Misayos` ボタンホバー色 |
| `poulsenBgWhite` / `poulsenBandPink` / `poulsenBandLilac` | `#FFFFFF` / `#F567B4` / `#F198D3` | `Poulsen` 3 カラム背景 |
| `poulsenInkPink` / `poulsenInkLightPink` | `#E95A9F` / `#FF86C0` | `Poulsen` 見出し文字・正方形 |
| `poulsenCircleRed` / `poulsenCircleMagenta` / `poulsenCircleSoft` | `#F24949` / `#E5439B` / `#FF90C5` | `Poulsen` 左上 3 円インジケーター |

## 2. 結束バンド 4 色＆CSS 変数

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
- CSS エントリ: `import 'bocchi-misayos-ui/styles'`（または `bocchi-misayos-ui/styles/tokens.css`）。
