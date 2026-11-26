import { createParallaxController } from './parallax'

export interface LoginStageControllerOptions {
  stage: HTMLElement | null
  artWrap?: HTMLElement | null
  bgLayer?: HTMLElement | null
  pinkBackdrop?: HTMLElement | null
  charLayer?: HTMLElement | null
  card?: HTMLElement | null
  toggleBtn?: HTMLElement | null
  replayBtn?: HTMLElement | null
  initialHidden?: boolean
  autoRevealDelayMs?: number
  lerp?: number
  onCardHiddenChange?: (hidden: boolean) => void
}

export interface LoginStageController {
  mount(): void
  unmount(): void
  setCardHidden(hidden: boolean): void
  isCardHidden(): boolean
  replayIntro(): void
}

/**
 * Pure TypeScript controller orchestrating the Bocchi magazine stage:
 * - GPU pointer parallax for pink backdrop & character layer
 * - Showcase / card visibility toggle with delayed auto-reveal
 * - Intro animation replay
 */
export function createLoginStageController(
  options: LoginStageControllerOptions
): LoginStageController {
  const autoRevealDelayMs = options.autoRevealDelayMs ?? 1050
  let cardHidden = options.initialHidden ?? true
  let autoTimer: ReturnType<typeof setTimeout> | null = null
  let mounted = false

  const parallax = createParallaxController({
    stage: options.stage,
    lerp: options.lerp ?? 0.12,
    layers: () => [
      {
        element: options.pinkBackdrop,
        maxX: -10,
        maxY: -8,
        baseTransform: 'skewX(-6deg)'
      },
      {
        element: options.charLayer,
        maxX: -22,
        maxY: -14
      }
    ]
  })

  function setCardHidden(hidden: boolean): void {
    cardHidden = hidden
    options.card?.classList.toggle('is-hidden', hidden)
    options.artWrap?.classList.toggle('is-showcase', hidden)
    options.toggleBtn?.classList.toggle('active', hidden)
    options.onCardHiddenChange?.(hidden)
  }

  function isCardHidden(): boolean {
    return cardHidden
  }

  function clearAutoTimer(): void {
    if (autoTimer !== null) {
      clearTimeout(autoTimer)
      autoTimer = null
    }
  }

  function scheduleAutoReveal(): void {
    clearAutoTimer()
    if (autoRevealDelayMs <= 0) return
    autoTimer = setTimeout(() => {
      setCardHidden(false)
    }, autoRevealDelayMs)
  }

  function replayIntro(): void {
    setCardHidden(true)
    parallax.reset()
    for (const el of [options.bgLayer, options.artWrap]) {
      if (!el) continue
      el.style.display = 'none'
      void el.offsetHeight
      el.style.display = ''
    }
    scheduleAutoReveal()
  }

  function handleMouseMove(e: MouseEvent): void {
    parallax.handleMouseMove(e)
  }

  function handleMouseLeave(): void {
    parallax.handleMouseLeave()
  }

  function handleToggleClick(): void {
    clearAutoTimer()
    setCardHidden(!cardHidden)
  }

  function handleReplayClick(): void {
    replayIntro()
  }

  function mount(): void {
    if (mounted) return
    mounted = true
    parallax.mount()
    setCardHidden(cardHidden)

    options.stage?.addEventListener('mousemove', handleMouseMove)
    options.stage?.addEventListener('mouseleave', handleMouseLeave)
    options.toggleBtn?.addEventListener('click', handleToggleClick)
    options.replayBtn?.addEventListener('click', handleReplayClick)

    if (cardHidden) {
      scheduleAutoReveal()
    }
  }

  function unmount(): void {
    if (!mounted) return
    mounted = false
    clearAutoTimer()
    parallax.unmount()

    options.stage?.removeEventListener('mousemove', handleMouseMove)
    options.stage?.removeEventListener('mouseleave', handleMouseLeave)
    options.toggleBtn?.removeEventListener('click', handleToggleClick)
    options.replayBtn?.removeEventListener('click', handleReplayClick)
  }

  return {
    mount,
    unmount,
    setCardHidden,
    isCardHidden,
    replayIntro
  }
}
