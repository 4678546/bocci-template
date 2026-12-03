import { lerp, rgba } from './bezier'

export interface Point2D {
  x: number
  y: number
}

export interface Rect2D {
  x: number
  y: number
  w: number
  h: number
}

export function calculateCenterPosition(p1: Point2D, p2: Point2D): Point2D {
  return {
    x: (p1.x + p2.x) / 2,
    y: (p1.y + p2.y) / 2
  }
}

/**
 * Nearest-edge fly-in origin matching upstream `ScreenUtils.calculateStartPosition`.
 */
export function calculateStartPosition(
  finalX: number,
  finalY: number,
  elWidth: number,
  elHeight: number,
  screenW: number,
  screenH: number,
  offset: number
): Point2D {
  let startX = finalX
  let startY = finalY

  const distToLeft = finalX
  const distToRight = screenW - (finalX + elWidth)
  const distToTop = finalY
  const distToBottom = screenH - (finalY + elHeight)

  let minDist = distToLeft
  let nearestEdge = 0
  if (distToRight < minDist) {
    minDist = distToRight
    nearestEdge = 1
  }
  if (distToTop < minDist) {
    minDist = distToTop
    nearestEdge = 2
  }
  if (distToBottom < minDist) {
    nearestEdge = 3
  }

  switch (nearestEdge) {
    case 0:
      startX = -elWidth - offset
      break
    case 1:
      startX = screenW + offset
      break
    case 2:
      startY = -elHeight - offset
      break
    case 3:
      startY = screenH + offset
      break
  }

  return { x: startX, y: startY }
}

export function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.max(0, Math.min(r, Math.min(Math.abs(w), Math.abs(h)) / 2))
  ctx.beginPath()
  if (radius === 0) {
    ctx.rect(x, y, w, h)
    return
  }
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

export function drawDashLine(
  ctx: CanvasRenderingContext2D,
  start: Point2D,
  end: Point2D,
  interval: number,
  color: string,
  width: number
): void {
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.setLineDash([interval, interval])
  ctx.beginPath()
  ctx.moveTo(start.x, start.y)
  ctx.lineTo(end.x, end.y)
  ctx.stroke()
  ctx.restore()
}

/**
 * Localized angled blinds rectangle matching upstream `StrokeElementsComponent.drawBlindsRect`.
 */
export function drawBlindsRect(
  ctx: CanvasRenderingContext2D,
  rect: Rect2D,
  stripeWidth: number,
  spacing: number,
  rotateDeg: number,
  color: string
): void {
  if (rect.w <= 0 || rect.h <= 0) return
  ctx.save()
  ctx.beginPath()
  ctx.rect(rect.x, rect.y, rect.w, rect.h)
  ctx.clip()

  const cx = rect.x + rect.w / 2
  const cy = rect.y + rect.h / 2
  ctx.translate(cx, cy)
  ctx.rotate((rotateDeg * Math.PI) / 180)
  ctx.translate(-cx, -cy)

  const diagonal = Math.hypot(rect.w, rect.h)
  const startOffsetX = (diagonal - rect.w) / 2
  const startOffsetY = (diagonal - rect.h) / 2
  const top = rect.y - startOffsetY
  const height = rect.h + startOffsetY * 2
  const step = Math.max(0.5, stripeWidth + spacing)

  ctx.fillStyle = color
  let currentX = rect.x - startOffsetX
  const endX = rect.x + rect.w + startOffsetX
  while (currentX < endX) {
    ctx.fillRect(currentX, top, stripeWidth, height)
    currentX += step
  }

  ctx.restore()
}

/**
 * Quadratic-Bezier repeater squares matching upstream `SkijaEffects.drawShapeAlongCurve`.
 */
