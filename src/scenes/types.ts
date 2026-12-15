import type { BocchiIconName } from '../assets/icons'
import type { BocchiLocale } from '../i18n/messages'

export type BocchiSceneMode = 'misayos' | 'poulsen'

export interface BocchiAssetPaths {
  baseUrl?: string
  bocchi?: string
  bocchiLoading?: string
  logo?: string
  gotoh?: string
  gotohImage1?: string
  gotohImage2?: string
}

export interface ResolvedBocchiAssets {
  bocchi: string
  bocchiLoading: string
  logo: string
  gotoh: string
  gotohImage1: string
  gotohImage2: string
}

export function resolveBocchiAssets(assets?: BocchiAssetPaths): ResolvedBocchiAssets {
  const base = (assets?.baseUrl ?? '/bocchi').replace(/\/+$/, '')
  return {
    bocchi: assets?.bocchi ?? `${base}/bocchi.png`,
    bocchiLoading: assets?.bocchiLoading ?? `${base}/bocchi_loading.png`,
    logo: assets?.logo ?? `${base}/logo.png`,
    gotoh: assets?.gotoh ?? `${base}/gotoh.png`,
    gotohImage1: assets?.gotohImage1 ?? `${base}/gotoh_image_1.png`,
    gotohImage2: assets?.gotohImage2 ?? `${base}/gotoh_image_2.png`
  }
}

export interface MisayosMenuItem {
  id: string
  label: string
  icon: BocchiIconName
}

export interface MisayosIconItem {
  id: string
  icon: BocchiIconName
  label?: string
}

export interface PoulsenMenuItem {
  id: string
  label: string
}

export interface BocchiFrameMetrics {
  cssWidth: number
  cssHeight: number
  dpr: number
  unitScale: number
  scaledWidth: number
  scaledHeight: number
}

export interface BocchiSafeAreaInsets {
  top: number
  right: number
  bottom: number
  left: number
}

export interface BocchiStageViewport {
  fullW: number
  fullH: number
  aspect: number
  isPortrait: boolean
  isCompact: boolean
  isUltrawide: boolean
  safeArea: BocchiSafeAreaInsets
  stageX: number
  stageY: number
  stageW: number
  stageH: number
}

export interface LogoRect {
  x: number
  y: number
  w: number
  h: number
}

export const BOCCHI_FONT_DISPLAY =
  '"Radikal", "Montserrat", "Source Han Sans SC", "Noto Sans SC", "Meiryo", -apple-system, BlinkMacSystemFont, sans-serif'

export const BOCCHI_FONT_SANS =
  '"Source Han Sans SC", "Noto Sans SC", "Noto Sans JP", "Meiryo", "Montserrat", -apple-system, BlinkMacSystemFont, sans-serif'

export const BOCCHI_FONT_JP =
  '"Meiryo", "Noto Sans JP", "Hiragino Kaku Gothic ProN", sans-serif'

export function computeFrameMetrics(
  cssWidth: number,
  cssHeight: number,
  dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1
): BocchiFrameMetrics {
  const safeW = Math.max(1, cssWidth)
  const safeH = Math.max(1, cssHeight)
  const unitScale = Math.max(0.5, Math.min(safeH / 300, safeW / 480))
  return {
    cssWidth: safeW,
    cssHeight: safeH,
    dpr: Math.max(1, dpr),
    unitScale,
    scaledWidth: safeW / unitScale,
    scaledHeight: safeH / unitScale
  }
}

let safeAreaProbeEl: HTMLDivElement | null = null

/**
 * Read CSS `env(safe-area-inset-*)` values in CSS pixels. Safe in SSR.
 */
export function readSafeAreaInsets(): BocchiSafeAreaInsets {
  if (typeof document === 'undefined' || typeof window === 'undefined' || !document.body) {
    return { top: 0, right: 0, bottom: 0, left: 0 }
  }
  if (!safeAreaProbeEl || !safeAreaProbeEl.isConnected) {
    safeAreaProbeEl = document.createElement('div')
    safeAreaProbeEl.setAttribute('aria-hidden', 'true')
    safeAreaProbeEl.style.cssText = [
      'position:fixed',
      'left:-9999px',
      'top:-9999px',
      'width:0',
      'height:0',
      'visibility:hidden',
      'pointer-events:none',
      'padding:env(safe-area-inset-top, 0px) env(safe-area-inset-right, 0px) env(safe-area-inset-bottom, 0px) env(safe-area-inset-left, 0px)'
    ].join(';')
    document.body.appendChild(safeAreaProbeEl)
  }
  const cs = window.getComputedStyle(safeAreaProbeEl)
  return {
    top: parseFloat(cs.paddingTop) || 0,
    right: parseFloat(cs.paddingRight) || 0,
    bottom: parseFloat(cs.paddingBottom) || 0,
    left: parseFloat(cs.paddingLeft) || 0
  }
}

