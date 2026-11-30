# Bocchi Misayos UI

[English](../README.md) | [简体中文](./README.zh-CN.md) | **日本語**

[![ライブデモ](https://img.shields.io/badge/Live_Demo-Bocchi_Preview-fc67a7?style=for-the-badge)](https://4678546.github.io/bocci-template/demo/preview.html?lang=ja-JP)
[![npm version](https://img.shields.io/npm/v/bocchi-misayos-ui?style=for-the-badge&color=38bdf8)](https://www.npmjs.com/package/bocchi-misayos-ui)
[![CI](https://img.shields.io/github/actions/workflow/status/4678546/bocci-template/ci.yml?branch=main&style=for-the-badge&label=CI)](https://github.com/4678546/bocci-template/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-facc15?style=for-the-badge)](../LICENSE)

『ぼっち・ざ・ろっく！』の**後藤ひとり（ぼっちちゃん）**の象徴カラーと `bocchi-template` の雑誌風ビジュアルに着想を得た、高フレームレート UI テーマ＆モーションライブラリです。

> **TypeScript・モダンフロントエンド標準準拠について**
> コアモジュールはすべて **Strict モードの TypeScript（ESM + 完全な型定義）** で実装されており、コアエントリはフレームワーク非依存（ゼロランタイム依存）です。**Vite / React / Next.js / Vue 3 / Svelte / バニラ TypeScript** でそのまま `npx tsc --noEmit` の厳格な型チェックを通過し、現代の主流フロントエンド開発標準に準拠しています。

---

## プレビュー（Preview）

![Bocchi Misayos UI プレビュー画面](./assets/image.jpg)

> ライブプレビューでは **雑誌風ログインステージ**（`?scene=stage`）、**48° ブラインド App Shell＆UI ギャラリー**（[`?scene=shell`](https://4678546.github.io/bocci-template/demo/preview.html?lang=ja-JP&scene=shell)）、**オープニング幕アニメーション** を切り替え可能。ローカルで [demo/preview.html](../demo/preview.html) を直接ダブルクリック（`file://`）しても動作します。

---

## 主な特徴

- **後藤ひとりイメージカラー体系**：ぼっちピンク（`#fc67a7` / `#ff85b3`）、前髪の黄色＆水色キューブ髪飾り（`#facc15` / `#38bdf8`）、ダークギターケースパープル（`#0c081a -> #522d4c`）に加え、結束バンド 4 色のセマンティックトークンを収録。
- **フレームワーク非依存の CSS プリミティブ**：`.bocchi-card`、`.bocchi-btn`、`.bocchi-input`、`.bocchi-pill`、`.bocchi-badge`、`.bocchi-tabs`、48° 斜めブラインド背景、雑誌風ログインステージを提供。
- **高フレームレート（60fps+ / 144Hz）GPU コンポジット最適化**：
  - 動くレイヤー上の高負荷な `backdrop-filter` を排除し、ダークパープル・スペキュラグラデーションを採用。
  - `filter: blur(74px)` や PNG 毎ピクセル `drop-shadow` の代わりに、`radial-gradient` と軽量接地シャドウを使用。
- **`rAF` + Lerp 減衰パララックスエンジン**：フレームワークのリアクティビティから分離された純粋 TypeScript コントローラにより、静止時は自動でループを停止（CPU 負荷ゼロ）。
- **日英中 3 言語 i18n 標準内蔵（`en` / `zh-CN` / `ja-JP`）**：`BOCCHI_I18N_MESSAGES`、`getBocchiMessages`、`resolveBocchiLocale` を収録し、[demo/preview.html](../demo/preview.html) にも `EN | 中文 | 日本語` ライブ切替を搭載。
- **オプションのフレームワークアダプタ**：`bocchi-misayos-ui/react`、`bocchi-misayos-ui/vue`、および `bocchi-misayos-ui/styles/element-plus.css` を同梱。

---

## アーキテクチャ：純粋 TypeScript コア + オプションアダプタ

コアエントリは **Vue や React から完全に独立** しています（`package.json` の `peerDependenciesMeta` で `vue` と `react` はともに `optional: true`）。純粋 TypeScript / バニラ DOM / Svelte / Astro プロジェクトでは UI フレームワークをインストールせずに利用できます：

| エントリ / サブパス | ソース | フレームワーク依存 | 役割 |
| :--- | :--- | :--- | :--- |
| `bocchi-misayos-ui` | [src/index.ts](../src/index.ts) | **なし（純粋 TS）** | デザイントークン、CSS 変数ヘルパー、GPU パララックス、幕・ステージコントローラ |
| `bocchi-misayos-ui/styles` | [src/styles/index.css](../src/styles/index.css) | **なし（純粋 CSS）** | CSS 変数、GPU キーフレーム、UI プリミティブ、幕・シェル・ステージスタイル |
| `bocchi-misayos-ui/react` | [adapters/react/index.ts](../adapters/react/index.ts) | 任意 React 18/19 | `createParallaxController` をラップする `useBocchiParallax` Hook |
| `bocchi-misayos-ui/vue` | [adapters/vue/index.ts](../adapters/vue/index.ts) | 任意 Vue 3.4+ | `useBocchiParallax` コンポーザブル＆`<Bocchi*>` SFC ラッパー |
| `bocchi-misayos-ui/styles/element-plus.css` | [src/styles/element-plus.css](../src/styles/element-plus.css) | 任意 Element Plus | ダークぼっちピンク `--el-*` テーマ上書き |

---

## 詳細ドキュメント（`doc/`）

| ドキュメント | 内容 |
| :--- | :--- |
| [デザイントークン＆後藤ひとりカラー仕様](./design-tokens.ja-JP.md) | `--bocchi-*` 変数、結束バンド 4 色、TypeScript トークン API |
| [高フレームレートアニメーション＆GPU パララックス設計](./motion-performance.ja-JP.md) | コマ落ち対策、スペキュラカード設計、`rAF` Lerp 仕組み |
| [フレームワーク別導入＆TypeScript API リファレンス](./usage-integration.ja-JP.md) | Pure TS / React / Vue 3 / Element Plus 導入と素材同期 |

---

## クイックスタート

### 1. インストール＆素材同期（任意・CC0-1.0）

```bash
npm install bocchi-misayos-ui

# 同梱 CLI で立ち絵・ローディングスプライト素材を取得
npx bocchi-sync-assets ./public/bocchi
```

> リポジトリから開発する場合は `npm run build` で `dist/`（ESM + `.d.ts` + CSS）を生成できます。ビルド不要で [demo/preview.html](../demo/preview.html) を直接開いて確認することも可能です。

### 2. 純粋 TypeScript / バニラ DOM での利用

```ts
import 'bocchi-misayos-ui/styles'
import {
  applyBocchiTokens,
  createSplashCurtain,
  createLoginStageController
} from 'bocchi-misayos-ui'

applyBocchiTokens()

const splash = createSplashCurtain({ spriteSrc: '/bocchi/bocchi_loading.png' })
splash.mount()

const stage = createLoginStageController({
  stage: document.querySelector('.bocchi-login-page'),
  artWrap: document.querySelector('.bocchi-magazine-art-wrap'),
  bgLayer: document.querySelector('.bocchi-bg-layer'),
  pinkBackdrop: document.querySelector('.bocchi-pink-backdrop'),
  charLayer: document.querySelector('.bocchi-character-layer'),
  card: document.querySelector('.bocchi-login-card'),
  toggleBtn: document.querySelector('#toggleBtn'),
  replayBtn: document.querySelector('#replayBtn')
})
stage.mount()
```

### 3. React / Vue 3 での利用

- **React**：`import { useBocchiParallax } from 'bocchi-misayos-ui/react'`
- **Vue 3**：`import { BocchiSplashCurtain, BocchiLoginStage, BocchiHairCubes } from 'bocchi-misayos-ui/vue'`

詳細は [フレームワーク別導入＆TypeScript API リファレンス](./usage-integration.ja-JP.md) をご参照ください。

---

## スタイルシートエクスポート一覧

| インポートパス | 内容 |
| :--- | :--- |
| `bocchi-misayos-ui/styles` | 標準フルバンドル（`tokens` + `animations` + `components` + `splash` + `shell` + `login-stage`） |
| `bocchi-misayos-ui/styles/tokens.css` | `:root` `--bocchi-*` カラー・角丸・フォントトークン、スクロールバー、`.bocchi-hair-cubes` |
| `bocchi-misayos-ui/styles/animations.css` | 純粋 GPU `translate3d` キーフレーム＆`prefers-reduced-motion` |
| `bocchi-misayos-ui/styles/components.css` | 汎用 `.bocchi-card`、`.bocchi-btn`、`.bocchi-input` 等の UI プリミティブ |
| `bocchi-misayos-ui/styles/splash.css` | ローディング幕＆スプライトランナー用スタイル |
| `bocchi-misayos-ui/styles/shell.css` | 48° 斜めブラインドシェル、ナビゲーションレール＆右下立ち絵レイヤー |
| `bocchi-misayos-ui/styles/login-stage.css` | 雑誌風キャラクターステージ＆高光沢ログインカード |
| `bocchi-misayos-ui/styles/element-plus.css` | オプションの Element Plus ダークぼっちピンクテーマ |

---

## 謝辞（Acknowledgments）

- 本 UI キットの雑誌風レイアウト構成、48° 斜めブラインド表現、ローディングスプライトおよびキャラクター立ち絵素材は、上流オープンソースリポジトリ **[github.com/baier233/bocchi-template-1.21.5](https://github.com/baier233/bocchi-template-1.21.5)** に深く感謝申し上げます。
- `scripts/sync-bocchi-assets.mjs` により取得されるキャラクター・スプライトテクスチャ（`bocchi.png`、`bocchi_loading.png` 等）は上流リポジトリの **CC0-1.0** ライセンスに従います。本リポジトリのコードおよび CSS は **MIT License**（[LICENSE](../LICENSE)）にて公開されています。