export function drawShapeAlongCurve(
  ctx: CanvasRenderingContext2D,
  shapeSize: number,
  hexColor: number,
  baseAlpha: number,
  numCopies: number,
  p0: Point2D,
  p1: Point2D,
  p2: Point2D,
  initialRotationDeg: number,
  startScale: number,
  endScale: number,
  startOpacity: number,
  endOpacity: number
): void {
  if (numCopies <= 0 || baseAlpha <= 0) return
  const rotRad = (initialRotationDeg * Math.PI) / 180
  const half = shapeSize / 2

  for (let i = 0; i < numCopies; i++) {
    const t = numCopies === 1 ? 0 : i / (numCopies - 1)
    const mt = 1 - t
    const x = mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x
    const y = mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y

    const scale = lerp(t, startScale, endScale)
    const opacity = baseAlpha * lerp(t, startOpacity, endOpacity)

    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(rotRad)
    ctx.scale(scale, scale)
    ctx.fillStyle = rgba(hexColor, opacity)
    ctx.fillRect(-half, -half, shapeSize, shapeSize)
    ctx.restore()
  }
}

export function measureTrackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  spacing = 0
): number {
  if (!text) return 0
  const base = ctx.measureText(text).width
  return base + spacing * text.length
}

export function drawTrackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  spacing = 0
): number {
  ctx.fillStyle = color
  if (spacing === 0) {
    ctx.fillText(text, x, y)
    return x + ctx.measureText(text).width
  }
  let cursor = x
  for (let i = 0; i < text.length; i++) {
    const ch = text.charAt(i)
    ctx.fillText(ch, cursor, y)
    cursor += ctx.measureText(ch).width + spacing
  }
  return cursor
}

export interface TextBoxOptions {
  text: string
  x: number
  y: number
  fontPx: number
  fontSpec: string
  rectColor: string
  textColor: string
  spacing?: number
  expandX?: number
  expandY?: number
  radius?: number
}

/**
 * Exact port of upstream `RenderUtils.drawTextBox`.
 */
export function drawTextBox(
  ctx: CanvasRenderingContext2D,
  opts: TextBoxOptions
): { boxW: number; boxH: number } {
  const spacing = opts.spacing ?? 0
  const expandX = opts.expandX ?? 1
  const expandY = opts.expandY ?? 1
  const radius = opts.radius ?? 0

  ctx.save()
  ctx.font = opts.fontSpec
  ctx.textBaseline = 'top'
  ctx.textAlign = 'left'

  const textW = measureTrackedText(ctx, opts.text, spacing)
  const lineH = opts.fontPx
  const boxW = textW * expandX
  const boxH = lineH * expandY
  const boxX = opts.x - (textW * (expandX - 1)) / 2
  const boxY = opts.y - (lineH * (expandY - 1)) / 2

  ctx.fillStyle = opts.rectColor
  drawRoundedRectPath(ctx, boxX, boxY, boxW, boxH, radius)
  ctx.fill()

  drawTrackedText(ctx, opts.text, opts.x, opts.y - lineH * 0.08, opts.textColor, spacing)
  ctx.restore()

  return { boxW, boxH }
}

/**
 * Exact port of upstream `RenderUtils.drawTextStrokeBox`.
 */
export function drawTextStrokeBox(
  ctx: CanvasRenderingContext2D,
  opts: TextBoxOptions & { strokeWidth?: number }
): { boxW: number; boxH: number } {
  const spacing = opts.spacing ?? 0
  const expandX = opts.expandX ?? 1
  const expandY = opts.expandY ?? 1
  const radius = opts.radius ?? 0
  const strokeWidth = opts.strokeWidth ?? 0.5

  ctx.save()
  ctx.font = opts.fontSpec
  ctx.textBaseline = 'top'
  ctx.textAlign = 'left'

  const textW = measureTrackedText(ctx, opts.text, spacing)
  const lineH = opts.fontPx
  const boxW = textW * expandX
  const boxH = lineH * expandY
  const boxX = opts.x - (textW * (expandX - 1)) / 2
  const boxY = opts.y - (lineH * (expandY - 1)) / 2

  ctx.strokeStyle = opts.rectColor
  ctx.lineWidth = strokeWidth
  drawRoundedRectPath(ctx, boxX, boxY, boxW, boxH, radius)
  ctx.stroke()

  drawTrackedText(ctx, opts.text, opts.x, opts.y - lineH * 0.08, opts.textColor, spacing)
  ctx.restore()

  return { boxW, boxH }
}
