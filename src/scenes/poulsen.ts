import { BezierAnimation, BezierControlPoints, clamp, lerp, rgba } from '../animation/bezier'
import { calculateStartPosition } from '../animation/geometry'
import { createTintedImageCanvas, loadBocchiImage } from '../assets/loader'
import { getBocchiMessages, resolveBocchiLocale, type BocchiLocale } from '../i18n/messages'
import {
  BOCCHI_FONT_DISPLAY,
  BOCCHI_FONT_JP,
  computeFrameMetrics,
  computeMainMenuLogoRect,
  resolveBocchiAssets,
  type BocchiAssetPaths,
  type BocchiStageController,
  type PoulsenMenuItem
} from './types'

export interface PoulsenStageOptions {
  container: HTMLElement
  assets?: BocchiAssetPaths
  locale?: BocchiLocale
  firstName?: string
  lastName?: string
  japaneseName?: string
  japaneseKana?: string
  aliasText?: string
  infoTitle?: string
  infoLine1?: string
  infoLine2?: string
  menuItems?: PoulsenMenuItem[]
  logoDelayMs?: number
  onAction?: (id: string, item: PoulsenMenuItem) => void
}

const DEFAULT_MENU_IDS = [{ id: 'single' }] as const
const ENTRANCE_DURATION = 800
const ANIM_OFFSET = 50
const EASE_OUT_CUBIC = BezierControlPoints.CUBIC_OUT

interface PoulsenButtonBounds {
  item: PoulsenMenuItem
  x: number
  y: number
  w: number
  h: number
  hovered: boolean
}

/**
 * 1:1 Canvas 2D port of upstream `MainMenuScreen` (Poulsen pop-magazine style) and all 14 components.
 */
