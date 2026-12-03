# チェーンベジェモーション＆描画パイプライン（`v2.0.0`）

[English](./motion-performance.en.md) | [简体中文](./motion-performance.zh-CN.md) | **日本語**

`bocchi-misayos-ui@2.0.0` は、上流リポジトリ **[`baier233/bocchi-template-1.21.5`](https://github.com/baier233/bocchi-template-1.21.5)** のアニメーションエンジンを純粋 TypeScript + Canvas 2D で 1:1 再現しています。

## 1. チェーン `BezierAnimation` タイムライン

- **`BezierControlPoints`**：上流の 26 種以上の 3 次ベジェ曲線プリセットを収録し、11 点サンプル表＋ニュートン法＋二分法フォールバックで正確に評価します。
- **進捗連動チェーン**：`animA.then(animB, 0.4)` により、`animA` が 40% に到達した瞬間に `animB` を連鎖起動します。
- **最短エッジ飛び込み（`calculateStartPosition`）**：画面 4 辺への最短距離から初期位置を自動算出します。

## 2. 高フレームレート最適化

- **`SplashUI` `destination-out` 抜き**：オフスクリーンマスク上で角丸バーから 20 フレームの `bocchi_loading.png` をくり抜き、クリック後は `cubic-bezier(0.9, 0, 0.1, 1)` で `logo.png` をメインメニューへ飛行遷移させます。
- **オフスクリーン事前ベイク**：`createDilatedTintCanvas`（白縁取り・影）と `createVinylCanvas`（レコード盤面）をロード時に 1 度だけ生成し、毎フレーム 1 回の `drawImage` で 144Hz 描画を実現します。
- **2 キャンバス分離ブラー**：`Misayos` では背景ステージと右側ドロワーを別キャンバスに分離し、ドロワー展開時のみ GPU コンポジットで背景ブラー＋`1.05×` ズームを適用します。
