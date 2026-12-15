# Bocchi Misayos UI (`v2.0.4`)

[English](../README.md) | [简体中文](./README.zh-CN.md) | **日本語**

[![ライブデモ](https://img.shields.io/badge/Live_Demo-Bocchi_Preview-fc67a7?style=for-the-badge)](https://4678546.github.io/bocci-template/demo/preview.html)
[![npm version](https://img.shields.io/npm/v/bocchi-misayos-ui?style=for-the-badge&color=38bdf8)](https://www.npmjs.com/package/bocchi-misayos-ui)
[![CI](https://img.shields.io/github/actions/workflow/status/4678546/bocci-template/ci.yml?branch=main&style=for-the-badge&label=CI)](https://github.com/4678546/bocci-template/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-facc15?style=for-the-badge)](../LICENSE)

**100% 純粋 TypeScript + Canvas 2D** で実装された高フレームレート UI＆チェーンベジェモーションエンジンです。上流リポジトリ **[`baier233/bocchi-template-1.21.5`](https://github.com/baier233/bocchi-template-1.21.5)** のビジュアルとアニメーション（`SplashUI` + `MainMenuMisayosScreen` + `MainMenuScreen` Poulsen）を **1:1 で忠実に再現**し、**Vue 3**・**React 18/19** の純粋 TS プレ統合アダプタを同梱しています。

> **v2.0.0 上流完全準拠＆純粋 TypeScript 構成**
> `v2.0.0` では旧来のダッシュボード系 CSS や `.vue` SFC 依存をすべて撤廃しました。コア・Vue 3 アダプタ（`bocchi-misayos-ui/vue`）・React 18/19 アダプタ（`bocchi-misayos-ui/react`）のすべてが **Strict TypeScript** から標準 ESM `.js` + `.d.ts` にコンパイルされ、**ランタイム依存ゼロ**かつ **`.vue` / `.tsx` ローダー不要**で利用できます。
>
> **v2.0.4 モバイル最適化＆静的アセットプリロード**
> - **モバイルページ最適化**：縦画面専用マガジン構成、超ワイド横画面（`> 2.15:1`）での上流風左右ウィング装飾、`env(safe-area-inset-*)` によるノッチ回避、タッチ向け拡大ドロワー、折りたたみ式モバイルドック（`100dvh`）を実装。
> - **アセットプリロード＆待機ゲート**：`SplashUI` 表示中に全 6 テクスチャの読込・デコード、フォント待機、オフスクリーン事前描画（`preloadBocchiAssets`）を完了させ、100% 到達前はスキップをブロックします。

---

## ライブプレビュー（実機ブラウザキャプチャ）

![Bocchi Misayos UI — Misayos ステージ](./assets/image.jpg)

> オンラインデモ：**[ライブプレビューを開く](https://4678546.github.io/bocci-template/demo/preview.html)**（`SplashUI` → `Misayos` / `Poulsen`）。ローカルでは `npm run build && npm run preview` を実行して `http://127.0.0.1:4173/demo/preview.html` を開いてください。

| `SplashUI` ローディングバー（`destination-out` 抜き） | `Misayos` ステージ（静止状態） |
| :---: | :---: |
| ![SplashUI ローディングバー](./assets/preview-splash.jpg) | ![Misayos 静止状態](./assets/image.jpg) |
| **`Misayos` ドロワー展開（背景ブラー＋1.05× 拡大連動）** | **`Poulsen` ポップ雑誌ステージ** |
| ![Misayos ドロワー展開状態](./assets/preview-misayos-drawer.jpg) | ![Poulsen 雑誌ステージ](./assets/preview-poulsen.jpg) |

---

## 主な特徴（上流リポジトリと 1:1 モーション準拠）

- **`SplashUI`（`createBocchiSplash`）**：`#1F1F1F` 背景、20 フレーム走る `bocchi_loading.png` で角丸バーをくり抜く `destination-out` 演出、全 6 テクスチャ・フォント・オフスクリーン事前描画の同期プリロード（`preloadBocchiAssets`）と完了前スキップ防止ゲート、発光ブリージング `TAP TO START`、クリック後に `logo.png` が `cubic-bezier(0.9, 0, 0.1, 1)` でメインメニュー左上へシームレスに飛行遷移。
- **`Misayos` 雑誌ステージ（`createMisayosStage`）**：縦グラデーション `#07021C → #492F49`、2 色 `block1`＋7% 透かし入り `block3`、破線＆局所 48° ブラインド（間隔 `7 → 2` 収縮）、`SOCIAL  PHOBIA`＋`BOCCHI / THE ROCK!` 組版、回転レコード（`AlbumRenderer`）、白縁取り＋呼吸スウェイ立ち絵、9 個の 2 次ベジェ正方形、右側 `#F5F5F5` ドロワー（**ホバー開閉とクリック固定の両対応**、`drawerTrigger: 'both' | 'hover' | 'click'`、固定時は `#FC67A7` ピンクドット表示・背景クリック閉じ対応、背景ブラー＋`1.05×` ズーム連動）。
- **`Poulsen` ポップ雑誌ステージ（`createPoulsenStage`）**：`#FFFFFF` / `#F567B4` / `#F198D3` の 3 色構成、18% 反転 `gotoh.png` 背景、巨大 `HITORI` / `GOTO`、`後藤 ひとり` ルビ表記、`“ギターヒーロー”`、`FEBRUARY 21` カード、2 連フォト（`gotoh_image_1/2.png`）、5×8 グラデーションドット。
- **日・中・英 3 言語切替＆メインビジュアル保護（`en` / `zh-CN` / `ja-JP`）**：`BOCCHI / THE ROCK!` や `HITORI / GOTO` などのポスター組版は上流 1:1 のまま保護し、ドロワーメニュー・Poulsen ボタン・`SplashUI` プロンプト（`TAP TO START` / `点击任意处开始` / `タップして開始`）・プレビューバーを `locale`、`setLocale()`、ドロワー内の言語アイコンからライブ切替できます。
- **モバイル縦/横画面・ノッチ安全領域＆超ワイド拡張対応（`computeStageViewport`）**：`env(safe-area-inset-*)`（`readSafeAreaInsets`）でノッチを回避し、縦画面では専用マガジン構成へ切り替え、超ワイド横画面では上流風の左右ウィング装飾を追加。モバイル版ドロワー拡大表示と折りたたみ式コントロールバー（`100dvh`）にも対応。
- **チェーンベジェタイムライン（`BezierAnimation`）**：26 種以上のイージング（`BezierControlPoints`）、`.then(next, triggerProgress)` 連鎖起動、`BreathingUtil`、最短エッジ飛び込み座標計算（`calculateStartPosition`）。
- **純粋 TS Vue 3 / React 18/19 プレ統合**：`BocchiShowcase`、`BocchiMisayosStage`、`BocchiPoulsenStage`、`BocchiSplash`、`BocchiHairCubes`、`useBocchiStage`、`BocchiUIPlugin` を即利用可能。

---

## アーキテクチャ＆エクスポート一覧

| インポートパス | ソース | フレームワーク依存 | 役割 |
| :--- | :--- | :--- | :--- |
| `bocchi-misayos-ui` | [src/index.ts](../src/index.ts) | **なし（純粋 TS）** | `createBocchiShowcase`、`createBocchiSplash`、`createMisayosStage`、`createPoulsenStage`、`BezierAnimation`、幾何・アイコン・トークン・i18n |
| `bocchi-misayos-ui/vue` | [adapters/vue/index.ts](../adapters/vue/index.ts) | 任意 Vue 3.4+ | 純粋 TS `BocchiShowcase`、`BocchiMisayosStage`、`BocchiPoulsenStage`、`BocchiSplash`、`BocchiUIPlugin`、`useBocchiStage` |
| `bocchi-misayos-ui/react` | [adapters/react/index.ts](../adapters/react/index.ts) | 任意 React 18/19 | 純粋 TS `BocchiShowcase`、`BocchiMisayosStage`、`BocchiPoulsenStage`、`BocchiSplash`（`forwardRef`）、`useBocchiStage` |
| `bocchi-misayos-ui/styles` | [src/styles/index.css](../src/styles/index.css) | **なし（純粋 CSS）** | `:root` `--bocchi-*` トークン、スクロールバー、`.bocchi-hair-cubes`、`.bocchi-stage-host` |
| `bocchi-misayos-ui/styles/tokens.css` | [src/styles/tokens.css](../src/styles/tokens.css) | **なし（純粋 CSS）** | スタンドアロン CSS 変数トークン |

---

## 詳細ドキュメント（`doc/`）

| ドキュメント | 内容 |
| :--- | :--- |
| [デザイントークン＆上流カラー仕様](./design-tokens.ja-JP.md) | `BOCCHI_UPSTREAM_PALETTE`、結束バンド 4 色、CSS 変数ヘルパー |
| [チェーンベジェモーション＆描画パイプライン](./motion-performance.ja-JP.md) | 1:1 `BezierAnimation` タイムライン、`destination-out` 抜き、オフスクリーン描画 |
| [マルチフレームワーク統合＆API リファレンス](./usage-integration.ja-JP.md) | Pure TS / Vue 3 / React 18/19 導入、素材同期、v1 → v2 移行ガイド |

---

## クイックスタート

### 1. インストール＆上流素材同期（CC0-1.0）

```bash
npm install bocchi-misayos-ui

# bocchi.png, bocchi_loading.png, gotoh.png, gotoh_image_1/2.png, logo.png を取得
npx bocchi-sync-assets ./public/bocchi
```

### 2. 純粋 TypeScript / バニラ DOM

```ts
import { createBocchiShowcase } from 'bocchi-misayos-ui'

const showcase = createBocchiShowcase({
  container: document.getElementById('app')!,
  initialScene: 'misayos', // または 'poulsen'
  locale: 'ja-JP', // 'en' | 'zh-CN' | 'ja-JP'
  showSplash: true,
  assets: { baseUrl: '/bocchi' },
  misayosOptions: { drawerTrigger: 'both', pinOnHover: true }, // 'both' | 'hover' | 'click'
  onAction: (id, item, scene) => console.log(scene, id, item)
})
showcase.mount()
```

### 3. Vue 3・React 18/19 プレ統合（純粋 TS ビルド済み・SFC/JSX 設定不要）

```ts
// Vue 3
import { BocchiUIPlugin, BocchiShowcase } from 'bocchi-misayos-ui/vue'
// app.use(BocchiUIPlugin) -> <BocchiShowcase scene="misayos" :show-splash="true" />

// React 18/19
import { BocchiShowcase } from 'bocchi-misayos-ui/react'
// <BocchiShowcase scene="misayos" showSplash assets={{ baseUrl: '/bocchi' }} />
```

詳細は [マルチフレームワーク統合＆API リファレンス](./usage-integration.ja-JP.md) をご参照ください。

---

## 謝辞（Acknowledgments）

- レイアウト設計、チェーン 3 次ベジェタイムライン、局所 48° ブラインド、ローディングスプライト、SVG アイコンおよび立ち絵素材は上流リポジトリ **[github.com/baier233/bocchi-template-1.21.5](https://github.com/baier233/bocchi-template-1.21.5)** より **1:1 移植**しています。
- テクスチャ素材（`bocchi.png`、`bocchi_loading.png`、`gotoh.png`、`gotoh_image_1.png`、`gotoh_image_2.png`、`logo.png`）は上流の **CC0-1.0** ライセンスに従います。本ライブラリのソースコードおよび CSS は **MIT License**（[LICENSE](../LICENSE)）で公開されています。
