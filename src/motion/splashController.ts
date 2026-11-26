import { getBocchiMessages, type BocchiLocale } from '../i18n/messages'
import { BOCCHI_SPLASH_FINISHED_EVENT, BOCCHI_SPLASH_REPLAY_EVENT } from './splashEvents'

export interface SplashCurtainOptions {
  container?: HTMLElement
  locale?: BocchiLocale
  brandTag?: string
  tapToStartText?: string
  skipHintText?: string
  spriteSrc?: string
  sessionKey?: string
  durationMs?: number
  oncePerSession?: boolean
  onFinish?: () => void
}

export interface SplashCurtainController {
  mount(): void
  unmount(): void
  replay(): void
  dismiss(): void
}

/**
 * Framework-agnostic DOM controller for the Bocchi opening splash curtain.
 */
export function createSplashCurtain(options: SplashCurtainOptions = {}): SplashCurtainController {
  const msgs = getBocchiMessages(options.locale)
  const brandTag = options.brandTag ?? msgs.splashBrandTag
  const tapToStartText = options.tapToStartText ?? msgs.splashTapToStart
  const skipHintText = options.skipHintText ?? msgs.splashSkipHint
  const spriteSrc = options.spriteSrc ?? '/bocchi/bocchi_loading.png'
  const sessionKey = options.sessionKey ?? 'bocchi_ui_splash_seen'
  const durationMs = options.durationMs ?? 920
  const oncePerSession = options.oncePerSession ?? true

  let rootEl: HTMLDivElement | null = null
  let fillEl: HTMLDivElement | null = null
  let runnerEl: HTMLDivElement | null = null
  let spriteHostEl: HTMLDivElement | null = null
  let percentEl: HTMLSpanElement | null = null
  let tapPromptEl: HTMLDivElement | null = null

  let visible = false
  let exiting = false
  let ready = false
  let rafId: number | null = null
  let closeTimer: ReturnType<typeof setTimeout> | null = null
  let mounted = false

  function updateProgress(pct: number): void {
    const clamped = Math.max(0, Math.min(100, Math.round(pct)))
    if (fillEl) fillEl.style.width = `${clamped}%`
    if (runnerEl) runnerEl.style.left = `calc(${clamped}% - 14px)`
    if (percentEl) percentEl.textContent = `${clamped}%`
  }

  function markReady(): void {
    ready = true
    updateProgress(100)
    rootEl?.classList.add('ready')
    tapPromptEl?.classList.add('active')
  }

  function removeDom(): void {
    if (rootEl && rootEl.parentNode) {
      rootEl.parentNode.removeChild(rootEl)
    }
    rootEl = null
    fillEl = null
    runnerEl = null
    spriteHostEl = null
    percentEl = null
    tapPromptEl = null
  }

  function dismiss(): void {
    if (!visible || exiting) return
    exiting = true
    if (rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId)
      rafId = null
    }
    try {
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.setItem(sessionKey, '1')
      }
    } catch {
      // Ignore restricted storage environments
    }
    rootEl?.classList.add('exiting')
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(BOCCHI_SPLASH_FINISHED_EVENT))
    }
    options.onFinish?.()

    closeTimer = setTimeout(() => {
      visible = false
      exiting = false
      removeDom()
    }, 460)
  }

  function handleBackdropClick(): void {
    if (!ready) {
      if (rafId !== null && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(rafId)
        rafId = null
      }
      markReady()
      return
    }
    dismiss()
  }

  function handleKeydown(e: KeyboardEvent): void {
    if (!visible) return
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
      e.preventDefault()
      dismiss()
    }
  }

  function probeSprite(): void {
    if (typeof Image === 'undefined' || !spriteHostEl) return
    const img = new Image()
    img.onload = () => {
      if (!spriteHostEl) return
      spriteHostEl.innerHTML = ''
      const sprite = document.createElement('div')
      sprite.className = 'splash-sprite'
      sprite.style.backgroundImage = `url('${spriteSrc}')`
      spriteHostEl.appendChild(sprite)
    }
    img.onerror = () => {
      if (!spriteHostEl) return
      spriteHostEl.innerHTML = '<span class="splash-runner-dot"></span>'
    }
    img.src = spriteSrc
  }

  function buildDom(): void {
    if (typeof document === 'undefined') return
    removeDom()

    const host = options.container ?? document.body
    const curtain = document.createElement('div')
    curtain.className = 'bocchi-splash-curtain'
    curtain.setAttribute('role', 'button')
    curtain.setAttribute('tabindex', '0')
    curtain.addEventListener('click', handleBackdropClick)

    const blinds = document.createElement('div')
    blinds.className = 'splash-blinds'
    blinds.setAttribute('aria-hidden', 'true')

    const center = document.createElement('div')
    center.className = 'splash-center'

    const tag = document.createElement('div')
    tag.className = 'splash-brand-tag'
    tag.innerHTML =
      '<span class="bocchi-hair-cubes" aria-hidden="true">' +
      '<span class="cube-yellow"></span>' +
      '<span class="cube-blue"></span>' +
      '</span>'
    const tagText = document.createElement('span')
    tagText.textContent = brandTag
    tag.appendChild(tagText)

    const progressWrap = document.createElement('div')
    progressWrap.className = 'splash-progress-wrap'

    const track = document.createElement('div')
    track.className = 'splash-progress-track'

    const fill = document.createElement('div')
    fill.className = 'splash-progress-fill'

    const runner = document.createElement('div')
    runner.className = 'splash-runner'
    runner.innerHTML = '<span class="splash-runner-dot"></span>'

    track.appendChild(fill)
    track.appendChild(runner)

    const percent = document.createElement('span')
    percent.className = 'splash-percent'
    percent.textContent = '0%'

    progressWrap.appendChild(track)
    progressWrap.appendChild(percent)

    const prompt = document.createElement('div')
    prompt.className = 'splash-tap-prompt'
    const glow = document.createElement('div')
    glow.className = 'tap-glow-text'
    glow.textContent = tapToStartText
    const hint = document.createElement('div')
    hint.className = 'tap-sub-hint'
    hint.textContent = skipHintText
    prompt.appendChild(glow)
    prompt.appendChild(hint)

    center.appendChild(tag)
    center.appendChild(progressWrap)
    center.appendChild(prompt)

    curtain.appendChild(blinds)
    curtain.appendChild(center)
    host.appendChild(curtain)

    rootEl = curtain
    fillEl = fill
    runnerEl = runner
    spriteHostEl = runner
    percentEl = percent
    tapPromptEl = prompt
  }

  function startAnimation(): void {
    if (rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId)
      rafId = null
    }
    const start = typeof performance !== 'undefined' ? performance.now() : Date.now()
    const tick = (now: number) => {
      const elapsed = now - start
      const ratio = Math.min(1, elapsed / durationMs)
      const eased = 1 - Math.pow(1 - ratio, 3)
      updateProgress(eased * 100)
      if (ratio < 1) {
        rafId = requestAnimationFrame(tick)
      } else {
        rafId = null
        markReady()
      }
    }
    if (typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(tick)
    } else {
      markReady()
    }
  }

  function replay(): void {
    if (closeTimer) {
      clearTimeout(closeTimer)
      closeTimer = null
    }
    exiting = false
    ready = false
    visible = true
    buildDom()
    updateProgress(0)
    probeSprite()
    startAnimation()
  }

  function mount(): void {
    if (mounted || typeof window === 'undefined') return
    mounted = true
    window.addEventListener('keydown', handleKeydown)
    window.addEventListener(BOCCHI_SPLASH_REPLAY_EVENT, replay)

    if (oncePerSession) {
      try {
        if (typeof sessionStorage !== 'undefined' && sessionStorage.getItem(sessionKey) === '1') {
          return
        }
      } catch {
        // Ignore restricted storage environments
      }
    }
    replay()
  }

  function unmount(): void {
    if (!mounted) return
    mounted = false
    if (rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId)
      rafId = null
    }
    if (closeTimer) {
      clearTimeout(closeTimer)
      closeTimer = null
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', handleKeydown)
      window.removeEventListener(BOCCHI_SPLASH_REPLAY_EVENT, replay)
    }
    visible = false
    exiting = false
    removeDom()
  }

  return {
    mount,
    unmount,
    replay,
    dismiss
  }
}
