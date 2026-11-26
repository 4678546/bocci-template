export interface ParallaxLayerConfig {
  element: HTMLElement | null | undefined
  maxX: number
  maxY: number
  baseTransform?: string
}

export interface ParallaxControllerOptions {
  stage?: HTMLElement | null | (() => HTMLElement | null)
  layers: () => ParallaxLayerConfig[]
  lerp?: number
  epsilon?: number
}

export interface ParallaxController {
  mount(): void
  unmount(): void
  handleMouseMove(e: MouseEvent): void
  handleMouseLeave(): void
  reset(): void
  refreshBounds(): void
}

/**
 * Check whether the user prefers reduced motion. Safe during SSR.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * High-FPS GPU parallax controller using `requestAnimationFrame` + Lerp.
 * Decoupled from reactive framework state and stops `rAF` automatically when idle.
 */
export function createParallaxController(options: ParallaxControllerOptions): ParallaxController {
  const lerp = options.lerp ?? 0.12
  const epsilon = options.epsilon ?? 0.001

  let stageWidth = 1
  let stageHeight = 1
  let targetX = 0
  let targetY = 0
  let currentX = 0
  let currentY = 0
  let rafId: number | null = null
  let mounted = false

  function resolveStage(): HTMLElement | null {
    if (typeof options.stage === 'function') {
      return options.stage()
    }
    return options.stage ?? null
  }

  function refreshBounds(): void {
    if (typeof window === 'undefined') return
    const stageEl = resolveStage()
    stageWidth = stageEl?.clientWidth || window.innerWidth || 1
    stageHeight = stageEl?.clientHeight || window.innerHeight || 1
  }

  function applyTransforms(x: number, y: number): void {
    const layers = options.layers()
    for (const layer of layers) {
      if (!layer.element) continue
      const tx = (x * layer.maxX).toFixed(2)
      const ty = (y * layer.maxY).toFixed(2)
      const base = layer.baseTransform ? ` ${layer.baseTransform}` : ''
      layer.element.style.transform = `translate3d(${tx}px, ${ty}px, 0)${base}`
    }
  }

  function stopLoop(): void {
    if (rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId)
    }
    rafId = null
  }

  function step(): void {
    currentX += (targetX - currentX) * lerp
    currentY += (targetY - currentY) * lerp

    const settled =
      Math.abs(targetX - currentX) < epsilon && Math.abs(targetY - currentY) < epsilon

    if (settled) {
      currentX = targetX
      currentY = targetY
      applyTransforms(currentX, currentY)
      rafId = null
      return
    }

    applyTransforms(currentX, currentY)
    if (typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(step)
    }
  }

  function scheduleLoop(): void {
    if (rafId !== null || typeof requestAnimationFrame !== 'function') return
    rafId = requestAnimationFrame(step)
  }

  function handleMouseMove(e: MouseEvent): void {
    if (prefersReducedMotion()) return
    const nx = (e.clientX / stageWidth - 0.5) * 2
    const ny = (e.clientY / stageHeight - 0.5) * 2
    targetX = Math.max(-1, Math.min(1, nx))
    targetY = Math.max(-1, Math.min(1, ny))
    scheduleLoop()
  }

  function handleMouseLeave(): void {
    targetX = 0
    targetY = 0
    scheduleLoop()
  }

  function reset(): void {
    stopLoop()
    targetX = 0
    targetY = 0
    currentX = 0
    currentY = 0
    applyTransforms(0, 0)
  }

  function mount(): void {
    if (mounted) return
    mounted = true
    refreshBounds()
    if (typeof window !== 'undefined') {
      window.addEventListener('resize', refreshBounds, { passive: true })
    }
  }

  function unmount(): void {
    if (!mounted) return
    mounted = false
    stopLoop()
    if (typeof window !== 'undefined') {
      window.removeEventListener('resize', refreshBounds)
    }
  }

  return {
    mount,
    unmount,
    handleMouseMove,
    handleMouseLeave,
    reset,
    refreshBounds
  }
}
