# デザイントークン＆後藤ひとりカラー仕様

[English](./design-tokens.en.md) | [简体中文](./design-tokens.zh-CN.md) | **日本語**

本キットのカラートークンは CSS `:root` 変数（[src/styles/tokens.css](../src/styles/tokens.css)）および厳格な型定義を持つ TypeScript 定数（[src/tokens/palette.ts](../src/tokens/palette.ts)）に一元化されており、DOM スタイルと ECharts / Canvas の双方で共通利用できます。

---

## 1. 後藤ひとりイメージカラー＆結束バンドパレット

| 役割 | CSS 変数 | TypeScript 定数 | カラー値 |
| :--- | :--- | :--- | :--- |
| ぼっちピンク（メイン） | `--bocchi-primary` | `BOCCHI_PALETTE.primary` | `#fc67a7` |
| ホバーピンク | `--bocchi-primary-hover` | `BOCCHI_PALETTE.primaryHover` | `#ff85b3` |
| ライトピンク | `--bocchi-primary-light` | `BOCCHI_PALETTE.primaryLight` | `#fba0be` |
| ピンク強調テキスト | `--bocchi-primary-text` | `BOCCHI_PALETTE.primaryText` | `#ffd0e4` |
| 髪飾りキューブ（黄） | `--bocchi-cube-yellow` | `BOCCHI_PALETTE.cubeYellow` | `#facc15` |
| 髪飾りキューブ（水色） | `--bocchi-cube-blue` | `BOCCHI_PALETTE.cubeBlue` | `#38bdf8` |
| ギターケース暗紫ベース | `--bocchi-bg-app` | `BOCCHI_PALETTE.bgApp` | `#0c081a` |
| ステージ背景グラデーション | `--bocchi-bg-gradient` | `BOCCHI_GRADIENTS.stageBg` | `155deg, #0c081a -> #1c1232 -> #3a1d40 -> #522d4c` |

### 結束バンド 4 色セマンティックトークン（`KESSOKU_BAND_COLORS`）

- **ぼっちピンク（`bocchiPink`）**：`#fc67a7` — プライマリ操作・主要系列
- **虹夏イエロー（`nijikaYellow`）**：`#facc15` — 警告状態・補助系列
- **リョウブルー（`ryoBlue`）**：`#38bdf8` — 情報表示・ベクトル／キャッシュ系列
- **喜多ローズ（`kitaRose`）**：`#fb7185` — エラー・しきい値ライン
- **ヘルシーエメラルド（`healthyEmerald`）**：`#34d399` — 正常稼働ステータス

---

## 2. TypeScript ランタイムトークン API

```ts
import {
  BOCCHI_PALETTE,
  KESSOKU_BAND_COLORS,
  applyBocchiTokens,
  getCssVar,
  toCssVarRef
} from 'bocchi-misayos-ui'

// 1. :root（または任意要素）へ --bocchi-* トークンを適用
applyBocchiTokens({
  '--bocchi-primary': '#fc67a7'
})

// 2. ECharts / Canvas 描画用に計算済み CSS 値を取得
const primaryColor = getCssVar('--bocchi-primary') || BOCCHI_PALETTE.primary
const refString = toCssVarRef('--bocchi-cube-blue') // "var(--bocchi-cube-blue)"
```

---

## 3. 謝辞

カラー設計および雑誌風 UI の着想は上流リポジトリ **[github.com/baier233/bocchi-template-1.21.5](https://github.com/baier233/bocchi-template-1.21.5)** に感謝いたします。
