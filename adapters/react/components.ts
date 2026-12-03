import {
  createElement,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type CSSProperties,
  type ForwardRefExoticComponent,
  type RefAttributes
} from 'react'
import { createBocchiShowcase, type BocchiShowcaseOptions } from '../../src/scenes/app'
import { createMisayosStage, type MisayosStageOptions } from '../../src/scenes/misayos'
import { createPoulsenStage, type PoulsenStageOptions } from '../../src/scenes/poulsen'
import { createBocchiSplash, type BocchiSplashController, type BocchiSplashOptions } from '../../src/scenes/splash'
import type { BocchiSceneMode, BocchiStageController } from '../../src/scenes/types'

export interface BocchiShowcaseHandle {
  setScene(scene: BocchiSceneMode): void
  getScene(): BocchiSceneMode
  replaySplash(): void
  replayEntrance(): void
}

export interface BocchiStageHandle {
  replayEntrance(): void
  resize(): void
}

export interface BocchiSplashHandle {
  replay(): void
  setProgress(progress01: number): void
  triggerFadeOut(): void
}

export type BocchiShowcaseProps = Omit<BocchiShowcaseOptions, 'container' | 'initialScene'> & {
  scene?: BocchiSceneMode
  className?: string
  style?: CSSProperties
}

export type BocchiMisayosStageProps = Omit<MisayosStageOptions, 'container'> & {
  className?: string
  style?: CSSProperties
}

export type BocchiPoulsenStageProps = Omit<PoulsenStageOptions, 'container'> & {
  className?: string
  style?: CSSProperties
}

export type BocchiSplashProps = Omit<BocchiSplashOptions, 'container'> & {
  className?: string
  style?: CSSProperties
}

export interface BocchiHairCubesProps {
  size?: number
  className?: string
  style?: CSSProperties
}

const WRAPPER_STYLE: CSSProperties = {
  position: 'relative',
  width: '100%',
  height: '100%',
  overflow: 'hidden'
}

export const BocchiShowcase: ForwardRefExoticComponent<
  BocchiShowcaseProps & RefAttributes<BocchiShowcaseHandle>
> = forwardRef<BocchiShowcaseHandle, BocchiShowcaseProps>((props, ref) => {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const controllerRef = useRef<ReturnType<typeof createBocchiShowcase> | null>(null)
  const onActionRef = useRef(props.onAction)
  const onSceneChangeRef = useRef(props.onSceneChange)
  onActionRef.current = props.onAction
  onSceneChangeRef.current = props.onSceneChange

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const ctrl = createBocchiShowcase({
      container: el,
      initialScene: props.scene ?? 'misayos',
      showSplash: props.showSplash,
      splashDurationMs: props.splashDurationMs,
      tapToStartText: props.tapToStartText,
      assets: props.assets,
      misayosOptions: props.misayosOptions,
      poulsenOptions: props.poulsenOptions,
      onSceneChange: (next) => onSceneChangeRef.current?.(next),
      onAction: (id, item, scene) => onActionRef.current?.(id, item, scene)
    })
    controllerRef.current = ctrl
    ctrl.mount()
    return () => {
      ctrl.unmount()
      controllerRef.current = null
    }
    // Mount once per container lifecycle
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (props.scene && controllerRef.current) {
      controllerRef.current.setScene(props.scene)
    }
  }, [props.scene])

  useImperativeHandle(
    ref,
    () => ({
      setScene: (scene) => controllerRef.current?.setScene(scene),
      getScene: () => controllerRef.current?.getScene() ?? props.scene ?? 'misayos',
      replaySplash: () => controllerRef.current?.replaySplash(),
      replayEntrance: () => controllerRef.current?.replayEntrance()
    }),
    [props.scene]
  )

  return createElement('div', {
    ref: containerRef,
    className: props.className,
    style: props.style ? { ...WRAPPER_STYLE, ...props.style } : WRAPPER_STYLE
  })
})
BocchiShowcase.displayName = 'BocchiShowcase'

