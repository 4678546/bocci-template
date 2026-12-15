import {
  BezierAnimation,
  BezierControlPoints,
  BreathingUtil,
  clamp,
  lerp,
  lerpHexColor,
  rgba
} from '../animation/bezier'
import {
  calculateCenterPosition,
  calculateStartPosition,
  drawBlindsRect,
  drawDashLine,
  drawRoundedRectPath,
  drawShapeAlongCurve,
  drawTextBox,
  drawTextStrokeBox,
  drawTrackedText,
  measureTrackedText,
  type Point2D
} from '../animation/geometry'
import { drawBocchiIcon } from '../assets/icons'
import { getBocchiMessages, resolveBocchiLocale, type BocchiLocale } from '../i18n/messages'
import {
  createDilatedTintCanvas,
  createTintedImageCanvas,
  createVinylCanvas,
  getCachedBocchiImage,
  loadBocchiImage
} from '../assets/loader'
import {
  BOCCHI_FONT_DISPLAY,
  BOCCHI_FONT_SANS,
  computeFrameMetrics,
  computeMainMenuLogoRect,
  computeStageViewport,
  resolveBocchiAssets,
  type BocchiAssetPaths,
  type BocchiStageController,
  type MisayosIconItem,
  type MisayosMenuItem
} from './types'

export type MisayosDrawerTrigger = 'both' | 'hover' | 'click'

export interface MisayosStageOptions {
  container: HTMLElement
  assets?: BocchiAssetPaths
  locale?: BocchiLocale
  drawerTrigger?: MisayosDrawerTrigger
  pinOnHover?: boolean
  brandTitle?: string
  version?: string
  branchLabel?: string
  footerLines?: [string, string]
  heroLines?: [string, string]
  subtitlePill?: string
  taglineBox?: string
  decorateText?: string
  bioLines?: [string, string, string]
  menuItems?: MisayosMenuItem[]
  iconItems?: MisayosIconItem[]
  logoDelayMs?: number
  onAction?: (id: string, item: MisayosMenuItem | MisayosIconItem) => void
}

const DEFAULT_MENU_IDS = [
  { id: 'single', icon: 'single' as const },
  { id: 'multi', icon: 'multi' as const },
  { id: 'alt', icon: 'alt' as const },
  { id: 'option', icon: 'option' as const }
]

const DEFAULT_ICON_IDS = [
  { id: 'lang', icon: 'lang' as const },
  { id: 'quit', icon: 'quit' as const }
]

const ENTRANCE_DURATION = 800
const ANIM_OFFSET = 50
const EASE_OUT_CUBIC = BezierControlPoints.CUBIC_OUT
const HAS_NON_ASCII = /[^\x00-\x7F]/

interface ButtonState {
  item: MisayosMenuItem | MisayosIconItem
  isIconOnly: boolean
  isCjk: boolean
  x: number
  y: number
  w: number
  h: number
  hovered: boolean
  hoverAnim: BezierAnimation<number>
}

/**
 * 1:1 Canvas 2D port of upstream `MainMenuMisayosScreen` and all 6 components.
 */