export function createPoulsenStage(options: PoulsenStageOptions): BocchiStageController {
  const assets = resolveBocchiAssets(options.assets)
  let activeLocale: BocchiLocale = resolveBocchiLocale(options.locale)
  const logoDelayMs = options.logoDelayMs ?? 1000

  function getResolvedTexts() {
    const p = getBocchiMessages(activeLocale).poulsen
    return {
      firstName: options.firstName ?? p.firstName,
      lastName: options.lastName ?? p.lastName,
      japaneseName: options.japaneseName ?? p.japaneseName,
      japaneseKana: options.japaneseKana ?? p.japaneseKana,
      aliasText: options.aliasText ?? p.aliasText,
      infoTitle: options.infoTitle ?? p.infoTitle,
      infoLine1: options.infoLine1 ?? p.infoLine1,
      infoLine2: options.infoLine2 ?? p.infoLine2
    }
  }

  function buildLocalizedMenu(): PoulsenMenuItem[] {
    const p = getBocchiMessages(activeLocale).poulsen.menu
    return (
      options.menuItems ??
      DEFAULT_MENU_IDS.map((d) => ({
        id: d.id,
        label: p[d.id]
      }))
    )
  }

  let canvas: HTMLCanvasElement | null = null
  let ctx: CanvasRenderingContext2D | null = null
  let mounted = false
  let rafId: number | null = null
  let metrics = computeFrameMetrics(1280, 720)
  let stageStartMs = 0

  let gotohImg: HTMLImageElement | null = null
  let img1: HTMLImageElement | null = null
  let img2: HTMLImageElement | null = null
  let logoCanvas: HTMLCanvasElement | null = null

  let pointerX = -9999
  let pointerY = -9999
  const buttonBounds: PoulsenButtonBounds[] = buildLocalizedMenu().map((item) => ({
    item,
    x: 0,
    y: 0,
    w: 0,
    h: 0,
    hovered: false
  }))

  function syncMenuLabels(): void {
    const items = buildLocalizedMenu()
    for (let i = 0; i < buttonBounds.length && i < items.length; i++) {
      buttonBounds[i].item = items[i]
    }
  }

  // Animations matching upstream Map order 0..14
  let alphaAnimation: BezierAnimation<number>
  let bgLargeImageAnim: BezierAnimation<number>
  let hitoriTextAnim: BezierAnimation<number>
  let bottomHitoriTextAnim: BezierAnimation<number>
  let gotoText1Anim: BezierAnimation<number>
  let gotoText2Anim: BezierAnimation<number>
  let leftSquareAnim: BezierAnimation<number>
  let middleSquareAnim: BezierAnimation<number>
  let rightSquareAnim: BezierAnimation<number>
  let imageBlockAnim: BezierAnimation<number>
  let gotohNameAnim: BezierAnimation<number>
  let febInfoGroupAnim: BezierAnimation<number>
  let aliasTextBlockAnim: BezierAnimation<number>
  let mainGotohImageAnim: BezierAnimation<number>
  let dotAlpha1Anim: BezierAnimation<number>
  let dotAlpha2Anim: BezierAnimation<number>
  let dotAlpha3Anim: BezierAnimation<number>
  let circle1Anim: BezierAnimation<number>
  let circle2Anim: BezierAnimation<number>
  let circle3Anim: BezierAnimation<number>
  let allAnims: BezierAnimation<number>[] = []

  function initAnimations(now: number): void {
    stageStartMs = now
    alphaAnimation = BezierAnimation.createFloat(0, 255, 1500, BezierControlPoints.EASE_IN_OUT)
    let anchor = alphaAnimation

    // 1. BgImage
    bgLargeImageAnim = BezierAnimation.createFloat(0, 1, ENTRANCE_DURATION, EASE_OUT_CUBIC)
    anchor = anchor.then(bgLargeImageAnim, 0.1)

    // 2. BigFirstName
    hitoriTextAnim = BezierAnimation.createFloat(0, 1, ENTRANCE_DURATION, EASE_OUT_CUBIC)
    anchor = anchor.then(hitoriTextAnim, 0.1)

    // 3. BottomLastName
    bottomHitoriTextAnim = BezierAnimation.createFloat(0, 1, ENTRANCE_DURATION, EASE_OUT_CUBIC)
    anchor = anchor.then(bottomHitoriTextAnim, 0.1)

    // 4. BigLastName
    gotoText1Anim = BezierAnimation.createFloat(0, 1, ENTRANCE_DURATION, EASE_OUT_CUBIC)
    gotoText2Anim = BezierAnimation.createFloat(0, 1, ENTRANCE_DURATION, EASE_OUT_CUBIC)
    anchor.then(gotoText1Anim, 0.1)
    anchor = anchor.then(gotoText2Anim, 0.05)

    // 5. ThreeSquares
    leftSquareAnim = BezierAnimation.createFloat(0, 1, ENTRANCE_DURATION, EASE_OUT_CUBIC)
    middleSquareAnim = BezierAnimation.createFloat(0, 1, ENTRANCE_DURATION, EASE_OUT_CUBIC)
    rightSquareAnim = BezierAnimation.createFloat(0, 1, ENTRANCE_DURATION, EASE_OUT_CUBIC)
    anchor.then(leftSquareAnim, 0.1)
    leftSquareAnim.then(middleSquareAnim, 0.05)
    anchor = middleSquareAnim.then(rightSquareAnim, 0.05)

    // 6. ImagesBlock
    imageBlockAnim = BezierAnimation.createFloat(0, 1, ENTRANCE_DURATION, EASE_OUT_CUBIC)
    anchor = anchor.then(imageBlockAnim, 0.1)

    // 7. JapaneseNames
    gotohNameAnim = BezierAnimation.createFloat(0, 1, ENTRANCE_DURATION, EASE_OUT_CUBIC)
    anchor = anchor.then(gotohNameAnim, 0.1)

    // 8. AdditionInfo
    febInfoGroupAnim = BezierAnimation.createFloat(0, 1, ENTRANCE_DURATION, EASE_OUT_CUBIC)
    anchor = anchor.then(febInfoGroupAnim, 0.1)

    // 9. AliasText
    aliasTextBlockAnim = BezierAnimation.createFloat(0, 1, ENTRANCE_DURATION, EASE_OUT_CUBIC)
    anchor = anchor.then(aliasTextBlockAnim, 0.1)

    // 10. MainTachie
    mainGotohImageAnim = BezierAnimation.createFloat(0, 1, ENTRANCE_DURATION, EASE_OUT_CUBIC)
    anchor = anchor.then(mainGotohImageAnim, 0.1)

    // 11. Dots
    const maxDot = 255 / 3
    dotAlpha1Anim = BezierAnimation.createFloat(0, maxDot, 600, BezierControlPoints.EASE_IN_OUT)
    dotAlpha2Anim = BezierAnimation.createFloat(0, maxDot, 600, BezierControlPoints.EASE_IN_OUT)
    dotAlpha3Anim = BezierAnimation.createFloat(
      0,
      255 - 2 * maxDot,
      600,
      BezierControlPoints.EASE_IN_OUT
    )
    anchor.then(dotAlpha1Anim, 0.2)
    dotAlpha1Anim.then(dotAlpha2Anim, 0.4)
    anchor = dotAlpha2Anim.then(dotAlpha3Anim, 0.4)

    // 12. Circles
    const circleDur = Math.round(2000 / 3)
    circle1Anim = BezierAnimation.createFloat(0, 255, circleDur, BezierControlPoints.EASE_IN_OUT)
    circle2Anim = BezierAnimation.createFloat(0, 255, circleDur, BezierControlPoints.EASE_IN_OUT)
    circle3Anim = BezierAnimation.createFloat(0, 255, circleDur, BezierControlPoints.EASE_IN_OUT)
    anchor.then(circle1Anim, 0.4).then(circle2Anim, 0.4).then(circle3Anim, 0.4)

    allAnims = [
      alphaAnimation,
      bgLargeImageAnim,
      hitoriTextAnim,
      bottomHitoriTextAnim,
      gotoText1Anim,
      gotoText2Anim,
      leftSquareAnim,
      middleSquareAnim,
      rightSquareAnim,
      imageBlockAnim,
      gotohNameAnim,
      febInfoGroupAnim,
      aliasTextBlockAnim,
      mainGotohImageAnim,
      dotAlpha1Anim,
      dotAlpha2Anim,
      dotAlpha3Anim,
      circle1Anim,
      circle2Anim,
      circle3Anim
    ]

    alphaAnimation.set(255, now)
  }

  function resize(): void {
    if (!canvas) return
    const rect = options.container.getBoundingClientRect()
    metrics = computeFrameMetrics(rect.width || 1280, rect.height || 720)
    const w = Math.round(metrics.cssWidth * metrics.dpr)
    const h = Math.round(metrics.cssHeight * metrics.dpr)
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
  }

  function handlePointerMove(e: PointerEvent): void {
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    pointerX = (e.clientX - rect.left) / metrics.unitScale
    pointerY = (e.clientY - rect.top) / metrics.unitScale
  }

  function handlePointerLeave(): void {
    pointerX = -9999
    pointerY = -9999
  }

  function handlePointerDown(e: PointerEvent): void {
    handlePointerMove(e)
    for (const b of buttonBounds) {
      if (pointerX >= b.x && pointerX <= b.x + b.w && pointerY >= b.y && pointerY <= b.y + b.h) {
        options.onAction?.(b.item.id, b.item)
        return
      }
    }
  }

  function renderFrame(now: number): void {
    if (!ctx || !canvas) return
    const W = metrics.scaledWidth
    const H = metrics.scaledHeight
    const scale = metrics.dpr * metrics.unitScale

    const {
      firstName,
      lastName,
      japaneseName,
      japaneseKana,
      aliasText,
      infoTitle,
      infoLine1,
      infoLine2
    } = getResolvedTexts()
    const isCjkFirst = /[^\x00-\x7F]/.test(firstName)
    const isCjkLast = /[^\x00-\x7F]/.test(lastName)

    const rect1Width = W * 0.412
    const rect1PosX = (W - rect1Width) / 2
    const rect3PosX = rect1PosX + rect1Width
    const bgFontSize = ((H * 0.205) / 0.305) * 0.5 // 0.5x Skia font scale
    const globalAlpha = clamp(alphaAnimation.getCurrentValue() / 255, 0, 1)

    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.save()
    ctx.scale(scale, scale)
    ctx.globalAlpha = globalAlpha

    // === 0. BgRectsComponent ===
    ctx.fillStyle = '#FFFFFF'
    ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = '#F567B4'
    ctx.fillRect(rect1PosX, 0, rect1Width, H)
    ctx.fillStyle = '#F198D3'
    ctx.fillRect(rect3PosX, 0, W - rect3PosX, H)

    // === 1. BgImageComponent ===
    const bgImgW = rect1Width * 0.644 * 2.74
    const bgImgH = bgImgW * 3.51
    const bgImgFinalX = -(W * 0.188)
    const bgImgFinalY = -bgImgH / 30
    const bgImgStart = calculateStartPosition(bgImgFinalX, bgImgFinalY, bgImgW, bgImgH, W, H, ANIM_OFFSET)
    const bgT = bgLargeImageAnim.getCurrentValue()
    const curBgX = lerp(bgT, bgImgStart.x, bgImgFinalX)
    const curBgY = lerp(bgT, bgImgStart.y, bgImgFinalY)

    if (gotohImg && bgT > 0.004) {
      ctx.save()
      ctx.globalAlpha = globalAlpha * bgT * 0.18
      ctx.translate(curBgX + bgImgW / 2, curBgY + bgImgH / 2)
      ctx.scale(-1, 1)
      ctx.drawImage(gotohImg, -bgImgW / 2, -bgImgH / 2, bgImgW, bgImgH)
      ctx.restore()
    }
    const stripY = H * 0.586
    const stripH = H * 0.086
    ctx.fillStyle = rgba(0xffffff, bgT)
    ctx.fillRect(rect3PosX, stripY, W - rect3PosX, stripH)

    // === 2. BigFirstNameComponent ("HITORI" left) ===
    const hitoriFontPx = bgFontSize * (isCjkFirst ? (firstName.length >= 3 ? 0.3 : 0.4) : 0.552)
    ctx.save()
    ctx.font = `900 ${hitoriFontPx}px ${BOCCHI_FONT_DISPLAY}`
    ctx.textBaseline = 'top'
    ctx.textAlign = 'left'
    const hitoriW = ctx.measureText(firstName).width
    const hitoriFinalX = isCjkFirst ? Math.max(8, (rect1PosX - hitoriW) * 0.5) : rect1PosX * 0.5
    const hitoriFinalY = H * 0.2 + hitoriFontPx / 4
    const hitoriStart = calculateStartPosition(
      hitoriFinalX - hitoriW / 2,
      hitoriFinalY - hitoriFontPx,
      hitoriW,
      hitoriFontPx,
      W,
      H,
      ANIM_OFFSET
    )
    const hitT = hitoriTextAnim.getCurrentValue()
    ctx.fillStyle = rgba(0xe95a9f, hitT * (0xee / 255))
    ctx.fillText(
      firstName,
      lerp(hitT, hitoriStart.x, hitoriFinalX),
      lerp(hitT, hitoriStart.y, hitoriFinalY)
    )
    ctx.restore()

    // === 3. BottomLastNameComponent ("HITORI" bottom) ===
    const bottomFontPx = isCjkFirst ? bgFontSize * 0.76 : bgFontSize
    ctx.save()
    ctx.font = `900 ${bottomFontPx}px ${BOCCHI_FONT_DISPLAY}`
    ctx.textBaseline = 'top'
    ctx.textAlign = 'left'
    const botW = ctx.measureText(firstName).width
    const botFinalX = rect1PosX - bottomFontPx / 9
    const botFinalY = stripY + stripH + bottomFontPx / 4.7
    const botStart = calculateStartPosition(
      botFinalX,
      botFinalY - bottomFontPx,
      botW,
      bottomFontPx,
      W,
      H,
      ANIM_OFFSET
    )
    const botT = bottomHitoriTextAnim.getCurrentValue()
    ctx.fillStyle = rgba(0xff86c0, botT)
    ctx.fillText(
      firstName,
      lerp(botT, botStart.x, botFinalX),
      lerp(botT, botStart.y + bottomFontPx, botFinalY)
    )
    ctx.restore()

    // === 4. BigLastNameComponent ("GOTO" x2) ===
    const lastFontPx = isCjkLast ? bgFontSize * 0.8 : bgFontSize
    ctx.save()
    ctx.font = `900 ${lastFontPx}px ${BOCCHI_FONT_DISPLAY}`
    ctx.textBaseline = 'top'
    ctx.textAlign = 'left'
    const gotoW = ctx.measureText(lastName).width
    const spacingGoto = H * 0.045
    const goto1X = rect1PosX - lastFontPx / 30
    const goto1Y = lastFontPx / 4 + spacingGoto
    const goto1Start = calculateStartPosition(
      goto1X,
      goto1Y - lastFontPx,
      gotoW,
      lastFontPx,
      W,
      H,
      ANIM_OFFSET
    )
    const goto2Y = goto1Y + lastFontPx * 1.25 + spacingGoto
    const goto2Start = calculateStartPosition(
      goto1X,
      goto2Y - lastFontPx,
      gotoW,
      lastFontPx,
      W,
      H,
      ANIM_OFFSET
    )
    const g1T = gotoText1Anim.getCurrentValue()
    const g2T = gotoText2Anim.getCurrentValue()
    ctx.fillStyle = rgba(0xff86c0, g1T)
    ctx.fillText(
      lastName,
      lerp(g1T, goto1Start.x, goto1X),
      lerp(g1T, goto1Start.y + lastFontPx, goto1Y)
    )
    ctx.fillStyle = rgba(0xe95a9f, g2T)
    ctx.fillText(
      lastName,
      lerp(g2T, goto2Start.x, goto1X),
      lerp(g2T, goto2Start.y + lastFontPx, goto2Y)
    )
    ctx.restore()

    // === 5. ThreeSquaresComponent ===
    const sqSize = 15
    const sqSpace = sqSize / 3
    const sqFinalY = H * 0.65 - sqSize / 2
    const midSqX = rect1PosX * 0.75 - sqSize / 2
    const leftSqX = midSqX - sqSpace - sqSize
    const rightSqX = midSqX + sqSize + sqSpace
    const sqSpecs: Array<{ x: number; anim: BezierAnimation<number> }> = [
      { x: leftSqX, anim: leftSquareAnim },
      { x: midSqX, anim: middleSquareAnim },
      { x: rightSqX, anim: rightSquareAnim }
    ]
    for (const sq of sqSpecs) {
      const sT = sq.anim.getCurrentValue()
      const start = calculateStartPosition(sq.x, sqFinalY, sqSize, sqSize, W, H, ANIM_OFFSET)
      ctx.fillStyle = rgba(0xe95a9f, sT)
      ctx.fillRect(lerp(sT, start.x, sq.x), lerp(sT, start.y, sqFinalY), sqSize, sqSize)
    }

    // === 6. ImagesBlockComponent ===
    const rect4W = bgFontSize * 1.25
    const anchorGotoW = Math.max(gotoW, bgFontSize * 1.35)
    const rect4Y = goto1Y + bgFontSize
    const rect4H = stripH / 2
    const imgSqSize = H * 0.117
    const maxRect4X = W - 16 - rect4W - imgSqSize
    const rect4X = Math.min(maxRect4X, rect1PosX + anchorGotoW * 0.86 - rect4W / 2)
    const imgBlockW = rect4W + imgSqSize
    const imgBlockH = rect4Y + rect4H - goto1Y
    const imgBlockStart = calculateStartPosition(
      rect4X,
      goto1Y,
      imgBlockW,
      imgBlockH,
      W,
      H,
      ANIM_OFFSET
    )
    const ibT = imageBlockAnim.getCurrentValue()
    if (ibT > 0.004) {
      ctx.save()
      ctx.globalAlpha = globalAlpha * ibT
      ctx.translate(lerp(ibT, imgBlockStart.x, rect4X) - rect4X, lerp(ibT, imgBlockStart.y, goto1Y) - goto1Y)
      ctx.fillStyle = '#E95A9F'
      ctx.fillRect(rect4X, rect4Y, rect4W, rect4H)

      const imgDrawX = rect4X + rect4W
      const innerImgSize = imgSqSize * 0.85
      const pad = (imgSqSize - innerImgSize) / 2
      ctx.fillStyle = '#FFFFFF'
      ctx.fillRect(imgDrawX, goto1Y, imgSqSize, imgSqSize)
      if (img1) {
        ctx.drawImage(img1, imgDrawX + pad, goto1Y + pad, innerImgSize, innerImgSize)
      }
      const img2Y = rect4Y + rect4H - imgSqSize
      ctx.fillStyle = '#FFFFFF'
      ctx.fillRect(imgDrawX, img2Y, imgSqSize, imgSqSize)
      if (img2) {
        ctx.drawImage(img2, imgDrawX + pad, img2Y + pad, innerImgSize, innerImgSize)
      }
      ctx.restore()
    }

    // === 7. JapaneseNamesComponent ===
    const jpNamePx = bgFontSize * 0.221
    const jpKanaPx = jpNamePx * 0.375
    ctx.save()
    ctx.font = `700 ${jpNamePx}px ${BOCCHI_FONT_JP}`
    ctx.textBaseline = 'top'
    ctx.textAlign = 'left'
    const jpNameW = ctx.measureText(japaneseName).width
    ctx.font = `700 ${jpKanaPx}px ${BOCCHI_FONT_JP}`
    const jpKanaW = ctx.measureText(japaneseKana).width

    const jpNameX = rect1PosX * 0.5 - jpNameW / 2
    const jpNameY = H * 0.8 - jpNamePx / 2
    const jpKanaX = jpNameX + jpNameW * 0.07
    const jpKanaY = jpNameY - jpNamePx - jpKanaPx * 1.25
    const jpMinX = Math.min(jpNameX, jpKanaX)
    const jpMinY = jpKanaY - jpKanaPx
    const jpMaxX = Math.max(jpNameX + jpNameW, jpKanaX + jpKanaW)
    const jpMaxY = jpNameY + jpNamePx
    const jpStart = calculateStartPosition(
      jpMinX,
      jpMinY,
      jpMaxX - jpMinX,
      jpMaxY - jpMinY,
      W,
      H,
      ANIM_OFFSET
    )
    const jpT = gotohNameAnim.getCurrentValue()
    if (jpT > 0.004) {
      ctx.globalAlpha = globalAlpha * jpT
      ctx.translate(lerp(jpT, jpStart.x, jpMinX) - jpMinX, lerp(jpT, jpStart.y, jpMinY) - jpMinY)
      ctx.font = `700 ${jpNamePx}px ${BOCCHI_FONT_JP}`
      ctx.fillStyle = '#E95A9F'
      ctx.fillText(japaneseName, jpNameX, jpNameY)
      ctx.font = `700 ${jpKanaPx}px ${BOCCHI_FONT_JP}`
      ctx.fillStyle = '#000000'
      ctx.fillText(japaneseKana, jpKanaX, jpKanaY)
    }
    ctx.restore()

    // === 8. AdditionInfoComponent ===
    const infoH = H * 0.0322
    const infoFontPx = (infoH / 0.8) * 0.5
    ctx.save()
    ctx.font = `900 ${infoFontPx}px ${BOCCHI_FONT_DISPLAY}`
    ctx.textBaseline = 'top'
    ctx.textAlign = 'left'
    const febW = ctx.measureText(infoTitle).width
    const infoW = Math.max(W * 0.1076, febW)
    const infoX = rect3PosX
    const infoY = H * 0.734
    const infoStart = calculateStartPosition(infoX, infoY, infoW, infoH * 3, W, H, ANIM_OFFSET)
    const febT = febInfoGroupAnim.getCurrentValue()
    if (febT > 0.004) {
      ctx.globalAlpha = globalAlpha * febT
      ctx.translate(lerp(febT, infoStart.x, infoX) - infoX, lerp(febT, infoStart.y, infoY) - infoY)
      ctx.fillStyle = '#000000'
      ctx.fillRect(infoX, infoY, infoW, infoH)
      const textX = infoX + (infoW - febW) / 2
      const textY = infoY + infoH / 2 - infoFontPx / 4
      ctx.fillStyle = '#FFFFFF'
      ctx.fillText(infoTitle, textX, textY)
      ctx.font = `400 ${infoFontPx}px ${BOCCHI_FONT_DISPLAY}`
      ctx.fillStyle = '#424242'
      ctx.fillText(infoLine1, textX, textY + infoH)
      ctx.fillText(infoLine2, textX, textY + infoH * 2)
    }
    ctx.restore()

    // === 9. AliasTextComponent ===
    const aliasPx = bgFontSize * 0.175
    const quotePx = aliasPx * 0.9
    ctx.save()
    ctx.font = `700 ${aliasPx}px ${BOCCHI_FONT_JP}`
    ctx.textBaseline = 'top'
    ctx.textAlign = 'left'
    const aliasW = ctx.measureText(aliasText).width
    const aliasScaleX = aliasText.length <= 5 ? 0.85 : 0.68
    const aliasX = rect3PosX + 6 + quotePx * 0.55
    const aliasY = Math.max(H * 0.506, rect4Y + rect4H + 6)
    const aliasMinY = aliasY - quotePx * 0.2
    const aliasStart = calculateStartPosition(
      aliasX,
      aliasMinY,
      aliasW,
      aliasPx * 1.5,
      W,
      H,
      ANIM_OFFSET
    )
    const alT = aliasTextBlockAnim.getCurrentValue()
    if (alT > 0.004) {
      ctx.globalAlpha = globalAlpha * alT
      ctx.translate(lerp(alT, aliasStart.x, aliasX) - aliasX, lerp(alT, aliasStart.y, aliasMinY) - aliasMinY)
      const pivX = aliasX + aliasW / 2
      ctx.translate(pivX, aliasY)
      ctx.scale(aliasScaleX, 1)
      ctx.translate(-pivX, -aliasY)

      ctx.fillStyle = '#FFFFFF'
      ctx.font = `700 ${quotePx}px ${BOCCHI_FONT_JP}`
      ctx.fillText('“', aliasX - quotePx * 0.72, aliasY - quotePx * 0.15)
      ctx.font = `700 ${aliasPx}px ${BOCCHI_FONT_JP}`
      ctx.fillText(aliasText, aliasX, aliasY)
      ctx.font = `700 ${quotePx}px ${BOCCHI_FONT_JP}`
      ctx.fillText('”', aliasX + aliasW + 2, aliasY + aliasPx * 0.12)
    }
    ctx.restore()

    // === 10. MainTachieComponent ===
    const mainW = rect1Width * 0.644
    const mainH = mainW * 3.51
    const mainX = rect1PosX + mainW / 2.5
    const mainY = mainH <= H ? H - mainH : H * 0.05
    const mainStart = calculateStartPosition(mainX, mainY, mainW, mainH, W, H, ANIM_OFFSET)
    const mtT = mainGotohImageAnim.getCurrentValue()
    if (gotohImg && mtT > 0.004) {
      ctx.save()
      ctx.globalAlpha = globalAlpha * clamp(mtT, 0, 1)
      ctx.drawImage(
        gotohImg,
        lerp(mtT, mainStart.x, mainX),
        lerp(mtT, mainStart.y, mainY),
        mainW,
        mainH
      )
      ctx.restore()
    }

    // === 11. DotsComponent ===
    const rows = 5
    const cols = 8
    const dotR = 2.5
    const dotSpace = 5
    const gridW = cols * (2 * dotR) + (cols - 1) * dotSpace
    const gridH = rows * (2 * dotR) + (rows - 1) * dotSpace
    const dotsX = W - gridW
    const dotsY = H - gridH
    const totalDotAlpha = clamp(
      dotAlpha1Anim.getCurrentValue() + dotAlpha2Anim.getCurrentValue() + dotAlpha3Anim.getCurrentValue(),
      0,
      255
    )
    if (totalDotAlpha > 1) {
      const a1 = totalDotAlpha / 255
      const a2 = a1 * (0x66 / 255)
      const grad = ctx.createLinearGradient(
        dotsX - dotSpace,
        dotsY - dotSpace,
        dotsX + gridW + dotSpace,
        dotsY + gridH + dotSpace
      )
      grad.addColorStop(0, rgba(0xffffff, a1))
      grad.addColorStop(1, rgba(0xffffff, a2))
      ctx.fillStyle = grad
      ctx.beginPath()
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cx = dotsX + dotR + c * (2 * dotR + dotSpace)
          const cy = dotsY + dotR + r * (2 * dotR + dotSpace)
          ctx.moveTo(cx + dotR, cy)
          ctx.arc(cx, cy, dotR, 0, Math.PI * 2)
        }
      }
      ctx.fill()
    }

    // === 12. CirclesComponent ===
    const cX = W * 0.03
    const cY = H * 0.05
    const circles: Array<{ x: number; hex: number; anim: BezierAnimation<number> }> = [
      { x: cX, hex: 0xf24949, anim: circle1Anim },
      { x: cX * 2, hex: 0xe5439b, anim: circle2Anim },
      { x: cX * 3, hex: 0xff90c5, anim: circle3Anim }
    ]
    for (const c of circles) {
      ctx.fillStyle = rgba(c.hex, c.anim.getCurrentValue() / 255)
      ctx.beginPath()
      ctx.arc(c.x, cY, 3.5, 0, Math.PI * 2)
      ctx.fill()
    }

    // === 13. LogoComponent ===
    if (logoCanvas && now - stageStartMs >= logoDelayMs) {
      const logoRect = computeMainMenuLogoRect(W, H)
      ctx.drawImage(logoCanvas, logoRect.x, logoRect.y, logoRect.w, logoRect.h)
    }

    // === 14. ButtonControl ===
    const btnFontPx = bgFontSize * 0.221 * 0.3
    ctx.save()
    ctx.font = `400 ${btnFontPx}px ${BOCCHI_FONT_DISPLAY}`
    ctx.textBaseline = 'top'
    ctx.textAlign = 'left'
    let anyHovered = false
    const baseX = W * 0.03 - 3.5
    let curBtnY = H * 0.1
    for (const b of buttonBounds) {
      const textW = ctx.measureText(b.item.label).width
      b.x = baseX
      b.y = curBtnY - btnFontPx / 4
      b.w = textW + 8
      b.h = btnFontPx * 1.4
      b.hovered =
        pointerX >= b.x && pointerX <= b.x + b.w && pointerY >= b.y && pointerY <= b.y + b.h
      if (b.hovered) anyHovered = true
      ctx.fillStyle = b.hovered ? '#E95A9F' : '#000000'
      ctx.fillText(b.item.label, baseX, b.y)
      curBtnY += btnFontPx * 1.8
    }
    ctx.restore()
    canvas.style.cursor = anyHovered ? 'pointer' : 'default'

    ctx.restore()
  }

  function tick(now: number): void {
    if (!mounted) return
    for (const anim of allAnims) {
      if (anim.isAnimating() && !anim.isPaused()) {
        anim.update(now)
      }
    }
    renderFrame(now)
    rafId = requestAnimationFrame(tick)
  }

  function replayEntrance(): void {
    initAnimations(performance.now())
  }

  function mount(): void {
    if (mounted || typeof document === 'undefined') return
    mounted = true

    canvas = document.createElement('canvas')
    canvas.style.width = '100%'
    canvas.style.height = '100%'
    canvas.style.display = 'block'
    canvas.addEventListener('pointermove', handlePointerMove)
    canvas.addEventListener('pointerleave', handlePointerLeave)
    canvas.addEventListener('pointerdown', handlePointerDown)
    ctx = canvas.getContext('2d')

    options.container.appendChild(canvas)
    resize()
    if (typeof window !== 'undefined') {
      window.addEventListener('resize', resize, { passive: true })
    }

    void loadBocchiImage(assets.gotoh).then((img) => {
      gotohImg = img
    })
    void loadBocchiImage(assets.gotohImage1).then((img) => {
      img1 = img
    })
    void loadBocchiImage(assets.gotohImage2).then((img) => {
      img2 = img
    })
    void loadBocchiImage(assets.logo).then((img) => {
      if (img) logoCanvas = createTintedImageCanvas(img, '#FFFFFF')
    })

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
    if (canvas) {
      canvas.removeEventListener('pointermove', handlePointerMove)
      canvas.removeEventListener('pointerleave', handlePointerLeave)
      canvas.removeEventListener('pointerdown', handlePointerDown)
      if (canvas.parentNode) {
        canvas.parentNode.removeChild(canvas)
      }
    }
    canvas = null
    ctx = null
  }

  function setLocale(locale: BocchiLocale): void {
    activeLocale = resolveBocchiLocale(locale)
    syncMenuLabels()
  }

  return {
    mount,
    unmount,
    replayEntrance,
    resize,
    setLocale
  }
}