export const BocchiMisayosStage: ForwardRefExoticComponent<
  BocchiMisayosStageProps & RefAttributes<BocchiStageHandle>
> = forwardRef<BocchiStageHandle, BocchiMisayosStageProps>((props, ref) => {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const stageRef = useRef<BocchiStageController | null>(null)
  const onActionRef = useRef(props.onAction)
  onActionRef.current = props.onAction

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const stage = createMisayosStage({
      ...props,
      container: el,
      onAction: (id, item) => onActionRef.current?.(id, item)
    })
    stageRef.current = stage
    stage.mount()
    return () => {
      stage.unmount()
      stageRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useImperativeHandle(
    ref,
    () => ({
      replayEntrance: () => stageRef.current?.replayEntrance(),
      resize: () => stageRef.current?.resize()
    }),
    []
  )

  return createElement('div', {
    ref: containerRef,
    className: props.className,
    style: props.style ? { ...WRAPPER_STYLE, ...props.style } : WRAPPER_STYLE
  })
})
BocchiMisayosStage.displayName = 'BocchiMisayosStage'

export const BocchiPoulsenStage: ForwardRefExoticComponent<
  BocchiPoulsenStageProps & RefAttributes<BocchiStageHandle>
> = forwardRef<BocchiStageHandle, BocchiPoulsenStageProps>((props, ref) => {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const stageRef = useRef<BocchiStageController | null>(null)
  const onActionRef = useRef(props.onAction)
  onActionRef.current = props.onAction

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const stage = createPoulsenStage({
      ...props,
      container: el,
      onAction: (id, item) => onActionRef.current?.(id, item)
    })
    stageRef.current = stage
    stage.mount()
    return () => {
      stage.unmount()
      stageRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useImperativeHandle(
    ref,
    () => ({
      replayEntrance: () => stageRef.current?.replayEntrance(),
      resize: () => stageRef.current?.resize()
    }),
    []
  )

  return createElement('div', {
    ref: containerRef,
    className: props.className,
    style: props.style ? { ...WRAPPER_STYLE, ...props.style } : WRAPPER_STYLE
  })
})
BocchiPoulsenStage.displayName = 'BocchiPoulsenStage'

export const BocchiSplash: ForwardRefExoticComponent<
  BocchiSplashProps & RefAttributes<BocchiSplashHandle>
> = forwardRef<BocchiSplashHandle, BocchiSplashProps>((props, ref) => {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const splashRef = useRef<BocchiSplashController | null>(null)
  const onBeginFadeOutRef = useRef(props.onBeginFadeOut)
  const onFinishRef = useRef(props.onFinish)
  onBeginFadeOutRef.current = props.onBeginFadeOut
  onFinishRef.current = props.onFinish

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const splash = createBocchiSplash({
      ...props,
      container: el,
      onBeginFadeOut: () => onBeginFadeOutRef.current?.(),
      onFinish: () => onFinishRef.current?.()
    })
    splashRef.current = splash
    splash.mount()
    return () => {
      splash.unmount()
      splashRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useImperativeHandle(
    ref,
    () => ({
      replay: () => splashRef.current?.replay(),
      setProgress: (p) => splashRef.current?.setProgress(p),
      triggerFadeOut: () => splashRef.current?.triggerFadeOut()
    }),
    []
  )

  return createElement('div', {
    ref: containerRef,
    className: props.className,
    style: props.style ? { ...WRAPPER_STYLE, ...props.style } : WRAPPER_STYLE
  })
})
BocchiSplash.displayName = 'BocchiSplash'

export function BocchiHairCubes(props: BocchiHairCubesProps) {
  const px = `${props.size ?? 7}px`
  const cls = props.className ? `bocchi-hair-cubes ${props.className}` : 'bocchi-hair-cubes'
  return createElement(
    'span',
    { className: cls, style: props.style, 'aria-hidden': 'true' },
    createElement('span', { className: 'cube-yellow', style: { width: px, height: px } }),
    createElement('span', { className: 'cube-blue', style: { width: px, height: px } })
  )
}
