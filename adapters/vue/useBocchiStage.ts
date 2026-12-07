import { onMounted, onUnmounted, watch, type Ref } from 'vue'
import { resolveBocchiLocale, type BocchiLocale } from '../../src/i18n/messages'
import {
  createBocchiShowcase,
  type BocchiShowcaseController,
  type BocchiShowcaseOptions
} from '../../src/scenes/app'
import type { BocchiSceneMode } from '../../src/scenes/types'

export type UseVueBocchiStageOptions = Omit<
  BocchiShowcaseOptions,
  'container' | 'initialScene' | 'locale'
> & {
  containerRef: Ref<HTMLElement | null>
  scene?: BocchiSceneMode | Ref<BocchiSceneMode>
  locale?: BocchiLocale | Ref<BocchiLocale>
}

function isRefValue<T>(value: T | Ref<T> | undefined): value is Ref<T> {
  return typeof value === 'object' && value !== null && 'value' in value
}

/**
 * Vue 3 composable wrapping `createBocchiShowcase` with automatic mount/unmount and reactive scene & locale syncing.
 */
export function useBocchiStage(options: UseVueBocchiStageOptions) {
  let controller: BocchiShowcaseController | null = null

  function readScene(): BocchiSceneMode {
    return isRefValue(options.scene) ? options.scene.value : (options.scene ?? 'misayos')
  }

  function readLocale(): BocchiLocale {
    return resolveBocchiLocale(isRefValue(options.locale) ? options.locale.value : options.locale)
  }

  onMounted(() => {
    const el = options.containerRef.value
    if (!el) return
    controller = createBocchiShowcase({
      container: el,
      initialScene: readScene(),
      locale: readLocale(),
      showSplash: options.showSplash,
      splashDurationMs: options.splashDurationMs,
      tapToStartText: options.tapToStartText,
      assets: options.assets,
      autoCycleLocaleOnLangAction: options.autoCycleLocaleOnLangAction,
      misayosOptions: options.misayosOptions,
      poulsenOptions: options.poulsenOptions,
      onSceneChange: options.onSceneChange,
      onLocaleChange: options.onLocaleChange,
      onAction: options.onAction
    })
    controller.mount()
  })

  if (isRefValue(options.scene)) {
    watch(options.scene, (next) => {
      if (next && controller) {
        controller.setScene(next)
      }
    })
  }

  if (isRefValue(options.locale)) {
    watch(options.locale, (next) => {
      if (next && controller) {
        controller.setLocale(next)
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
      return controller?.getScene() ?? readScene()
    },
    setLocale(locale: BocchiLocale) {
      controller?.setLocale(locale)
    },
    getLocale(): BocchiLocale {
      return controller?.getLocale() ?? readLocale()
    },
    replaySplash() {
      controller?.replaySplash()
    },
    replayEntrance() {
      controller?.replayEntrance()
    }
  }
}
