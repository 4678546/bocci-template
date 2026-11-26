# 高フレームレートアニメーション＆GPU パララックス設計

[English](./motion-performance.en.md) | [简体中文](./motion-performance.zh-CN.md) | **日本語**

内蔵 GPU・4K 高解像度ディスプレイ・144Hz モニターでも安定してフルフレームレートを維持するため、本キットでは描画パイプラインのボトルネックを徹底的に排除しています。

---

## 1. 4 つのボトルネックと最適化手法

| 対象 | 従来の高負荷な実装 | 本キットの最適化実装 | 効果 |
| :--- | :--- | :--- | :--- |
| **ログインカード** | `backdrop-filter: blur(22px)` の背後で立ち絵が横移動（`18vw`） | **ダークパープル・スペキュラグラデーション**（`inset 0 1px 0` ハイライト）＋非表示時 `visibility: hidden` | 表示／非表示の切り替えを 100% GPU 合成のみで完結 |
| **背景オーブ** | `filter: blur(74px)` の常時アニメーション | 事前グラデーション済みの `radial-gradient` に置換 | 大面積リアルタイムブラー負荷をゼロ化 |
| **立ち絵シャドウ** | 全画面 PNG への `filter: drop-shadow(...)` | 毎ピクセル輪郭ブラーを廃止し、足元の静的楕円シャドウ `.bocchi-character-shadow` + `decoding="async"` を採用 | 立ち絵移動時の再描画コストを大幅削減 |
| **マウス視差** | `mousemove` ごとに `getBoundingClientRect()` ＆リアクティブ更新 | `mounted` / `resize` 時のみサイズをキャッシュし、`createParallaxController` が `rAF` + **Lerp（`0.12`）** で直接 `translate3d` を更新 | フレームワーク再レンダリングゼロ・静止時自動停止（CPU 0%） |

---

## 2. `rAF` + Lerp パララックスの仕組み（[src/motion/parallax.ts](../src/motion/parallax.ts)）

1. **リフローゼロ**：`resize`（`passive: true`）時のみステージ寸法を計測し、`mousemove` 中は純粋な算術正規化（`[-1, 1]`）のみを実行します。
2. **独立レイヤー合成**：背面ピンクパネル（`maxX: -10, maxY: -8`）と前景キャラクター（`maxX: -22, maxY: -14`）を独立して動かし、外側の `.bocchi-magazine-art-wrap` はログインカード非表示時の `translate3d(18vw, 0, 0)` のみを担当するため、カード開閉中も視差が滑らかに動作します。
3. **自動スリープ**：`|target - current| < 0.001` に達すると `requestAnimationFrame` ループを自動停止し、アイドル時の CPU/GPU 消費を完全に抑えます。
4. **アクセシビリティ対応**：CSS `@media (prefers-reduced-motion: reduce)` および `prefersReducedMotion()` の双方でモーション軽減設定を尊重します。

---

## 3. 謝辞

オープニングのスプライト演出および雑誌風モーション構成は上流リポジトリ **[github.com/baier233/bocchi-template-1.21.5](https://github.com/baier233/bocchi-template-1.21.5)** に感謝いたします。