export function computeStageViewport(
  metrics: BocchiFrameMetrics,
  cssSafeArea?: Partial<BocchiSafeAreaInsets>
): BocchiStageViewport {
  const fullW = metrics.scaledWidth
  const fullH = metrics.scaledHeight
  const aspect = metrics.cssWidth / Math.max(1, metrics.cssHeight)
  const isPortrait = aspect < 1.15
  const isCompact = Math.min(metrics.cssWidth, metrics.cssHeight) < 540 || metrics.cssWidth < 768

  const rawSafe = cssSafeArea
    ? {
        top: cssSafeArea.top ?? 0,
        right: cssSafeArea.right ?? 0,
        bottom: cssSafeArea.bottom ?? 0,
        left: cssSafeArea.left ?? 0
      }
    : readSafeAreaInsets()

  const safeArea: BocchiSafeAreaInsets = {
    top: rawSafe.top / metrics.unitScale,
    right: rawSafe.right / metrics.unitScale,
    bottom: rawSafe.bottom / metrics.unitScale,
    left: rawSafe.left / metrics.unitScale
  }
  const innerLeft = safeArea.left
  const innerRight = fullW - safeArea.right
  const innerW = Math.max(1, innerRight - innerLeft)

  if (isPortrait) {
    return {
      fullW,
      fullH,
      aspect,
      isPortrait: true,
      isCompact,
      isUltrawide: false,
      safeArea,
      stageX: 0,
      stageY: 0,
      stageW: fullW,
      stageH: fullH
    }
  }

  if (aspect > 2.15) {
    const stageW = Math.min(innerW, fullH * 2.1)
    const stageH = fullH
    const stageX = innerLeft + (innerW - stageW) / 2
    return {
      fullW,
      fullH,
      aspect,
      isPortrait: false,
      isCompact,
      isUltrawide: stageX - safeArea.left > 14,
      safeArea,
      stageX,
      stageY: 0,
      stageW,
      stageH
    }
  }

  if (aspect < 1.45) {
    const stageW = fullW
    const stageH = fullW / 1.55
    return {
      fullW,
      fullH,
      aspect,
      isPortrait: false,
      isCompact,
      isUltrawide: false,
      safeArea,
      stageX: 0,
      stageY: (fullH - stageH) / 2,
      stageW,
      stageH
    }
  }

  return {
    fullW,
    fullH,
    aspect,
    isPortrait: false,
    isCompact,
    isUltrawide: false,
    safeArea,
    stageX: 0,
    stageY: 0,
    stageW: fullW,
    stageH: fullH
  }
}

/**
 * Shared target logo rect used by both SplashUI handoff and MainMenu LogoComponent.
 */
export function computeMainMenuLogoRect(
  scaledWidth: number,
  scaledHeight: number,
  viewport?: BocchiStageViewport
): LogoRect {
  const isPortrait = viewport
    ? viewport.isPortrait
    : scaledWidth / Math.max(1, scaledHeight) < 1.15

  if (isPortrait) {
    const w = Math.min(92, scaledWidth * 0.22)
    return {
      x: scaledWidth * 0.06,
      y: scaledHeight * 0.032,
      w,
      h: w * 0.317
    }
  }

  if (viewport?.isUltrawide) {
    const w = 60
    return {
      x: Math.max(viewport.safeArea.left + 16, viewport.stageX * 0.42),
      y: viewport.stageY + viewport.stageH * 0.09,
      w,
      h: w * 0.317
    }
  }

  const stageX = viewport?.stageX ?? 0
  const stageY = viewport?.stageY ?? 0
  const stageW = viewport?.stageW ?? scaledWidth
  const stageH = viewport?.stageH ?? scaledHeight
  const rect1Width = stageW * 0.412
  const rect1PosX = (stageW - rect1Width) / 2
  const w = 60
  return {
    x: stageX + rect1PosX * 0.3,
    y: stageY + stageH * 0.1,
    w,
    h: w * 0.317
  }
}

export interface BocchiStageController {
  mount(): void
  unmount(): void
  replayEntrance(): void
  resize(): void
  setLocale(locale: BocchiLocale): void
}
