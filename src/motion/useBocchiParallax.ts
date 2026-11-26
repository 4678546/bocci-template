import { onMounted, onUnmounted, type Ref } from 'vue'
import { createParallaxController, type ParallaxLayerConfig } from './parallax'

export interface UseBocchiParallaxOptions {
  stageRef?: Ref<HTMLElement | null>
  layers: () => ParallaxLayerConfig[]
  lerp?: number
  epsilon?: number
}

/**
 * Vue 3 composable wrapping `createParallaxController` with zero reactive overhead.
 */
export function useBocchiParallax(options: UseBocchiParallaxOptions) {
  const controller = createParallaxController({
    stage: () => options.stageRef?.value ?? null,
    layers: options.layers,
    lerp: options.lerp,
    epsilon: options.epsilon
  })

  onMounted(() => {
    controller.mount()
  })

  onUnmounted(() => {
    controller.unmount()
  })

  return {
    onMouseMove: (e: MouseEvent) => controller.handleMouseMove(e),
    onMouseLeave: () => controller.handleMouseLeave(),
    resetParallax: () => controller.reset()
  }
}
