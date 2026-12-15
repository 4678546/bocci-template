import {
  BezierAnimation,
  BezierControlPoints,
  BreathingUtil,
  clamp,
  lerp,
  rgba
} from '../animation/bezier'
import { drawRoundedRectPath } from '../animation/geometry'
import {
  createTintedImageCanvas,
  getCachedBocchiImage,
  loadBocchiImage,
  preloadBocchiAssets
} from '../assets/loader'
import { getBocchiMessages, resolveBocchiLocale, type BocchiLocale } from '../i18n/messages'
import {
  BOCCHI_FONT_DISPLAY,
  computeFrameMetrics,
  computeMainMenuLogoRect,
  computeStageViewport,
  resolveBocchiAssets,
  type BocchiAssetPaths
} from './types'

export interface BocchiSplashOptions {
  container?: HTMLElement
  assets?: BocchiAssetPaths
  locale?: BocchiLocale
  tapToStartText?: string
  durationMs?: number
  autoStart?: boolean
  preloadAssets?: boolean
  onBeginFadeOut?: () => void
  onFinish?: () => void
}

export interface BocchiSplashController {
  mount(): void
  unmount(): void
  replay(): void
  setProgress(progress01: number): void
  triggerFadeOut(force?: boolean): void
  setLocale(locale: BocchiLocale): void
}

const BRAND_BG = '#1F1F1F'
const LOADING_FRAMES = 20
const LOADING_FRAME_SIZE = 90
const LOADING_FRAME_INTERVAL_MS = 1000 / 20

/**
 * 1:1 Canvas 2D port of upstream `SplashUI.java` + `LoadingAnimateRenderer.java`:
 * - `#1F1F1F` backdrop
 * - `destination-out` sprite-cutout rounded progress bar with 20-frame running Bocchi
 * - Glowing breathing `TAP TO START`
 * - Shared-element `logo.png` Bezier flight to main menu top-left
 */