export function createMisayosStage(options: MisayosStageOptions): BocchiStageController {
  const assets = resolveBocchiAssets(options.assets)
  let activeLocale: BocchiLocale = resolveBocchiLocale(options.locale)
  const drawerTrigger: MisayosDrawerTrigger = options.drawerTrigger ?? 'both'
  const pinOnHover = options.pinOnHover ?? true
  const versionText = options.version ?? '1.0'
  const logoDelayMs = options.logoDelayMs ?? 1000

  function getResolvedTexts() {
    const m = getBocchiMessages(activeLocale).misayos
    return {
      brandTitle: options.brandTitle ?? m.brandTitle,
      branchLabel: options.branchLabel ?? m.branchLabel,
      footerLines: options.footerLines ?? m.footerLines,
      heroLines: options.heroLines ?? m.heroLines,
      subtitlePill: options.subtitlePill ?? m.subtitlePill,
      taglineBox: options.taglineBox ?? m.taglineBox,
      decorateText: options.decorateText ?? m.decorateText,
      bioLines: options.bioLines ?? m.bioLines
    }
  }
  let resolvedTexts = getResolvedTexts()

  function buildLocalizedButtons(): { menu: MisayosMenuItem[]; icons: MisayosIconItem[] } {
    const m = getBocchiMessages(activeLocale).misayos.menu
    const menu =
      options.menuItems ??
      DEFAULT_MENU_IDS.map((d) => ({
        id: d.id,
        icon: d.icon,
        label: m[d.id as keyof typeof m]
      }))
    const icons =
      options.iconItems ??
      DEFAULT_ICON_IDS.map((d) => ({
        id: d.id,
        icon: d.icon,
        label: m[d.id as keyof typeof m]
      }))
    return { menu, icons }
  }

  let rootEl: HTMLDivElement | null = null
  let stageCanvas: HTMLCanvasElement | null = null
  let stageCtx: CanvasRenderingContext2D | null = null
  let uiCanvas: HTMLCanvasElement | null = null
  let uiCtx: CanvasRenderingContext2D | null = null

  let mounted = false
  let rafId: number | null = null
  let metrics = computeFrameMetrics(1280, 720)
  let stageStartMs = 0

  // Loaded assets & pre-baked canvases
  let bocchiImg: HTMLImageElement | null = null
  let bocchiOutlineCanvas: HTMLCanvasElement | null = null
  let bocchiShadowCanvas: HTMLCanvasElement | null = null
  let logoCanvas: HTMLCanvasElement | null = null
  let vinylCanvas: HTMLCanvasElement | null = null

  // Animations (exact upstream chain)
  let alphaAnimation: BezierAnimation<number>
  let smallerRectAnim: BezierAnimation<number>
  let biggerRectAnim: BezierAnimation<number>
  let line1Anim: BezierAnimation<number>
  let line2Anim: BezierAnimation<number>
  let blindsAnim: BezierAnimation<number>
  let mainTextBlockAnim: BezierAnimation<number>
  let infoTextAnim: BezierAnimation<number>
  let textLineAnim: BezierAnimation<number>
  let decorateAnim: BezierAnimation<number>
  let mainGotohImageAnim: BezierAnimation<number>
  let mainGotohImageAlphaAnim: BezierAnimation<number>
  let albumAnim: BezierAnimation<number>
  let albumAlphaAnim: BezierAnimation<number>
  let guiFadeInAnim: BezierAnimation<number>
  let expandAnim: BezierAnimation<number>
  let expandState = false
  let pinnedOpen = false
  let suppressHoverUntilLeave = false
  let hoverOpenedAt = 0
  let lastPointerType = 'mouse'
  let allAnims: BezierAnimation<number>[] = []

  const breathing = new BreathingUtil(3000, -3, 0)

  // Pointer & interactive UI state
  let pointerX = -9999
  let pointerY = -9999
  let guiX = 0
  let guiY = 0
  let guiW = 95
  let guiH = 200
  let arrowX = 0
  let arrowY = 0
  let lastFilterBlur = -1

  const initialItems = buildLocalizedButtons()
  const buttons: ButtonState[] = [
    ...initialItems.menu.map((item) => ({
      item,
      isIconOnly: false,
      isCjk: HAS_NON_ASCII.test(item.label),
      x: 0,
      y: 0,
      w: 75,
      h: 15,
      hovered: false,
      hoverAnim: BezierAnimation.createFloat(0, 1, 300, EASE_OUT_CUBIC)
    })),
    ...initialItems.icons.map((item) => ({
      item,
      isIconOnly: true,
      isCjk: false,
      x: 0,
      y: 0,
      w: 15,
      h: 15,
      hovered: false,
      hoverAnim: BezierAnimation.createFloat(0, 1, 300, EASE_OUT_CUBIC)
    }))
  ]

  function syncButtonLabels(): void {
    const { menu, icons } = buildLocalizedButtons()
    const combined = [...menu, ...icons]
    for (let i = 0; i < buttons.length && i < combined.length; i++) {
      buttons[i].item = combined[i]
      buttons[i].isCjk = !buttons[i].isIconOnly && HAS_NON_ASCII.test((combined[i] as MisayosMenuItem).label)
    }
  }

  function initAnimations(now: number): void {
    stageStartMs = now
    breathing.reset(now)

    alphaAnimation = BezierAnimation.createFloat(0, 255, 1500, BezierControlPoints.EASE_IN_OUT)

    // 0. BgRects
    smallerRectAnim = BezierAnimation.createFloat(0, 1, 1000, EASE_OUT_CUBIC)
    biggerRectAnim = BezierAnimation.createFloat(0, 1, 1000, EASE_OUT_CUBIC)
    let anchor = alphaAnimation.then(smallerRectAnim, 0.4)
    anchor = anchor.then(biggerRectAnim, 0.1)

    // 1. StrokeElements
    line1Anim = BezierAnimation.createFloat(0, 1, 600, BezierControlPoints.CUBIC_IN)
    line2Anim = BezierAnimation.createFloat(0, 1, 760, EASE_OUT_CUBIC)
    blindsAnim = BezierAnimation.createFloat(0, 1, 1000, BezierControlPoints.EASE_OUT)
    anchor.then(line1Anim, 0.1)
    line1Anim.then(line2Anim, 0.1)
    anchor = line2Anim.then(blindsAnim, 0.1)

    // 2. TextElements
    mainTextBlockAnim = BezierAnimation.createFloat(0, 1, 700, EASE_OUT_CUBIC)
    infoTextAnim = BezierAnimation.createFloat(0, 1, 700, EASE_OUT_CUBIC)
    textLineAnim = BezierAnimation.createFloat(0, 1, 700, EASE_OUT_CUBIC)
    decorateAnim = BezierAnimation.createFloat(0, 1, 700, EASE_OUT_CUBIC)
    anchor.then(mainTextBlockAnim, 0.05)
    mainTextBlockAnim.then(infoTextAnim, 0.05)
    infoTextAnim.then(textLineAnim, 0.05)
    anchor = textLineAnim.then(decorateAnim, 0.05)

    // 3. MainTachie + Album
    const alphaCurve = new BezierControlPoints(0.83, 0.02, 0.98, 0.8)
    mainGotohImageAnim = BezierAnimation.createFloat(0, 1, ENTRANCE_DURATION, EASE_OUT_CUBIC)
    mainGotohImageAlphaAnim = BezierAnimation.createFloat(0, 1, 500, alphaCurve)
    albumAnim = BezierAnimation.createFloat(0, 1, 500, BezierControlPoints.CIRC_OUT)
    albumAlphaAnim = BezierAnimation.createFloat(0, 1, 500, alphaCurve)
    anchor.then(mainGotohImageAnim, 0.1)
    anchor.then(mainGotohImageAlphaAnim, 0.1)
    mainGotohImageAnim.then(albumAnim, 0.05)
    mainGotohImageAnim.then(albumAlphaAnim, 0.05)
    anchor = mainGotohImageAnim

    // 5. GuiComponent
    guiFadeInAnim = BezierAnimation.createFloat(0, 1, ENTRANCE_DURATION, EASE_OUT_CUBIC)
    anchor.then(guiFadeInAnim, 0.05)

    expandAnim = BezierAnimation.createFloat(0, 1, 500, BezierControlPoints.CIRC_OUT)
    expandState = false
    pinnedOpen = false
    suppressHoverUntilLeave = false
    hoverOpenedAt = 0

    allAnims = [
      alphaAnimation,
      smallerRectAnim,
      biggerRectAnim,
      line1Anim,
      line2Anim,
      blindsAnim,
      mainTextBlockAnim,
      infoTextAnim,
      textLineAnim,
      decorateAnim,
      mainGotohImageAnim,
      mainGotohImageAlphaAnim,
      albumAnim,
      albumAlphaAnim,
      guiFadeInAnim,
      expandAnim
    ]

    alphaAnimation.set(255, now)
  }

  function resize(): void {
    if (!rootEl || !stageCanvas || !uiCanvas) return
    const rect = rootEl.getBoundingClientRect()
    metrics = computeFrameMetrics(rect.width || 1280, rect.height || 720)
    const w = Math.round(metrics.cssWidth * metrics.dpr)
    const h = Math.round(metrics.cssHeight * metrics.dpr)
    if (stageCanvas.width !== w || stageCanvas.height !== h) {
      stageCanvas.width = w
      stageCanvas.height = h
    }
    if (uiCanvas.width !== w || uiCanvas.height !== h) {
      uiCanvas.width = w
      uiCanvas.height = h
    }
  }

  function isPointInArrow(px: number, py: number): boolean {
    const tipX = arrowX - 10
    const rightX = arrowX + 5
    const halfH = guiH * 0.06
    if (px < tipX || px > rightX || py < arrowY - halfH || py > arrowY + halfH) {
      return false
    }
    const t = (px - tipX) / (rightX - tipX)
    return Math.abs(py - arrowY) <= t * halfH
  }

  function isPointInGui(px: number, py: number): boolean {
    return px >= guiX && px <= guiX + guiW && py >= guiY && py <= guiY + guiH
  }

  function layoutButtons(): void {
    const buttonWidth = 75
    let buttonYOffset = 10
    const textButtons = buttons.filter((b) => !b.isIconOnly)
    const iconButtons = buttons.filter((b) => b.isIconOnly)

    for (const btn of textButtons) {
      btn.x = guiX + 5 + (guiW - 5 - buttonWidth) / 2
      btn.y = guiY + 30 + buttonYOffset
      btn.w = buttonWidth
      btn.h = 15
      buttonYOffset += 20.5
    }

    if (textButtons.length > 0 && iconButtons.length > 0) {
      const lastBtn = textButtons[textButtons.length - 1]
      const iconXOffsetStart = 1
      const spacing = 1
      lastBtn.w = buttonWidth - iconXOffsetStart - 15 * iconButtons.length - spacing
      let curOffset = iconXOffsetStart
      for (const iconBtn of iconButtons) {
        iconBtn.x = lastBtn.x + lastBtn.w + curOffset
        iconBtn.y = lastBtn.y
        iconBtn.w = 15
        iconBtn.h = 15
        curOffset += iconBtn.w + spacing
      }
    }
  }

  function getDrawerScale(): number {
    const vp = computeStageViewport(metrics)
    if (!vp.isCompact && !vp.isPortrait) return 1
    const baseW = 95 * metrics.unitScale
    const targetCssW = vp.isPortrait
      ? Math.min(220, metrics.cssWidth * 0.62)
      : Math.min(180, metrics.cssWidth * 0.34)
    const maxByHeight = (metrics.cssHeight * 0.78) / (205 * metrics.unitScale)
    return clamp(Math.max(1, Math.min(targetCssW / baseW, maxByHeight)), 1, 2.35)
  }

  function updatePointerCoords(e: PointerEvent): void {
    if (!uiCanvas) return
    const rect = uiCanvas.getBoundingClientRect()
    const dScale = getDrawerScale()
    pointerX = (e.clientX - rect.left) / (metrics.unitScale * dScale)
    pointerY = (e.clientY - rect.top) / (metrics.unitScale * dScale)
  }

  function handlePointerMove(e: PointerEvent): void {
    lastPointerType = e.pointerType || 'mouse'
    updatePointerCoords(e)
    if (suppressHoverUntilLeave && !isPointInGui(pointerX, pointerY) && !isPointInArrow(pointerX, pointerY)) {
      suppressHoverUntilLeave = false
    }
  }

  function handlePointerLeave(): void {
    pointerX = -9999
    pointerY = -9999
    suppressHoverUntilLeave = false
  }

  function handlePointerDown(e: PointerEvent): void {
    lastPointerType = e.pointerType || 'mouse'
    updatePointerCoords(e)

    const expandT = expandAnim.getCurrentValue()
    const hoverGraceActive =
      !pinnedOpen && expandState && (expandT < 0.85 || performance.now() - hoverOpenedAt < 220)
    const canClickButtons =
      expandState && (pinnedOpen ? expandT > 0.5 : expandT >= 0.85 && !hoverGraceActive)

    if (canClickButtons) {
      for (const btn of buttons) {
        if (
          pointerX >= btn.x &&
          pointerX <= btn.x + btn.w &&
          pointerY >= btn.y &&
          pointerY <= btn.y + btn.h
        ) {
          options.onAction?.(btn.item.id, btn.item)
          return
        }
      }
    }

    if (drawerTrigger !== 'hover') {
      const inArrow = isPointInArrow(pointerX, pointerY)
      const inGui = isPointInGui(pointerX, pointerY)
      if (!expandState) {
        if (inArrow || inGui) {
          pinnedOpen = true
          suppressHoverUntilLeave = false
          hoverOpenedAt = 0
        }
      } else {
        if (inArrow) {
          if (pinnedOpen) {
            pinnedOpen = false
            suppressHoverUntilLeave = true
            hoverOpenedAt = 0
          } else {
            pinnedOpen = true
            suppressHoverUntilLeave = false
            hoverOpenedAt = 0
          }
        } else if (hoverGraceActive && inGui) {
          pinnedOpen = true
          suppressHoverUntilLeave = false
          hoverOpenedAt = 0
        } else if (!inGui) {
          pinnedOpen = false
          suppressHoverUntilLeave = true
          hoverOpenedAt = 0
        }
      }
    }
  }

  function renderStage(now: number): void {
    if (!stageCtx || !stageCanvas) return
    const ctx = stageCtx
    const vp = computeStageViewport(metrics)
    const W = vp.isPortrait ? vp.fullW : vp.stageW
    const H = vp.isPortrait ? vp.fullH : vp.stageH
    const usableH = vp.isPortrait ? Math.max(320, vp.fullH - 84) : H
    const scale = metrics.dpr * metrics.unitScale

    const block1Pos: Point2D = vp.isPortrait
      ? { x: W * 0.08, y: usableH * 0.64 }
      : { x: W * 0.095, y: H * 0.4 }
    const block1Size = vp.isPortrait
      ? Math.min(W * 0.38, usableH * 0.24)
      : Math.min(W * 0.2265625, H * 0.4027777777777778)
    const block3Size = vp.isPortrait
      ? Math.min(W * 0.64, usableH * 0.42)
      : Math.min(W * 0.4166666666666667, H * 0.7407407407407407)
    const block3Pos: Point2D = vp.isPortrait
      ? { x: (W - block3Size) * 0.5, y: usableH * 0.12 }
      : { x: W * 0.263125, y: H * 0.0972222222222222 }

    const globalAlpha = clamp(alphaAnimation.getCurrentValue() / 255, 0, 1)

    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, stageCanvas.width, stageCanvas.height)
    ctx.save()
    ctx.scale(scale, scale)
    ctx.globalAlpha = globalAlpha

    // === 0. BgRectsComponent (full-bleed gradient) ===
    const g1 = smallerRectAnim.getCurrentValue()
    const bgGrad = ctx.createLinearGradient(vp.fullW / 2, 0, vp.fullW / 2, vp.fullH)
    bgGrad.addColorStop(0, rgba(0x07021c, g1))
    bgGrad.addColorStop(1, rgba(0x492f49, g1))
    ctx.fillStyle = bgGrad
    ctx.fillRect(0, 0, vp.fullW, vp.fullH)

    ctx.save()
    if (!vp.isPortrait) {
      ctx.translate(vp.stageX, vp.stageY)
    }

    const curBlock1Size = lerp(g1, 0, block1Size)
    ctx.fillStyle = rgba(0xfc67a7, g1)
    ctx.fillRect(block1Pos.x, block1Pos.y, block1Size, curBlock1Size)

    const topFlushY = vp.isPortrait
      ? Math.max(block1Pos.y - 28, block1Pos.y - curBlock1Size * 0.22)
      : Math.max(0, block1Size - curBlock1Size - 1)
    if (block1Pos.y > topFlushY) {
      ctx.fillStyle = rgba(0xfb85ae, g1)
      ctx.fillRect(block1Pos.x, topFlushY, block1Size, block1Pos.y - topFlushY)
    }

    const g2 = biggerRectAnim.getCurrentValue()
    const curBlock3H = lerp(g2, 0, block3Size)
    if (curBlock3H > 0.5) {
      ctx.save()
      ctx.shadowColor = rgba(0x000000, 0.33 * 0.34 * g2)
      ctx.shadowBlur = 30 * metrics.unitScale
      ctx.shadowOffsetX = -15 * metrics.unitScale
      ctx.shadowOffsetY = 0
      const b3Grad = ctx.createLinearGradient(
        block3Pos.x + block3Size / 2,
        block3Pos.y,
        block3Pos.x,
        block3Pos.y + block1Size / 2
      )
      b3Grad.addColorStop(0, rgba(0xf69db2, g2))
      b3Grad.addColorStop(1, rgba(0xff78bb, g2))
      ctx.fillStyle = b3Grad
      ctx.fillRect(block3Pos.x, block3Pos.y, block3Size, curBlock3H)
      ctx.restore()

      if (bocchiImg) {
        ctx.save()
        ctx.beginPath()
        ctx.rect(block3Pos.x, block3Pos.y, block3Size, curBlock3H)
        ctx.clip()
        ctx.globalAlpha = globalAlpha * 0.07
        ctx.drawImage(
          bocchiImg,
          406,
          600,
          700,
          700,
          block3Pos.x,
          block3Pos.y,
          block3Size,
          block3Size
        )
        ctx.restore()
      }
    }

    // === 1. StrokeElementsComponent ===
    const l1 = line1Anim.getCurrentValue()
    const l2 = line2Anim.getCurrentValue()
    const bl = blindsAnim.getCurrentValue()

    const line1Start: Point2D = {
      x: block1Pos.x + block1Size * 0.1,
      y: block1Pos.y * 0.1
    }
    const line1End: Point2D = {
      x: block1Pos.x + block1Size * 0.72,
      y: block1Pos.y
    }
    const line2Start: Point2D = {
      x: block1Pos.x + block1Size * 0.1,
      y: block1Pos.y + block1Size * 1.1
    }
    const line2End: Point2D = {
      x: block1Pos.x + block1Size * 0.72,
      y: block1Pos.y + 5
    }

    const curL1End: Point2D = {
      x: lerp(l1, line1Start.x, line1End.x),
      y: lerp(l1, line1Start.y, line1End.y)
    }
    const curL2End: Point2D = {
      x: lerp(l2, line2Start.x, line2End.x),
      y: lerp(l2, line2Start.y, line2End.y)
    }
    const rect2Pos = calculateCenterPosition(line2End, line1End)
    const curRect2ForL1 = calculateCenterPosition(curL1End, {
      x: lerp(l1, line2Start.x, line2End.x),
      y: lerp(l1, line2Start.y, line2End.y)
    })
    const curRect2ForL2 = calculateCenterPosition(
      {
        x: lerp(l2, line1Start.x, line1End.x),
        y: lerp(l2, line1Start.y, line1End.y)
      },
      curL2End
    )

    drawDashLine(
      ctx,
      line1Start,
      { x: curRect2ForL1.x + 1, y: curL1End.y },
      3.5,
      rgba(0xffffff, l1),
      0.5
    )
    drawDashLine(
      ctx,
      line2Start,
      { x: curRect2ForL2.x + 1, y: curL2End.y },
      3.5,
      rgba(0xffffff, l2),
      0.5
    )

    ctx.fillStyle = rgba(0xffffff, l1)
    ctx.fillRect(line1Start.x - 4, line1Start.y - 4, 2.5, 2.5)

    const rect2Size = 5
    const curRect2Size = lerp(l2, 0, rect2Size)
    ctx.fillStyle = rgba(0xffffff, l2)
    ctx.fillRect(rect2Pos.x + 1, rect2Pos.y - rect2Size / 2, rect2Size, curRect2Size)

    const rect3Size = 8
    const curRect3Size = lerp(l2, 0, rect3Size)
    ctx.fillRect(line2Start.x - rect3Size, line2Start.y + 1, rect3Size, curRect3Size)

    const curSpacing = 7 - lerp(bl, 0, 5)
    const blindColor = rgba(0xffffff, bl)
    drawBlindsRect(
      ctx,
      {
        x: line2Start.x + rect3Size,
        y: line2Start.y + 1,
        w: rect3Size * 6,
        h: curRect3Size
      },
      2,
      curSpacing,
      48,
      blindColor
    )
    drawBlindsRect(
      ctx,
      {
        x: vp.isPortrait
          ? W - rect3Size * 8 - 16
          : vp.isUltrawide
            ? vp.fullW - vp.stageX - vp.safeArea.right - rect3Size * 8 - 20
            : W * 0.8,
        y: vp.isPortrait ? usableH * 0.04 : H * 0.08,
        w: rect3Size * 8,
        h: rect3Size
      },
      2,
      curSpacing,
      48,
      blindColor
    )

    // === 2. TextElementsComponent ===
    const {
      heroLines,
      subtitlePill,
      taglineBox,
      decorateText,
      bioLines
    } = resolvedTexts

    const infoT = infoTextAnim.getCurrentValue()
    const lineT = textLineAnim.getCurrentValue()
    const decT = decorateAnim.getCurrentValue()
    const blockT = mainTextBlockAnim.getCurrentValue()

    const infoFontPx = vp.isPortrait ? 4.4 : 3.25 // 6.5 / 2
    const infoSpacing = lerp(infoT, 0.5, -0.15) * 0.5
    const infoColor = rgba(0xffffff, infoT)
    ctx.save()
    ctx.font = `300 ${infoFontPx}px ${BOCCHI_FONT_SANS}`
    ctx.textBaseline = 'top'
    ctx.textAlign = 'left'
    const bioX = vp.isPortrait ? block1Pos.x + block1Size * 0.08 : block1Pos.x + block1Size * 0.15
    const bioY0 = vp.isPortrait ? block1Pos.y - 22 : block1Size * 0.05 - infoFontPx * 0.25
    drawTrackedText(ctx, bioLines[0], bioX, bioY0, infoColor, infoSpacing)
    drawTrackedText(ctx, bioLines[1], bioX, bioY0 + infoFontPx + 1, infoColor, infoSpacing)
    drawTrackedText(ctx, bioLines[2], bioX, bioY0 + infoFontPx * 2 + 2, infoColor, infoSpacing)
    ctx.restore()

    // Horizontal white rule + solid white bar
    const line1EndX = lerp(lineT, block1Pos.x, W * 0.55)
    const line2StartX = vp.isUltrawide ? -vp.stageX : 0
    const line2EndX = lerp(lineT, line2StartX, block1Pos.x + block1Size * 0.735 + 4.5)
    ctx.strokeStyle = rgba(0xffffff, 1)
    ctx.lineWidth = 0.5
    ctx.beginPath()
    ctx.moveTo(block1Pos.x, block1Pos.y)
    ctx.lineTo(line1EndX, block1Pos.y)
    ctx.moveTo(line2StartX, block1Pos.y + 4.8)
    ctx.lineTo(line2EndX, block1Pos.y + 4.8)
    ctx.stroke()

    ctx.fillStyle = '#FFFFFF'
    ctx.fillRect(
      block1Pos.x - block1Size * 0.15,
      block1Pos.y - 5,
      block1Size * 0.6,
      lerp(lineT, 0, 5)
    )

    // "SOCIAL  PHOBIA"
    const decFontPx = 4.25 // 8.5 / 2
    const decSpacing = lerp(decT, 0.5, 2.4) * 0.5
    ctx.save()
    ctx.font = `400 ${decFontPx}px ${BOCCHI_FONT_SANS}`
    ctx.textBaseline = 'top'
    ctx.textAlign = 'left'
    drawTrackedText(
      ctx,
      decorateText,
      block1Pos.x + block1Size * 0.04,
      block1Pos.y + 0.5,
      rgba(0xffffff, decT),
      decSpacing
    )
    ctx.restore()

    // Hero Text Block ("BOCCHI" / "THE ROCK!" + "Gotoh Hitori" + "A reclusive girl")
    const mainFontPx = vp.isPortrait ? Math.min(24, W * 0.055) : 26.5 // 53 / 2
    const mainFontSpec = `900 ${mainFontPx}px ${BOCCHI_FONT_SANS}`
    const mainSpacing = -0.75
    const roundBoxFontPx = 6.5 // 13 / 2
    const roundBoxFontSpec = `400 ${roundBoxFontPx}px ${BOCCHI_FONT_SANS}`
    const textBoxFontPx = 4.75 // 9.5 / 2
    const textBoxFontSpec = `400 ${textBoxFontPx}px ${BOCCHI_FONT_SANS}`

    ctx.save()
    ctx.font = mainFontSpec
    const bWidth = ctx.measureText('B').width
    const tWidth = ctx.measureText('T').width
    const bocchiW = measureTrackedText(ctx, heroLines[0], mainSpacing)
    const theRockW = measureTrackedText(ctx, heroLines[1], mainSpacing)
    const theRoW = measureTrackedText(ctx, 'THE RO', mainSpacing)
    const theRocW = measureTrackedText(ctx, 'THE ROC', mainSpacing)
    const oWidth = ctx.measureText('O').width

    const bocchiX = block1Pos.x - bWidth * 1.2
    const bocchiY = block1Pos.y + mainFontPx - 5
    const theRockX = block1Pos.x - tWidth / 2
    const theRockY = block1Pos.y + mainFontPx * 2
    const gotohX = theRockX + (theRoW + theRocW) / 2 - oWidth / 2
    const gotohY = theRockY + mainFontPx * 1.25
    const reclusiveX = theRockX + theRocW
    const reclusiveY = theRockY - mainFontPx / 4

    const groupMinX = Math.min(bocchiX, theRockX, gotohX, reclusiveX)
    const groupMinY = bocchiY
    const groupMaxX = Math.max(bocchiX + bocchiW, theRockX + theRockW)
    const groupMaxY = gotohY + roundBoxFontPx * 1.4
    const groupW = groupMaxX - groupMinX
    const groupH = groupMaxY - groupMinY

    const groupCurY = lerp(blockT, groupMinY + ANIM_OFFSET * 2, groupMinY)
    const pivotX = groupMinX + groupW / 2
    const pivotY = groupMinY + groupH / 2
    const curScale = lerp(blockT, 0.85, 1)

    ctx.globalAlpha = globalAlpha * blockT
    ctx.translate(0, groupCurY - groupMinY)
    ctx.translate(pivotX, pivotY)
    ctx.scale(curScale, curScale)
    ctx.translate(-pivotX, -pivotY)

    ctx.font = mainFontSpec
    ctx.textBaseline = 'top'
    ctx.textAlign = 'left'
    drawTrackedText(ctx, heroLines[0], bocchiX, bocchiY, '#FFFFFF', mainSpacing)
    drawTrackedText(ctx, heroLines[1], theRockX, theRockY, '#FFFFFF', mainSpacing)

    drawTextBox(ctx, {
      text: subtitlePill,
      x: gotohX,
      y: gotohY,
      fontPx: roundBoxFontPx,
      fontSpec: roundBoxFontSpec,
      rectColor: '#FFFFFF',
      textColor: '#000000',
      spacing: -0.175,
      expandX: 1.3,
      expandY: 1.4,
      radius: 4
    })

    drawTextBox(ctx, {
      text: taglineBox,
      x: reclusiveX,
      y: reclusiveY,
      fontPx: textBoxFontPx,
      fontSpec: textBoxFontSpec,
      rectColor: '#FFFFFF',
      textColor: '#000000',
      spacing: -0.175,
      expandX: 1.1,
      expandY: 1.8,
      radius: 0
    })
    ctx.restore()

    // === 3. MainTachieComponent & AlbumRenderer ===
    const imgFinalH = vp.isPortrait ? block3Size * 1.15 : H * 0.95
    const imgFinalW = imgFinalH * 1.035483870967742
    const imgFinalX = vp.isPortrait ? (W - imgFinalW) * 0.5 : block3Pos.x + block3Size * 0.1
    const imgFinalY = vp.isPortrait ? block3Pos.y + block3Size - imgFinalH * 0.86 : H - imgFinalH
    const imgStart = calculateStartPosition(imgFinalX, imgFinalY, imgFinalW, imgFinalH, W, H, ANIM_OFFSET)

    const imgT = mainGotohImageAnim.getCurrentValue()
    const imgAlpha = clamp(mainGotohImageAlphaAnim.getCurrentValue(), 0, 1)
    const curImgX = lerp(imgT, imgStart.x, imgFinalX)
    const curImgY = lerp(imgT, imgStart.y, imgFinalY)

    // Vinyl Record
    const recSize = vp.isPortrait ? block3Size * 0.78 : H * 0.65
    const recX = vp.isPortrait
      ? Math.min(W - recSize - 10, block3Pos.x + block3Size * 0.44)
      : W / Math.max(1, H) > 1.9
        ? Math.min(W * 0.6, block3Pos.x + block3Size * 0.82)
        : W * 0.6
    const recY = vp.isPortrait ? block3Pos.y + block3Size * 0.14 : H * 0.18
    const recStart = calculateStartPosition(recX, recY, recSize, recSize, W, H, ANIM_OFFSET)
    const albT = albumAnim.getCurrentValue()
    const albAlpha = clamp(albumAlphaAnim.getCurrentValue(), 0, 1)
    const curAlbX = lerp(albT, recStart.x, recX) + 5
    const curAlbY = lerp(albT, recStart.y, recY) + 5
    const curAlbSize = recSize - 10

    if (vinylCanvas && albAlpha > 0.004) {
      const vinylRotDeg = (now / 50) % 360
      ctx.save()
      ctx.globalAlpha = globalAlpha * albAlpha
      ctx.translate(curAlbX + curAlbSize / 2, curAlbY + curAlbSize / 2)
      ctx.rotate((vinylRotDeg * Math.PI) / 180)
      ctx.drawImage(vinylCanvas, -curAlbSize / 2, -curAlbSize / 2, curAlbSize, curAlbSize)
      ctx.restore()
    }

    // Clipped silhouette shadow inside block3
    if (bocchiShadowCanvas && imgAlpha > 0.004) {
      ctx.save()
      ctx.beginPath()
      ctx.rect(block3Pos.x, block3Pos.y, block3Size, block3Size)
      ctx.clip()
      ctx.globalAlpha = globalAlpha * imgAlpha
      const padRatio = 7 / (bocchiImg ? bocchiImg.naturalWidth || 1000 : 1000)
      const padW = imgFinalW * padRatio
      const padH = imgFinalH * padRatio
      ctx.drawImage(
        bocchiShadowCanvas,
        curImgX - 15 - padW,
        curImgY - padH,
        imgFinalW + padW * 2,
        imgFinalH + padH * 2
      )
      ctx.restore()
    }

    // Breathing pivot rotation + white sticker outline + main tachie + 9 Bezier squares
    const breathVal = breathing.getCurrentValue(now)
    const rotCenterX = curImgX + imgFinalW * 0.38
    const rotCenterY = curImgY + imgFinalH + breathVal
    const rotDeg = -(breathVal + 1.5) / 3

    ctx.save()
    ctx.translate(rotCenterX, rotCenterY)
    ctx.rotate((rotDeg * Math.PI) / 180)
    ctx.translate(-rotCenterX, -rotCenterY)

    if (bocchiOutlineCanvas && imgAlpha > 0.004) {
      ctx.save()
      ctx.globalAlpha = globalAlpha * imgAlpha
      const padRatio = 7 / (bocchiImg ? bocchiImg.naturalWidth || 1000 : 1000)
      const padW = imgFinalW * padRatio
      const padH = imgFinalH * padRatio
      ctx.drawImage(
        bocchiOutlineCanvas,
        curImgX - padW,
        curImgY - padH,
        imgFinalW + padW * 2,
        imgFinalH + padH * 2
      )
      ctx.restore()
    }

    if (bocchiImg && imgAlpha > 0.004) {
      ctx.save()
      ctx.globalAlpha = globalAlpha * imgAlpha
      ctx.drawImage(bocchiImg, curImgX, curImgY, imgFinalW, imgFinalH)
      ctx.restore()
    }

    // 9 Quadratic-Bezier tilted white squares
    const numCopies = Math.round(lerp(imgT, 3, 9))
    drawShapeAlongCurve(
      ctx,
      9,
      0xffffff,
      globalAlpha,
      numCopies,
      { x: curImgX + imgFinalW * 0.45, y: curImgY + imgFinalH * 0.85 },
      { x: curImgX + imgFinalW * 0.55, y: curImgY + imgFinalH * 0.55 },
      { x: curImgX + imgFinalW * 0.8, y: curImgY + imgFinalH * 0.8 },
      -30,
      1.0,
      0.01,
      1.0,
      0.1
    )

    ctx.restore()

    if (vp.isUltrawide) {
      // Left-wing editorial watermark, coordinate hairline & bottom-left blinds
      const leftZoneStart = -vp.stageX + vp.safeArea.left
      const leftZoneW = vp.stageX - vp.safeArea.left
      if (leftZoneW > 24 && g1 > 0.01) {
        ctx.save()
        ctx.translate(leftZoneStart + leftZoneW * 0.48, H * 0.52)
        ctx.rotate(-Math.PI / 2)
        ctx.font = `900 18px ${BOCCHI_FONT_SANS}`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillStyle = rgba(0xffffff, 0.065 * g1)
        ctx.fillText('KESSOKU BAND', 0, 0)
        ctx.restore()
      }
      if (l2 > 0.01) {
        const rx = leftZoneStart + 14
        ctx.save()
        ctx.strokeStyle = rgba(0xffffff, 0.2 * l2)
        ctx.lineWidth = 0.5
        ctx.beginPath()
        ctx.moveTo(rx, H * 0.2)
        ctx.lineTo(rx, H * 0.8)
        ctx.stroke()
        ctx.fillStyle = rgba(0xfc67a7, 0.48 * l2)
        ctx.fillRect(rx - 1.5, H * 0.2, 3, 3)
        ctx.fillStyle = rgba(0xffffff, 0.35 * l2)
        ctx.fillRect(rx - 1.5, H * 0.5, 3, 3)
        ctx.fillRect(rx - 1.5, H * 0.8, 3, 3)
        ctx.restore()
      }
      if (bl > 0.01) {
        drawBlindsRect(
          ctx,
          { x: leftZoneStart + 22, y: H * 0.84, w: 40, h: 6 },
          2,
          curSpacing,
          48,
          rgba(0xffffff, 0.35 * bl)
        )
      }

      // Right-wing vinyl concentric halo arcs & coordinate ruler
      if (albAlpha > 0.01) {
        const vCx = curAlbX + curAlbSize / 2
        const vCy = curAlbY + curAlbSize / 2
        const rotRad = -(now / 110) * (Math.PI / 180)
        ctx.save()
        ctx.translate(vCx, vCy)
        ctx.rotate(rotRad)
        ctx.setLineDash([4, 5])
        ctx.strokeStyle = rgba(0xffffff, 0.11 * albAlpha)
        ctx.lineWidth = 0.75
        ctx.beginPath()
        ctx.arc(0, 0, curAlbSize * 0.58, 0, Math.PI * 2)
        ctx.stroke()
        ctx.beginPath()
        ctx.arc(0, 0, curAlbSize * 0.66, 0, Math.PI * 2)
        ctx.stroke()
        ctx.restore()
      }
      if (l2 > 0.01) {
        const rightLineX = vp.fullW - vp.stageX - vp.safeArea.right - 22
        ctx.save()
        ctx.strokeStyle = rgba(0xffffff, 0.22 * l2)
        ctx.lineWidth = 0.5
        ctx.beginPath()
        ctx.moveTo(rightLineX, H * 0.22)
        ctx.lineTo(rightLineX, H * 0.78)
        ctx.stroke()
        ctx.fillStyle = rgba(0xfc67a7, 0.45 * l2)
        ctx.fillRect(rightLineX - 1.5, H * 0.22, 3, 3)
        ctx.restore()
      }
    }

    ctx.restore() // end stage viewport translation

    // === 4. LogoComponent ===
    if (logoCanvas && now - stageStartMs >= logoDelayMs) {
      const logoRect = computeMainMenuLogoRect(vp.fullW, vp.fullH, vp)
      ctx.drawImage(logoCanvas, logoRect.x, logoRect.y, logoRect.w, logoRect.h)
    }

    ctx.restore()
  }

  function renderGui(now: number): void {
    if (!uiCtx || !uiCanvas || !stageCanvas) return
    const ctx = uiCtx
    const vp = computeStageViewport(metrics)
    const dScale = getDrawerScale()
    const W = vp.fullW / dScale
    const H = vp.fullH / dScale
    const scale = metrics.dpr * metrics.unitScale

    const block3Size = Math.min(vp.stageW * 0.4166666666666667, vp.stageH * 0.7407407407407407)
    const safeRightUi = vp.safeArea.right / dScale
    const anchorRight = W - safeRightUi
    guiW = 95
    guiH = dScale === 1 ? block3Size * 0.85 : clamp(H * 0.56, 170, 210)
    guiY = (H - guiH) / 2

    const fadeT = guiFadeInAnim.getCurrentValue()
    const expandT = expandAnim.getCurrentValue()
    guiX = lerp(fadeT, W + 10, lerp(expandT, anchorRight - guiW / 10, anchorRight - guiW))
    arrowX = guiX
    arrowY = guiY + guiH / 2

    layoutButtons()

    // Update hover & click-pin state for GuiComponent & arrow
    const hoverEnabled = drawerTrigger !== 'click' && lastPointerType !== 'touch'
    const hoveringDrawer = isPointInGui(pointerX, pointerY) || isPointInArrow(pointerX, pointerY)
    if (suppressHoverUntilLeave && !hoveringDrawer) {
      suppressHoverUntilLeave = false
    }
    const allowHoverOpen = hoverEnabled && hoveringDrawer && !suppressHoverUntilLeave
    const shouldExpand = allowHoverOpen || pinnedOpen
    if (shouldExpand && !expandState) {
      const autoPinOnHover = pinOnHover && drawerTrigger !== 'hover' && allowHoverOpen && !pinnedOpen
      if (autoPinOnHover) {
        pinnedOpen = true
      }
      expandState = true
      hoverOpenedAt = allowHoverOpen && !pinnedOpen ? now : 0
      expandAnim = BezierAnimation.createFloat(0, 1, 300, EASE_OUT_CUBIC).start(now)
    } else if (!shouldExpand && expandState) {
      expandState = false
      hoverOpenedAt = 0
      expandAnim = BezierAnimation.createFloat(1, 0, 600, EASE_OUT_CUBIC).start(now)
    }
    expandAnim.update(now)

    // Update CSS backdrop blur + 1.05x zoom on stageCanvas (zero Canvas 2D stall)
    const blurPx = lerp(expandT, 0.01, 3.2)
    const zoomScale = 1 + expandT / 20
    if (Math.abs(expandT - lastFilterBlur) > 0.001) {
      lastFilterBlur = expandT
      if (expandT <= 0.004) {
        stageCanvas.style.filter = ''
        stageCanvas.style.transform = ''
      } else {
        stageCanvas.style.filter = `blur(${blurPx.toFixed(2)}px)`
        stageCanvas.style.transform = `scale(${zoomScale.toFixed(4)})`
      }
    }

    // Update button hover animations
    const inArrow = isPointInArrow(pointerX, pointerY)
    const inFoldedGui = !expandState && drawerTrigger !== 'hover' && isPointInGui(pointerX, pointerY)
    let anyBtnHovered = inArrow || inFoldedGui
    for (const btn of buttons) {
      const over =
        pointerX >= btn.x &&
        pointerX <= btn.x + btn.w &&
        pointerY >= btn.y &&
        pointerY <= btn.y + btn.h
      if (over) anyBtnHovered = true
      if (over && !btn.hovered) {
        btn.hovered = true
        btn.hoverAnim = BezierAnimation.createFloat(0, 1, 300, EASE_OUT_CUBIC).start(now)
      } else if (!over && btn.hovered) {
        btn.hovered = false
        btn.hoverAnim = BezierAnimation.createFloat(1, 0, 600, EASE_OUT_CUBIC).start(now)
      }
      btn.hoverAnim.update(now)
    }
    uiCanvas.style.cursor = anyBtnHovered ? 'pointer' : 'default'

    const globalAlpha = clamp(alphaAnimation.getCurrentValue() / 255, 0, 1)

    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, uiCanvas.width, uiCanvas.height)
    ctx.save()
    ctx.scale(scale, scale)
    ctx.globalAlpha = globalAlpha

    // Fullscreen dark scrim
    const scrimAlpha = (expandT * 125) / 255
    if (scrimAlpha > 0.002) {
      ctx.fillStyle = rgba(0x000000, scrimAlpha)
      ctx.fillRect(0, 0, vp.fullW, vp.fullH)
    }

    ctx.save()
    ctx.scale(dScale, dScale)

    // Drawer panel: 5px #FFFFFF left border + #F5F5F5 body (extends under right cutout if present)
    const borderW = 5
    ctx.fillStyle = '#FFFFFF'
    ctx.fillRect(guiX, guiY, borderW, guiH)
    ctx.fillStyle = '#F5F5F5'
    ctx.fillRect(guiX + borderW, guiY, guiW - borderW + safeRightUi + 2, guiH)

    // ExpandArrowChild
    const arrowHalfH = guiH * 0.06
    ctx.fillStyle = '#FFFFFF'
    ctx.beginPath()
    ctx.moveTo(arrowX - 10, arrowY)
    ctx.lineTo(arrowX + 5, arrowY + arrowHalfH)
    ctx.lineTo(arrowX + 5, arrowY - arrowHalfH)
    ctx.closePath()
    ctx.fill()

    ctx.fillStyle = pinnedOpen ? '#FC67A7' : '#EBEBEB'
    ctx.beginPath()
    ctx.arc(arrowX + 1.5, arrowY, 3, 0, Math.PI * 2)
    ctx.fill()

    // Header: "BOCCHI" + "1.0" stroke box + "ALPHA"
    const { brandTitle, branchLabel, footerLines } = resolvedTexts
    const titleFontPx = 10.5 // 21 / 2
    ctx.save()
    ctx.font = `900 ${titleFontPx}px ${BOCCHI_FONT_SANS}`
    ctx.textBaseline = 'top'
    ctx.textAlign = 'left'
    const bocchiW = measureTrackedText(ctx, brandTitle, -0.05)
    const titleX = guiX + bocchiW / 2
    const titleY = guiY + titleFontPx + 3
    drawTrackedText(ctx, brandTitle, titleX, titleY, '#353535', -0.05)

    ctx.strokeStyle = 'rgba(53, 53, 53, 0.4)'
    ctx.lineWidth = 0.25
    ctx.beginPath()
    ctx.moveTo(titleX - 2.5, titleY + titleFontPx + 2.5)
    ctx.lineTo(titleX + bocchiW + 2.5, titleY + titleFontPx + 2.5)
    ctx.stroke()

    const verFontPx = 5 // 10 / 2
    drawTextStrokeBox(ctx, {
      text: versionText,
      x: titleX + bocchiW + 5,
      y: titleY + titleFontPx / 4 + verFontPx / 4,
      fontPx: verFontPx,
      fontSpec: `400 ${verFontPx}px ${BOCCHI_FONT_SANS}`,
      rectColor: '#353535',
      textColor: '#353535',
      spacing: 0,
      expandX: 2,
      expandY: 1.2,
      radius: 3,
      strokeWidth: 0.5
    })

    const branchFontPx = 5.5 // 11 / 2
    ctx.font = `900 ${branchFontPx}px ${BOCCHI_FONT_SANS}`
    const branchY = titleY + titleFontPx + branchFontPx / 4 + 4
    drawTrackedText(ctx, branchLabel, titleX, branchY, '#353535', -0.05)

    // Bottom divider
    const lineY = guiY + guiH * 0.85
    ctx.strokeStyle = 'rgba(53, 53, 53, 0.4)'
    ctx.lineWidth = 0.25
    ctx.beginPath()
    ctx.moveTo(guiX + borderW + 3, lineY)
    ctx.lineTo(guiX + guiW - 3, lineY)
    ctx.stroke()

    // Footer text
    const footerFontPx = 3.5 // 7 / 2
    ctx.font = `400 ${footerFontPx}px ${BOCCHI_FONT_SANS}`
    const f1W = ctx.measureText(footerLines[0]).width
    const f2W = ctx.measureText(footerLines[1]).width
    ctx.fillStyle = '#353535'
    ctx.fillText(
      footerLines[0],
      guiX + 5 + (guiW - 5 - f1W) / 2,
      guiY + guiH - footerFontPx * 3 - 5
    )
    ctx.fillText(
      footerLines[1],
      guiX + 5 + (guiW - 5 - f2W) / 2,
      guiY + guiH - footerFontPx * 2 - 2.5
    )
    ctx.restore()

    // Render ButtonChild & IconButtonChild
    for (const btn of buttons) {
      const ht = btn.hoverAnim.getCurrentValue()
      const radius = lerp(ht, 3.5, 5.5)
      ctx.fillStyle = lerpHexColor(0x353535, 0xfba0be, ht)
      drawRoundedRectPath(ctx, btn.x, btn.y, btn.w, btn.h, radius)
      ctx.fill()

      const iconCenterX = btn.isIconOnly ? btn.x + btn.w / 2 : btn.x + btn.w / 6
      const iconCenterY = btn.y + btn.h / 2
      const circleR = btn.h / 3
      const iconSize = circleR + lerp(ht, 0, 2)

      ctx.fillStyle = lerpHexColor(0x5b5b5b, 0xffffff, ht)
      ctx.beginPath()
      ctx.arc(iconCenterX, iconCenterY, circleR, 0, Math.PI * 2)
      ctx.fill()

      const iconColor = lerpHexColor(0xd4d4d4, 0xfba0be, ht)
      drawBocchiIcon(
        ctx,
        btn.item.icon,
        iconCenterX - iconSize / 2,
        iconCenterY - iconSize / 2,
        iconSize,
        iconColor
      )

      if (!btn.isIconOnly) {
        const label = (btn.item as MisayosMenuItem).label
        const btnFontPx = btn.isCjk ? lerp(ht, 4.3, 4.8) : lerp(ht, 4.75, 5.25)
        ctx.save()
        ctx.font = `700 ${btnFontPx}px ${BOCCHI_FONT_DISPLAY}`
        ctx.textBaseline = 'middle'
        ctx.textAlign = 'center'
        ctx.fillStyle = '#FFFFFF'
        ctx.fillText(label, btn.x + btn.w / 2 + 4.5, iconCenterY + 0.3)
        ctx.restore()
      }
    }

    ctx.restore() // end drawer scale
    ctx.restore()
  }

  function tick(now: number): void {
    if (!mounted) return
    for (const anim of allAnims) {
      if (anim.isAnimating() && !anim.isPaused()) {
        anim.update(now)
      }
    }
    renderStage(now)
    renderGui(now)
    rafId = requestAnimationFrame(tick)
  }

  function replayEntrance(): void {
    initAnimations(performance.now())
  }

  function mount(): void {
    if (mounted || typeof document === 'undefined') return
    mounted = true

    rootEl = document.createElement('div')
    rootEl.style.position = 'relative'
    rootEl.style.width = '100%'
    rootEl.style.height = '100%'
    rootEl.style.overflow = 'hidden'
    rootEl.style.background = '#07021C'

    stageCanvas = document.createElement('canvas')
    stageCanvas.style.position = 'absolute'
    stageCanvas.style.inset = '0'
    stageCanvas.style.width = '100%'
    stageCanvas.style.height = '100%'
    stageCanvas.style.display = 'block'
    stageCanvas.style.transformOrigin = 'center center'
    stageCanvas.style.willChange = 'transform, filter'
    stageCtx = stageCanvas.getContext('2d')

    uiCanvas = document.createElement('canvas')
    uiCanvas.style.position = 'absolute'
    uiCanvas.style.inset = '0'
    uiCanvas.style.width = '100%'
    uiCanvas.style.height = '100%'
    uiCanvas.style.display = 'block'
    uiCtx = uiCanvas.getContext('2d')

    uiCanvas.addEventListener('pointermove', handlePointerMove)
    uiCanvas.addEventListener('pointerleave', handlePointerLeave)
    uiCanvas.addEventListener('pointerdown', handlePointerDown)

    rootEl.appendChild(stageCanvas)
    rootEl.appendChild(uiCanvas)
    options.container.appendChild(rootEl)

    resize()
    if (typeof window !== 'undefined') {
      window.addEventListener('resize', resize, { passive: true })
    }

    const applyBocchiImg = (img: HTMLImageElement | null) => {
      bocchiImg = img
      if (img) {
        bocchiOutlineCanvas = createDilatedTintCanvas(img, '#FFFFFF', 5)
        bocchiShadowCanvas = createDilatedTintCanvas(img, 'rgba(0, 0, 0, 0.25)', 5)
        vinylCanvas = createVinylCanvas(img, 512)
      }
    }
    const cachedBocchi = getCachedBocchiImage(assets.bocchi)
    if (cachedBocchi !== undefined) {
      applyBocchiImg(cachedBocchi)
    } else {
      void loadBocchiImage(assets.bocchi).then(applyBocchiImg)
    }

    const cachedLogo = getCachedBocchiImage(assets.logo)
    if (cachedLogo) {
      logoCanvas = createTintedImageCanvas(cachedLogo, '#FFFFFF')
    } else if (cachedLogo === undefined) {
      void loadBocchiImage(assets.logo).then((img) => {
        if (img) logoCanvas = createTintedImageCanvas(img, '#FFFFFF')
      })
    }

    initAnimations(performance.now())
    rafId = requestAnimationFrame(tick)
  }

  function unmount(): void {
    if (!mounted) return
    mounted = false
    if (rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId)
      rafId = null
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('resize', resize)
    }
    if (uiCanvas) {
      uiCanvas.removeEventListener('pointermove', handlePointerMove)
      uiCanvas.removeEventListener('pointerleave', handlePointerLeave)
      uiCanvas.removeEventListener('pointerdown', handlePointerDown)
    }
    if (rootEl && rootEl.parentNode) {
      rootEl.parentNode.removeChild(rootEl)
    }
    rootEl = null
    stageCanvas = null
    stageCtx = null
    uiCanvas = null
    uiCtx = null
  }

  function setLocale(locale: BocchiLocale): void {
    activeLocale = resolveBocchiLocale(locale)
    resolvedTexts = getResolvedTexts()
    syncButtonLabels()
  }

  return {
    mount,
    unmount,
    replayEntrance,
    resize,
    setLocale
  }
}
