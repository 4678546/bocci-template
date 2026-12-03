import { createMisayosStage, type MisayosStageOptions } from './misayos'
import { createPoulsenStage, type PoulsenStageOptions } from './poulsen'
import { createBocchiSplash, type BocchiSplashController } from './splash'
import type {
  BocchiAssetPaths,
  BocchiSceneMode,
  BocchiStageController,
  MisayosIconItem,
  MisayosMenuItem,
  PoulsenMenuItem
} from './types'

export interface BocchiShowcaseOptions {
  container: HTMLElement
  initialScene?: BocchiSceneMode
  showSplash?: boolean
  splashDurationMs?: number
  tapToStartText?: string
  assets?: BocchiAssetPaths
  misayosOptions?: Omit<MisayosStageOptions, 'container' | 'assets' | 'logoDelayMs' | 'onAction'>
  poulsenOptions?: Omit<PoulsenStageOptions, 'container' | 'assets' | 'logoDelayMs' | 'onAction'>
  onSceneChange?: (scene: BocchiSceneMode) => void
  onAction?: (
    id: string,
    item: MisayosMenuItem | MisayosIconItem | PoulsenMenuItem,
    scene: BocchiSceneMode
  ) => void
}

export interface BocchiShowcaseController {
  mount(): void
  unmount(): void
  setScene(scene: BocchiSceneMode): void
  getScene(): BocchiSceneMode
  replaySplash(): void
  replayEntrance(): void
}

/**
 * Unified orchestrator coordinating `SplashUI` -> `Misayos` / `Poulsen` shared-element transition.
 */
export function createBocchiShowcase(options: BocchiShowcaseOptions): BocchiShowcaseController {
  let activeScene: BocchiSceneMode = options.initialScene ?? 'misayos'
  let mounted = false
  let stage: BocchiStageController | null = null
  let splash: BocchiSplashController | null = null

  function mountStage(logoDelayMs: number): void {
    stage?.unmount()
    if (activeScene === 'misayos') {
      stage = createMisayosStage({
        ...options.misayosOptions,
        container: options.container,
        assets: options.assets,
        logoDelayMs,
        onAction: (id, item) => options.onAction?.(id, item, 'misayos')
      })
    } else {
      stage = createPoulsenStage({
        ...options.poulsenOptions,
        container: options.container,
        assets: options.assets,
        logoDelayMs,
        onAction: (id, item) => options.onAction?.(id, item, 'poulsen')
      })
    }
    stage.mount()
  }

  function startSplashFlow(): void {
    stage?.unmount()
    stage = null
    splash?.unmount()

    splash = createBocchiSplash({
      container: options.container,
      assets: options.assets,
      durationMs: options.splashDurationMs,
      tapToStartText: options.tapToStartText,
      autoStart: true,
      onBeginFadeOut: () => {
        // Mount stage underneath with 1000ms logo delay so Splash's flying logo lands on it seamlessly
        mountStage(1000)
      }
    })
    splash.mount()
  }

  function mount(): void {
    if (mounted) return
    mounted = true
    if (options.showSplash ?? true) {
      startSplashFlow()
    } else {
      mountStage(0)
    }
  }

  function unmount(): void {
    if (!mounted) return
    mounted = false
    splash?.unmount()
    splash = null
    stage?.unmount()
    stage = null
  }

  function setScene(scene: BocchiSceneMode): void {
    if (activeScene === scene && stage) return
    activeScene = scene
    options.onSceneChange?.(scene)
    if (mounted) {
      mountStage(0)
    }
  }

  function getScene(): BocchiSceneMode {
    return activeScene
  }

  function replaySplash(): void {
    if (!mounted) return
    startSplashFlow()
  }

  function replayEntrance(): void {
    stage?.replayEntrance()
  }

  return {
    mount,
    unmount,
    setScene,
    getScene,
    replaySplash,
    replayEntrance
  }
}