export function createBocchiSplash(options: BocchiSplashOptions = {}): BocchiSplashController {
  const assets = resolveBocchiAssets(options.assets)
  let activeLocale: BocchiLocale = resolveBocchiLocale(options.locale)
  let tapText = options.tapToStartText ?? getBocchiMessages(activeLocale).splashTapToStart
  const durationMs = options.durationMs ?? 1350
  const autoStart = options.autoStart ?? true
  const preloadEnabled = options.preloadAssets ?? true

  let canvas: HTMLCanvasElement | null = null
  let ctx: CanvasRenderingContext2D | null = null
  let maskCanvas: HTMLCanvasElement | null = null
  let maskCtx: CanvasRenderingContext2D | null = null
  let rafId: number | null = null
  let mounted = false
  let active = false

  let logoCanvas: HTMLCanvasElement | null = null
  let spriteImg: HTMLImageElement | null = null

  let startMs = 0
  let externalProgress: number | null = null
  let currentProgress = 0
  let targetLoadProgress = preloadEnabled ? 0 : 1
  let assetsReady = !preloadEnabled
  let preloadRunId = 0
  let waitingForInput = false
  let fadingOut = false

  let progressAnim: BezierAnimation<number> | null = null
  let globalAlphaAnim: BezierAnimation<number> | null = null
  let logoAnimation: BezierAnimation<number> | null = null
  let breathingText: BreathingUtil | null = null

  let metrics = computeFrameMetrics(1280, 720)

  function updateCanvasSize(): void {
    if (!canvas || typeof window === 'undefined') return
    const host = options.container ?? document.body
    const rect =
      host === document.body
        ? { width: window.innerWidth, height: window.innerHeight }
        : host.getBoundingClientRect()
    metrics = computeFrameMetrics(rect.width || window.innerWidth, rect.height || window.innerHeight)

    const targetW = Math.round(metrics.cssWidth * metrics.dpr)
    const targetH = Math.round(metrics.cssHeight * metrics.dpr)
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW
      canvas.height = targetH
    }
    if (maskCanvas && (maskCanvas.width !== targetW || maskCanvas.height !== targetH)) {
      maskCanvas.width = targetW
      maskCanvas.height = targetH
    }
  }

  function onOKToFadeOut(now: number): void {
    waitingForInput = true
    if (canvas) {
      canvas.style.cursor = 'pointer'
    }
    progressAnim = BezierAnimation.createFloat(0, 1, 500, BezierControlPoints.CUBIC_OUT).start(now)
    breathingText = new BreathingUtil(1000, 0.65, 1.0, now)
  }

  function triggerFadeOut(force = false): void {
    if (!active || fadingOut) return
    if (!waitingForInput && !force) return
    if (!waitingForInput) {
      currentProgress = 1
      onOKToFadeOut(performance.now())
    }
    waitingForInput = false
    fadingOut = true
    options.onBeginFadeOut?.()

    const now = performance.now()
    globalAlphaAnim = BezierAnimation.createFloat(0, 250, 1000, BezierControlPoints.EASE_IN_OUT)
    globalAlphaAnim.set(255, now)
  }

  function handlePointerDown(): void {
    if (!active || !waitingForInput || fadingOut) return
    triggerFadeOut()
  }

  function handleKeyDown(e: KeyboardEvent): void {
    if (!active || !waitingForInput || fadingOut) return
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
      e.preventDefault()
      triggerFadeOut()
    }
  }

  function stopLoop(): void {
    if (rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId)
      rafId = null
    }
  }

  function renderFrame(now: number): void {
    if (!active || !ctx || !canvas) return
    updateCanvasSize()

    const W = metrics.scaledWidth
    const H = metrics.scaledHeight
    const vp = computeStageViewport(metrics)
    const midX = vp.isPortrait ? W / 2 : vp.stageX + vp.stageW / 2
    const midY = vp.isPortrait ? H / 2 : vp.stageY + vp.stageH / 2
    const spacing = vp.isPortrait
      ? Math.min(W * 0.28, H * 0.065)
      : Math.min(vp.stageW * 0.75, vp.stageH) * 0.25 * 0.5
    const fontHeight = vp.isPortrait ? 11 : 9.4
    const tapFontPx = vp.isPortrait ? 11 : 7.5

    const iLogoW = vp.isPortrait ? Math.min(W * 0.56, 136) : 94
    const iLogoH = iLogoW * 0.317
    const iLogoX = midX - iLogoW / 2
    const iLogoY = midY - fontHeight - spacing
    const targetLogo = computeMainMenuLogoRect(W, H, vp)

    if (externalProgress !== null) {
      currentProgress = clamp(externalProgress, 0, 1)
    } else if (!waitingForInput && !fadingOut) {
      const timeRatio = clamp((now - startMs) / Math.max(400, durationMs), 0, 1)
      const easedTime = 1 - Math.pow(1 - timeRatio, 3)
      const target = assetsReady ? easedTime : Math.min(targetLoadProgress * 0.96, easedTime)
      currentProgress += (target - currentProgress) * 0.2
      if (assetsReady && timeRatio >= 1 && currentProgress >= 0.992) {
        currentProgress = 1
        onOKToFadeOut(now)
      }
    }

    progressAnim?.update(now)
    globalAlphaAnim?.update(now)
    if (globalAlphaAnim && globalAlphaAnim.getProgress() >= 0.1 && !logoAnimation) {
      logoAnimation = BezierAnimation.createFloat(
        0,
        1,
        1000,
        new BezierControlPoints(0.9, 0.0, 0.1, 1.0)
      )
      logoAnimation.set(1, now)
    }
    logoAnimation?.update(now)

    const globalAlpha = globalAlphaAnim
      ? clamp((255 - globalAlphaAnim.getCurrentValue()) / 255, 0, 1)
      : 1

    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    const scale = metrics.dpr * metrics.unitScale
    ctx.save()
    ctx.scale(scale, scale)

    // Backdrop fade layer
    ctx.save()
    ctx.globalAlpha = globalAlpha
    ctx.fillStyle = BRAND_BG
    ctx.fillRect(0, 0, W, H)

    const posX = vp.isPortrait ? W * 0.14 : vp.stageX + vp.stageW * 0.2
    const barMaxW = vp.isPortrait ? W * 0.72 : vp.stageW * 0.6
    const posY = midY + spacing + fontHeight / 2
    const barW = barMaxW * currentProgress
    const barFadeAlpha = 1 - (progressAnim ? progressAnim.getCurrentValue() : 0)

    const frameIndex = Math.floor(now / LOADING_FRAME_INTERVAL_MS) % LOADING_FRAMES
    const runnerX = posX + barW - fontHeight * 1.5
    const runnerY = posY - fontHeight * 1.5
    const runnerSize = fontHeight * 2.5

    if (barFadeAlpha > 0.004) {
      if (maskCanvas && maskCtx) {
        maskCtx.setTransform(1, 0, 0, 1, 0, 0)
        maskCtx.clearRect(0, 0, maskCanvas.width, maskCanvas.height)
        maskCtx.save()
        maskCtx.scale(scale, scale)

        if (barW > 0.5) {
          maskCtx.fillStyle = '#FFFFFF'
          drawRoundedRectPath(maskCtx, posX, posY, barW, fontHeight, 15)
          maskCtx.fill()
        }

        if (spriteImg) {
          maskCtx.globalCompositeOperation = 'destination-out'
          maskCtx.drawImage(
            spriteImg,
            frameIndex * LOADING_FRAME_SIZE,
            0,
            LOADING_FRAME_SIZE,
            LOADING_FRAME_SIZE,
            runnerX,
            runnerY,
            runnerSize,
            runnerSize
          )
          maskCtx.globalCompositeOperation = 'source-over'
        }
        maskCtx.restore()

        ctx.save()
        ctx.globalAlpha = globalAlpha * barFadeAlpha
        ctx.drawImage(maskCanvas, 0, 0, W, H)
        ctx.restore()
      }

      if (spriteImg) {
        ctx.save()
        ctx.globalAlpha = globalAlpha * barFadeAlpha
        ctx.drawImage(
          spriteImg,
          frameIndex * LOADING_FRAME_SIZE,
          0,
          LOADING_FRAME_SIZE,
          LOADING_FRAME_SIZE,
          runnerX,
          runnerY,
          runnerSize,
          runnerSize
        )
        ctx.restore()
      }
    }

    if (progressAnim && breathingText) {
      const textAlpha = progressAnim.getCurrentValue() * breathingText.getCurrentValue(now)
      if (textAlpha > 0.004) {
        ctx.save()
        ctx.globalAlpha = globalAlpha
        ctx.font = `400 ${tapFontPx}px ${BOCCHI_FONT_DISPLAY}`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'top'
        ctx.shadowColor = rgba(0xffffff, textAlpha * 0.9)
        ctx.shadowBlur = 10 * metrics.unitScale
        ctx.fillStyle = rgba(0xffffff, textAlpha)
        ctx.fillText(tapText, midX, posY + tapFontPx * 0.25)
        ctx.restore()
      }
    }

    ctx.restore() // end backdrop globalAlpha

    // Shared-element logo flight (drawn outside backdrop fade, matching SplashUI.java)
    if (logoCanvas) {
      const t = logoAnimation ? logoAnimation.getCurrentValue() : 0
      const lx = lerp(t, iLogoX, targetLogo.x)
      const ly = lerp(t, iLogoY, targetLogo.y)
      const lw = lerp(t, iLogoW, targetLogo.w)
      const lh = lerp(t, iLogoH, targetLogo.h)
      ctx.drawImage(logoCanvas, lx, ly, lw, lh)
    }

    ctx.restore()

    const fadeDone = globalAlphaAnim ? globalAlphaAnim.isComplete() : false
    const logoDone = logoAnimation ? logoAnimation.isComplete() : false
    if (fadingOut && fadeDone && logoDone) {
      active = false
      stopLoop()
      if (canvas.parentNode) {
        canvas.parentNode.removeChild(canvas)
      }
      options.onFinish?.()
      return
    }

    rafId = requestAnimationFrame(renderFrame)
  }

  function replay(): void {
    if (typeof document === 'undefined' || typeof window === 'undefined') return
    stopLoop()
    const host = options.container ?? document.body
    if (!canvas) {
      canvas = document.createElement('canvas')
      canvas.style.position = host === document.body ? 'fixed' : 'absolute'
      canvas.style.inset = '0'
      canvas.style.width = '100%'
      canvas.style.height = '100%'
      canvas.style.zIndex = '40'
      canvas.style.cursor = 'wait'
      canvas.style.display = 'block'
      canvas.addEventListener('pointerdown', handlePointerDown)
      ctx = canvas.getContext('2d')

      maskCanvas = document.createElement('canvas')
      maskCtx = maskCanvas.getContext('2d')
    }
    if (!canvas.parentNode) {
      host.appendChild(canvas)
    }

    startMs = performance.now()
    currentProgress = 0
    waitingForInput = false
    fadingOut = false
    progressAnim = null
    globalAlphaAnim = null
    logoAnimation = null
    breathingText = null
    active = true
    if (canvas) {
      canvas.style.cursor = externalProgress !== null && externalProgress >= 1 ? 'pointer' : 'wait'
    }

    startPreload()
    rafId = requestAnimationFrame(renderFrame)
  }

  function startPreload(): void {
    const cachedLogo = getCachedBocchiImage(assets.logo)
    if (cachedLogo && !logoCanvas) {
      logoCanvas = createTintedImageCanvas(cachedLogo, '#FFFFFF')
    }
    const cachedSprite = getCachedBocchiImage(assets.bocchiLoading)
    if (cachedSprite && !spriteImg) {
      spriteImg = cachedSprite
    }

    void loadBocchiImage(assets.logo).then((img) => {
      if (img && !logoCanvas) logoCanvas = createTintedImageCanvas(img, '#FFFFFF')
    })
    void loadBocchiImage(assets.bocchiLoading).then((img) => {
      if (img) spriteImg = img
    })

    if (!preloadEnabled || externalProgress !== null) {
      assetsReady = true
      targetLoadProgress = 1
      return
    }

    assetsReady = false
    targetLoadProgress = 0
    const runId = ++preloadRunId
    void preloadBocchiAssets(options.assets, {
      onProgress: (info) => {
        if (!mounted || runId !== preloadRunId) return
        targetLoadProgress = info.progress
      }
    }).then((preloaded) => {
      if (!mounted || runId !== preloadRunId) return
      if (preloaded.canvases.logoWhiteCanvas) {
        logoCanvas = preloaded.canvases.logoWhiteCanvas
      }
      if (preloaded.images.bocchiLoading) {
        spriteImg = preloaded.images.bocchiLoading
      }
      targetLoadProgress = 1
      assetsReady = true
    })
  }

  function mount(): void {
    if (mounted || typeof window === 'undefined') return
    mounted = true
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('resize', updateCanvasSize, { passive: true })

    if (autoStart) {
      replay()
    } else {
      startPreload()
    }
  }

  function unmount(): void {
    if (!mounted) return
    mounted = false
    active = false
    preloadRunId += 1
    stopLoop()
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('resize', updateCanvasSize)
    }
    if (canvas) {
      canvas.removeEventListener('pointerdown', handlePointerDown)
      if (canvas.parentNode) {
        canvas.parentNode.removeChild(canvas)
      }
    }
    canvas = null
    ctx = null
    maskCanvas = null
    maskCtx = null
  }

  function setProgress(progress01: number): void {
    externalProgress = clamp(progress01, 0, 1)
    if (externalProgress >= 1 && !waitingForInput && !fadingOut) {
      onOKToFadeOut(performance.now())
    }
  }

  function setLocale(locale: BocchiLocale): void {
    activeLocale = resolveBocchiLocale(locale)
    tapText = options.tapToStartText ?? getBocchiMessages(activeLocale).splashTapToStart
  }

  return {
    mount,
    unmount,
    replay,
    setProgress,
    triggerFadeOut,
    setLocale
  }
}
