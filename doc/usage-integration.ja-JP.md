# マルチフレームワーク統合＆API リファレンス（`v2.0.3`）

[English](./usage-integration.en.md) | [简体中文](./usage-integration.zh-CN.md) | **日本語**

## 1. インストール＆上流 CC0-1.0 素材同期

```bash
npm install bocchi-misayos-ui
npx bocchi-sync-assets ./public/bocchi
```

`assets.baseUrl`（デフォルト `/bocchi`）に以下を配置します：
- `bocchi.png`, `bocchi_loading.png`, `logo.png`（`SplashUI` / `Misayos` 用）
- `gotoh.png`, `gotoh_image_1.png`, `gotoh_image_2.png`（`Poulsen` 用）

## 2. 純粋 TypeScript / バニラ DOM

```ts
import { createBocchiShowcase } from 'bocchi-misayos-ui'

const showcase = createBocchiShowcase({
  container: document.getElementById('app')!,
  initialScene: 'misayos', // 'misayos' | 'poulsen'
  locale: 'ja-JP', // 'en' | 'zh-CN' | 'ja-JP'
  showSplash: true,
  assets: { baseUrl: '/bocchi' },
  misayosOptions: { drawerTrigger: 'both' }, // 'both' | 'hover' | 'click'
  onSceneChange: (scene) => console.log('Scene:', scene),
  onLocaleChange: (locale) => console.log('Locale:', locale),
  onAction: (id, item, scene) => console.log('Action:', scene, id, item)
})

showcase.mount()
```

`createBocchiSplash`、`createMisayosStage`、`createPoulsenStage` を個別にマウントすることもできます。

## 3. Vue 3 プレ統合（`bocchi-misayos-ui/vue`）

純粋 ESM `.js` + `.d.ts` として出力済み（`.vue` SFC ローダー不要）：

```ts
// main.ts
import { createApp } from 'vue'
import { BocchiUIPlugin } from 'bocchi-misayos-ui/vue'
import App from './App.vue'

createApp(App).use(BocchiUIPlugin).mount('#app')
```

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { BocchiShowcase } from 'bocchi-misayos-ui/vue'

const scene = ref<'misayos' | 'poulsen'>('misayos')
</script>

<template>
  <BocchiShowcase
    :scene="scene"
    locale="ja-JP"
    :show-splash="true"
    :assets="{ baseUrl: '/bocchi' }"
    :misayos-options="{ drawerTrigger: 'both' }"
  />
</template>
```

`BocchiMisayosStage`、`BocchiPoulsenStage`、`BocchiSplash`、`BocchiHairCubes`、`useBocchiStage` も同梱しています。

## 4. React 18 / 19 プレ統合（`bocchi-misayos-ui/react`）

純粋 ESM `.js` + `.d.ts` として出力済み（`.tsx` / JSX 設定不要）：

```tsx
import { useRef } from 'react'
import { BocchiShowcase, type BocchiShowcaseHandle } from 'bocchi-misayos-ui/react'

export function App() {
  const ref = useRef<BocchiShowcaseHandle>(null)
  return (
    <BocchiShowcase
      ref={ref}
      scene="misayos"
      locale="ja-JP"
      showSplash
      assets={{ baseUrl: '/bocchi' }}
      misayosOptions={{ drawerTrigger: 'both' }}
      onAction={(id, _item, scene) => console.log(scene, id)}
    />
  )
}
```

`BocchiMisayosStage`、`BocchiPoulsenStage`、`BocchiSplash`、`BocchiHairCubes`、`useBocchiStage` も同梱しています。

## 5. 3 言語対応＆クリック/ホバー両対応ドロワー（`v2.0.1+`）

- **3 言語切替＆メインビジュアル保護（`en` / `zh-CN` / `ja-JP`）**：
  - `BOCCHI / THE ROCK!`、`SOCIAL  PHOBIA`、`Gotoh Hitori`、`HITORI / GOTO`、`後藤 ひとり`、`ギターヒーロー`、`FEBRUARY 21` などのポスター組版は、すべての言語で上流 1:1 のまま保護されます（必要に応じて `heroLines` や `firstName` 等のオプションで上書き可能）。
  - インタラクティブ UI は `locale`、`showcase.setLocale(locale)` / `showcase.getLocale()`、`onLocaleChange`、`autoCycleLocaleOnLangAction`（デフォルト `true`、Misayos ドロワーの言語アイコンクリックで `en → zh-CN → ja-JP` 循環）によりライブ切替できます。`BOCCHI_LOCALE_LABELS` と `getNextBocchiLocale` もエクスポートされています。
- **Misayos 右側ドロワー両対応（`drawerTrigger?: MisayosDrawerTrigger`、`pinOnHover?: boolean`）**：
  - `'both'`（デフォルト）：ホバーで開閉でき、`v2.0.3` 以降は `pinOnHover` がデフォルト `true` のため、ホバー展開と同時に自動でピン留め（中央ドットが `#FC67A7` ピンクに変化）されます。矢印またはドロワー外の暗色オーバーレイをクリックするとホバー再展開と競合せず即座に閉じます（`pinOnHover: false` でホバー解除時の自動閉じに戻せます）。タッチポインター時は自動的にホバーを無効化します。
  - `'hover'` / `'click'`：ホバー専用またはクリック専用に制限します。
- **プレビュー URL クエリパラメータ**：
  - `?scene=misayos|poulsen`、`?lang=en|zh-CN|ja-JP`、`?drawer=both|hover|click`、`?splash=0|1`、`?splashProgress=0.68` に対応。

## 6. `v1.x` から `v2.0.0+` への移行

- `v2.0.0` では旧来のダッシュボード系 CSS・コントローラ（`createSplashCurtain`、`createLoginStageController`、`createParallaxController`、`shell.css`、`login-stage.css`、`element-plus.css`、`.vue` SFC）を削除し、上流 1:1 Canvas 2D エンジンに統一しました。
- `createBocchiShowcase`（または `createBocchiSplash` + `createMisayosStage` / `createPoulsenStage`）へ置き換えてください。
