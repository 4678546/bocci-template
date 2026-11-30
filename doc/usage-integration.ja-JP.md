# フレームワーク別導入＆TypeScript API リファレンス

[English](./usage-integration.en.md) | [简体中文](./usage-integration.zh-CN.md) | **日本語**

本キットは **Strict TypeScript（ES2022 + ESM + Bundler 解決）** に準拠しており、コアエントリ `bocchi-misayos-ui` はフレームワーク非依存のまま、React / Vue 3 / Element Plus 向けのオプショナルアダプタを提供します。

---

## 1. 純粋 TypeScript / バニラ DOM での導入

> コアエントリ `bocchi-misayos-ui` は **Vue や React から 100% 独立して動作** し、外部ランタイム依存はありません。Vite / esbuild / Webpack / Rollup / Svelte / Astro / バニラ TypeScript プロジェクトで UI フレームワークをインストールせずにそのまま利用できます。

```ts
import 'bocchi-misayos-ui/styles'
import {
  applyBocchiTokens,
  createSplashCurtain,
  createLoginStageController
} from 'bocchi-misayos-ui'

applyBocchiTokens()

const splash = createSplashCurtain({
  brandTag: 'BOCCHI THE ROCK! · STARRY',
  spriteSrc: '/bocchi/bocchi_loading.png'
})
splash.mount()

const stage = createLoginStageController({
  stage: document.querySelector('#stage'),
  artWrap: document.querySelector('#artWrap'),
  bgLayer: document.querySelector('#bgLayer'),
  pinkBackdrop: document.querySelector('#pinkBackdrop'),
  charLayer: document.querySelector('#charLayer'),
  card: document.querySelector('#loginCard'),
  toggleBtn: document.querySelector('#toggleBtn'),
  replayBtn: document.querySelector('#replayBtn'),
  onCardHiddenChange: (hidden) => {
    const btn = document.querySelector('#toggleBtn')
    if (btn) btn.textContent = hidden ? 'ログイン表示' : 'ログイン非表示'
  }
})
stage.mount()
```

### 純粋 TypeScript コア API 一覧

| エクスポート | モジュール | 役割 |
| :--- | :--- | :--- |
| `BOCCHI_PALETTE`、`BOCCHI_GRADIENTS`、`KESSOKU_BAND_COLORS`、`BOCCHI_CSS_VARS` | [src/tokens/palette.ts](../src/tokens/palette.ts) | 型安全なパレット・グラデーション・CSS 変数定数 |
| `applyBocchiTokens`、`getCssVar`、`toCssVarRef` | [src/tokens/cssVars.ts](../src/tokens/cssVars.ts) | `--bocchi-*` CSS 変数の動的適用・取得（SSR 対応） |
| `createParallaxController`、`prefersReducedMotion` | [src/motion/parallax.ts](../src/motion/parallax.ts) | レイアウト再計算なしの `rAF` + Lerp GPU パララックス（静止時は自動停止） |
| `createSplashCurtain` | [src/motion/splashController.ts](../src/motion/splashController.ts) | スプライトランナー＆クリック/キー操作スキップ対応の純粋 DOM 幕コントローラ |
| `triggerBocchiSplashReplay`、`onBocchiSplashFinished` | [src/motion/splashEvents.ts](../src/motion/splashEvents.ts) | `window` カスタムイベントによる再生・完了通知ヘルパー |
| `createLoginStageController` | [src/motion/loginStageController.ts](../src/motion/loginStageController.ts) | 雑誌風ステージのパララックス・自動表示・イントロ再生を統合制御 |
| `BOCCHI_I18N_MESSAGES`、`getBocchiMessages`、`resolveBocchiLocale` | [src/i18n/messages.ts](../src/i18n/messages.ts) | 日英中 3 言語辞書（`en` / `zh-CN` / `ja-JP`）＆ロケール解決ヘルパー |

---

## 2. オプションアダプタ：React / Next.js（`bocchi-misayos-ui/react`）

> `package.json` で `react` は `optional: true` に設定されており、React 18/19 を利用する場合のみインポートします。

```tsx
import { useRef } from 'react'
import 'bocchi-misayos-ui/styles'
import { useBocchiParallax } from 'bocchi-misayos-ui/react'

export function BocchiStageCard() {
  const pinkRef = useRef<HTMLDivElement>(null)
  const charRef = useRef<HTMLDivElement>(null)

  const { onMouseMove, onMouseLeave } = useBocchiParallax({
    layers: () => [
      { element: pinkRef.current, maxX: -10, maxY: -8, baseTransform: 'skewX(-6deg)' },
      { element: charRef.current, maxX: -22, maxY: -14 }
    ]
  })

  return (
    <div className="bocchi-login-page" onMouseMove={onMouseMove} onMouseLeave={onMouseLeave}>
      <div className="bocchi-magazine-art-wrap">
        <div ref={pinkRef} className="bocchi-pink-backdrop" />
        <div ref={charRef} className="bocchi-character-layer">
          <div className="bocchi-character-shadow" />
          <img src="/bocchi/bocchi.png" alt="Gotoh Hitori" className="bocchi-character-img" decoding="async" />
        </div>
      </div>
      <div className="bocchi-login-shell">
        <div className="bocchi-login-card">
          <input className="bocchi-input" placeholder="ユーザー名" />
          <button className="bocchi-btn bocchi-btn-primary">ログイン</button>
        </div>
      </div>
    </div>
  )
}
```

---

## 3. オプションアダプタ：Vue 3 ＆ Element Plus（`bocchi-misayos-ui/vue`）

> `package.json` で `vue` は `optional: true` に設定されており、Vue 3.4+ を利用する場合のみインポートします。

```ts
import 'bocchi-misayos-ui/styles'
import 'bocchi-misayos-ui/styles/element-plus.css' // Element Plus 利用時のみ
```

```vue
<script setup lang="ts">
import { BocchiSplashCurtain, BocchiLoginStage, BocchiHairCubes } from 'bocchi-misayos-ui/vue'
</script>

<template>
  <BocchiSplashCurtain />
  <BocchiLoginStage character-src="/bocchi/bocchi.png">
    <BocchiHairCubes />
    <input class="bocchi-input" placeholder="ユーザー名" />
    <button class="bocchi-btn bocchi-btn-primary">ログイン</button>
  </BocchiLoginStage>
</template>
```

---

## 4. 素材同期、ローカルプレビュー＆謝辞

同梱 CLI（またはリポジトリ内スクリプト）で立ち絵およびローディングスプライトをローカルへ取得できます：

```bash
npx bocchi-sync-assets ./public/bocchi
# またはリポジトリ内で直接実行：
node scripts/sync-bocchi-assets.mjs ./public/bocchi
```

[demo/preview.html](../demo/preview.html) を直接ダブルクリックしてビルド不要のインタラクティブプレビューを確認できます。

- キャラクター立ち絵・スプライト素材（**CC0-1.0**）の提供元である上流リポジトリ **[github.com/baier233/bocchi-template-1.21.5](https://github.com/baier233/bocchi-template-1.21.5)** に深く感謝申し上げます。
- 本キットの TypeScript コードおよび CSS スタイルは **MIT License** にて公開されています。
