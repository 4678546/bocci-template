import { onMounted, onUnmounted, watch, type Ref } from 'vue'
import {
  createBocchiShowcase,
  type BocchiShowcaseController,
  type BocchiShowcaseOptions
} from '../../src/scenes/app'
import type { BocchiSceneMode } from '../../src/scenes/types'

export type UseVueBocchiStageOptions = Omit<BocchiShowcaseOptions, 'container' | 'initialScene'> & {
  containerRef: Ref<HTMLElement | null>
  scene?: BocchiSceneMode | Ref<BocchiSceneMode>
}

function isSceneRef(value: BocchiSceneMode | Ref<BocchiSceneMode> | undefined): value is Ref<BocchiSceneMode> {
  return typeof value === 'object' && value !== null && 'value' in value
}

/**
 * Vue 3 composable wrapping `createBocchiShowcase` with automatic mount/unmount and reactive scene syncing.
 */
export function useBocchiStage(options: UseVueBocchiStageOptions) {
  let controller: BocchiShowcaseController | null = null

  const initialScene: BocchiSceneMode = isSceneRef(options.scene)
    ? options.scene.value
    : (options.scene ?? 'misayos')

  onMounted(() => {
    const el = options.containerRef.value
    if (!el) return
    controller = createBocchiShowcase({
      container: el,
      initialScene,
      showSplash: options.showSplash,
      splashDurationMs: options.splashDurationMs,
      tapToStartText: options.tapToStartText,
      assets: options.assets,
      misayosOptions: options.misayosOptions,
      poulsenOptions: options.poulsenOptions,
      onSceneChange: options.onSceneChange,
      onAction: options.onAction
    })
    controller.mount()
  })

  if (isSceneRef(options.scene)) {
    watch(options.scene, (next) => {
      if (next && controller) {
        controller.setScene(next)
      }
    })
  }

  onUnmounted(() => {
    controller?.unmount()
    controller = null
  })

  return {
    setScene(scene: BocchiSceneMode) {
      controller?.setScene(scene)
    },
    getScene(): BocchiSceneMode {
      return controller?.getScene() ?? initialScene
    },
    replaySplash() {
      controller?.replaySplash()
    },
    replayEntrance() {
      controller?.replayEntrance()
    }
  }
}
