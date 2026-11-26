import { useCallback, useEffect, useMemo, useRef, type RefObject } from 'react'
import {
  createParallaxController,
  type ParallaxLayerConfig
} from '../../src/motion/parallax'

export interface UseReactBocchiParallaxOptions {
  stageRef?: RefObject<HTMLElement | null>
  layers: () => ParallaxLayerConfig[]
  lerp?: number
  epsilon?: number
}

/**
 * React hook wrapping `createParallaxController` with zero React state re-renders.
 */
export function useBocchiParallax(options: UseReactBocchiParallaxOptions) {
  const layersFnRef = useRef(options.layers)
  layersFnRef.current = options.layers

  const controller = useMemo(
    () =>
      createParallaxController({
        layers: () => layersFnRef.current(),
        lerp: options.lerp,
        epsilon: options.epsilon
      }),
    [options.lerp, options.epsilon]
  )

  useEffect(() => {
    controller.mount()
    return () => controller.unmount()
  }, [controller])

  const onMouseMove = useCallback(
    (e: { nativeEvent: MouseEvent }) => controller.handleMouseMove(e.nativeEvent),
    [controller]
  )

  const onMouseLeave = useCallback(() => controller.handleMouseLeave(), [controller])
  const resetParallax = useCallback(() => controller.reset(), [controller])

  return {
    onMouseMove,
    onMouseLeave,
    resetParallax
  }
}
