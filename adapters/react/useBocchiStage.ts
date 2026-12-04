import { useCallback, useEffect, useRef, type RefObject } from 'react'
import { resolveBocchiLocale, type BocchiLocale } from '../../src/i18n/messages'
import {
  createBocchiShowcase,
  type BocchiShowcaseController,
  type BocchiShowcaseOptions
} from '../../src/scenes/app'
import type { BocchiSceneMode } from '../../src/scenes/types'

export type UseBocchiStageOptions = Omit<BocchiShowcaseOptions, 'container' | 'initialScene'> & {
  containerRef: RefObject<HTMLElement | null>
  scene?: BocchiSceneMode
}

/**
 * React 18/19 hook wrapping `createBocchiShowcase` with fresh callback refs and reactive scene & locale syncing.
 */
export function useBocchiStage(options: UseBocchiStageOptions) {
  const controllerRef = useRef<BocchiShowcaseController | null>(null)
  const onActionRef = useRef(options.onAction)
  const onSceneChangeRef = useRef(options.onSceneChange)
  const onLocaleChangeRef = useRef(options.onLocaleChange)
  onActionRef.current = options.onAction
  onSceneChangeRef.current = options.onSceneChange
  onLocaleChangeRef.current = options.onLocaleChange

  const initialScene: BocchiSceneMode = options.scene ?? 'misayos'
  const initialLocale: BocchiLocale = resolveBocchiLocale(options.locale)

  useEffect(() => {
    const el = options.containerRef.current
    if (!el) return
    const ctrl = createBocchiShowcase({
      container: el,
      initialScene,
      locale: initialLocale,
      showSplash: options.showSplash,
      splashDurationMs: options.splashDurationMs,
      tapToStartText: options.tapToStartText,
      assets: options.assets,
      autoCycleLocaleOnLangAction: options.autoCycleLocaleOnLangAction,
      misayosOptions: options.misayosOptions,
      poulsenOptions: options.poulsenOptions,
      onSceneChange: (scene) => onSceneChangeRef.current?.(scene),
      onLocaleChange: (locale) => onLocaleChangeRef.current?.(locale),
      onAction: (id, item, scene) => onActionRef.current?.(id, item, scene)
    })
    controllerRef.current = ctrl
    ctrl.mount()
    return () => {
      ctrl.unmount()
      controllerRef.current = null
    }
    // Mount lifecycle is keyed to containerRef
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options.containerRef])

  useEffect(() => {
    if (options.scene && controllerRef.current) {
      controllerRef.current.setScene(options.scene)
    }
  }, [options.scene])

  useEffect(() => {
    if (options.locale && controllerRef.current) {
      controllerRef.current.setLocale(options.locale)
    }
  }, [options.locale])

  const setScene = useCallback((scene: BocchiSceneMode) => {
    controllerRef.current?.setScene(scene)
  }, [])

  const getScene = useCallback((): BocchiSceneMode => {
    return controllerRef.current?.getScene() ?? initialScene
  }, [initialScene])

  const setLocale = useCallback((locale: BocchiLocale) => {
    controllerRef.current?.setLocale(locale)
  }, [])

  const getLocale = useCallback((): BocchiLocale => {
    return controllerRef.current?.getLocale() ?? initialLocale
  }, [initialLocale])

  const replaySplash = useCallback(() => {
    controllerRef.current?.replaySplash()
  }, [])

  const replayEntrance = useCallback(() => {
    controllerRef.current?.replayEntrance()
  }, [])

  return {
    setScene,
    getScene,
    setLocale,
    getLocale,
    replaySplash,
    replayEntrance
  }
}
