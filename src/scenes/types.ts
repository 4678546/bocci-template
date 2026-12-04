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

/**
 * Shared target logo rect used by both SplashUI handoff and MainMenu LogoComponent.
 */
export function computeMainMenuLogoRect(scaledWidth: number, scaledHeight: number): LogoRect {
  const rect1Width = scaledWidth * 0.412
  const rect1PosX = (scaledWidth - rect1Width) / 2
  const w = 60
  return {
    x: rect1PosX * 0.3,
    y: scaledHeight * 0.1,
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
