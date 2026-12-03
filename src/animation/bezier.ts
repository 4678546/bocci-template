export type Interpolator<T> = (start: T, end: T, progress: number) => T

function defaultNowMs(): number {
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    return performance.now()
  }
  return Date.now()
}

/**
 * Cubic-bezier easing control points matching upstream `me.baier.animation.BezierControlPoints`.
 */
export class BezierControlPoints {
  readonly p1x: number
  readonly p1y: number
  readonly p2x: number
  readonly p2y: number

  constructor(p1x: number, p1y: number, p2x: number, p2y: number) {
    this.p1x = p1x
    this.p1y = p1y
    this.p2x = p2x
    this.p2y = p2y
  }

  equals(other: BezierControlPoints): boolean {
    return (
      this.p1x === other.p1x &&
      this.p1y === other.p1y &&
      this.p2x === other.p2x &&
      this.p2y === other.p2y
    )
  }

  get key(): string {
    return `${this.p1x},${this.p1y},${this.p2x},${this.p2y}`
  }

  static readonly EASE_IN_OUT = new BezierControlPoints(0.42, 0, 0.58, 1)
  static readonly EASE_OUT = new BezierControlPoints(0, 0, 0.58, 1)
  static readonly EASE_IN = new BezierControlPoints(0.42, 0, 1, 1)
  static readonly LINEAR = new BezierControlPoints(0, 0, 1, 1)
  static readonly BOUNCE = new BezierControlPoints(0.25, 0.1, 0.25, 1)
  static readonly ELASTIC = new BezierControlPoints(0.7, 0.0, 0.3, 1.0)
  static readonly CIRC_IN = new BezierControlPoints(0.55, 0, 1, 0.45)
  static readonly CIRC_OUT = new BezierControlPoints(0, 0.55, 0.45, 1)
  static readonly CIRC_IN_OUT = new BezierControlPoints(0.85, 0, 0.15, 1)
  static readonly CUBIC_IN = new BezierControlPoints(0.55, 0.055, 0.675, 0.19)
  static readonly CUBIC_OUT = new BezierControlPoints(0.215, 0.61, 0.355, 1)
  static readonly CUBIC_IN_OUT = new BezierControlPoints(0.645, 0.045, 0.355, 1)
  static readonly BACK_IN = new BezierControlPoints(0.6, -0.28, 0.735, 0.045)
  static readonly BACK_OUT = new BezierControlPoints(0.175, 0.885, 0.32, 1.275)
  static readonly BACK_IN_OUT = new BezierControlPoints(0.68, -0.55, 0.265, 1.55)
  static readonly EXPO_IN = new BezierControlPoints(0.95, 0.05, 0.795, 0.035)
  static readonly EXPO_OUT = new BezierControlPoints(0.19, 1, 0.22, 1)
  static readonly EXPO_IN_OUT = new BezierControlPoints(1, 0, 0, 1)
  static readonly QUAD_IN = new BezierControlPoints(0.55, 0.085, 0.68, 0.53)
  static readonly QUAD_OUT = new BezierControlPoints(0.25, 0.46, 0.45, 0.94)
  static readonly QUAD_IN_OUT = new BezierControlPoints(0.455, 0.03, 0.515, 0.955)
  static readonly QUART_IN = new BezierControlPoints(0.895, 0.03, 0.685, 0.22)
  static readonly QUART_OUT = new BezierControlPoints(0.165, 0.84, 0.44, 1)
  static readonly QUART_IN_OUT = new BezierControlPoints(0.77, 0, 0.175, 1)
  static readonly QUINT_IN = new BezierControlPoints(0.755, 0.05, 0.855, 0.06)
  static readonly QUINT_OUT = new BezierControlPoints(0.23, 1, 0.32, 1)
  static readonly QUINT_IN_OUT = new BezierControlPoints(0.86, 0, 0.07, 1)
  static readonly SINE_IN = new BezierControlPoints(0.47, 0, 0.745, 0.715)
  static readonly SINE_OUT = new BezierControlPoints(0.39, 0.575, 0.565, 1)
  static readonly SINE_IN_OUT = new BezierControlPoints(0.445, 0.05, 0.55, 0.95)
}

interface ChainedAnimationEntry<T> {
  animation: BezierAnimation<T>
  triggerProgress: number
  triggered: boolean
}

const SAMPLE_SIZE = 11
const NEWTON_MIN_SLOPE = 0.001
const NEWTON_ITERATIONS = 8
const SUBDIVISION_PRECISION = 0.0000001
const SUBDIVISION_MAX_ITERATIONS = 10
const CACHED_SAMPLE_TABLES = new Map<string, Float32Array>()

function calcBezier(t: number, a: number, b: number, c: number): number {
  return ((a * t + b) * t + c) * t
}

function getSlope(t: number, a: number, b: number, c: number): number {
  return 3.0 * a * t * t + 2.0 * b * t + c
}

function getSampleTable(cp: BezierControlPoints): Float32Array | null {
  if (cp.equals(BezierControlPoints.LINEAR)) {
    return null
  }
  const existing = CACHED_SAMPLE_TABLES.get(cp.key)
  if (existing) return existing

  const table = new Float32Array(SAMPLE_SIZE)
  const cx = 3.0 * cp.p1x
  const bx = 3.0 * (cp.p2x - cp.p1x) - cx
  const ax = 1.0 - cx - bx
  for (let i = 0; i < SAMPLE_SIZE; i++) {
    table[i] = calcBezier(i * (1.0 / (SAMPLE_SIZE - 1)), ax, bx, cx)
  }
  CACHED_SAMPLE_TABLES.set(cp.key, table)
  return table
}

/**
 * Declarative chained cubic-bezier animation timeline matching upstream `BezierAnimation`.
 */
export class BezierAnimation<T = number> {
  private startValue: T
  private targetValue: T
  private currentValue: T
  private readonly duration: number
  private readonly controlPoints: BezierControlPoints
  private readonly interpolateFn: Interpolator<T>

  private startTime = 0
  private animating = false
  private paused = false
  private pauseStartTime = 0
  private totalPausedTime = 0
  private progress = 0

  private readonly cx: number
  private readonly bx: number
  private readonly ax: number
  private readonly cy: number
  private readonly by: number
  private readonly ay: number
  private readonly sampleTable: Float32Array | null

  private onUpdateCb?: (value: T) => void
  private onCompleteCb?: () => void
  private chainedAnimations: ChainedAnimationEntry<T>[] = []

  tag = ''

  constructor(
    initialValue: T,
    targetValue: T,
    durationMs: number,
    controlPoints: BezierControlPoints,
    interpolateFn: Interpolator<T>
  ) {
    this.startValue = initialValue
    this.targetValue = targetValue
    this.currentValue = initialValue
    this.duration = durationMs <= 0 ? 1 : durationMs
    this.controlPoints = controlPoints
    this.interpolateFn = interpolateFn

    this.cx = 3.0 * controlPoints.p1x
    this.bx = 3.0 * (controlPoints.p2x - controlPoints.p1x) - this.cx
    this.ax = 1.0 - this.cx - this.bx

    this.cy = 3.0 * controlPoints.p1y
    this.by = 3.0 * (controlPoints.p2y - controlPoints.p1y) - this.cy
    this.ay = 1.0 - this.cy - this.by

    this.sampleTable = getSampleTable(controlPoints)
  }

  static createFloat(
    initialValue: number,
    targetValue: number,
    durationMs: number,
    controlPoints: BezierControlPoints = BezierControlPoints.LINEAR
  ): BezierAnimation<number> {
    return new BezierAnimation<number>(
      initialValue,
      targetValue,
      durationMs,
      controlPoints,
      (start, end, p) => start + (end - start) * p
    )
  }

  private getTForX(x: number): number {
    if (x <= 0.0) return 0.0
    if (x >= 1.0) return 1.0
    if (this.controlPoints.equals(BezierControlPoints.LINEAR) || !this.sampleTable) {
      return x
    }

    const step = 1.0 / (SAMPLE_SIZE - 1)
    let intervalStart = 0.0
    let currentSample = 1
    const lastSample = SAMPLE_SIZE - 1

    while (currentSample !== lastSample && this.sampleTable[currentSample] <= x) {
      intervalStart += step
      currentSample++
    }
    currentSample--

    const span = this.sampleTable[currentSample + 1] - this.sampleTable[currentSample]
    const dist = span === 0 ? 0 : (x - this.sampleTable[currentSample]) / span
    let guessForT = intervalStart + dist * step
    const initialSlope = getSlope(guessForT, this.ax, this.bx, this.cx)

    if (initialSlope >= NEWTON_MIN_SLOPE) {
      for (let i = 0; i < NEWTON_ITERATIONS; i++) {
        const currentX = calcBezier(guessForT, this.ax, this.bx, this.cx) - x
        if (Math.abs(currentX) < SUBDIVISION_PRECISION) return guessForT
        const currentSlope = getSlope(guessForT, this.ax, this.bx, this.cx)
        if (Math.abs(currentSlope) < NEWTON_MIN_SLOPE) break
        guessForT -= currentX / currentSlope
      }
      return guessForT
    }

    if (initialSlope === 0.0) {
      return guessForT
    }

    let lo = intervalStart
    let hi = intervalStart + step
    for (let i = 0; i < SUBDIVISION_MAX_ITERATIONS; i++) {
      guessForT = lo + (hi - lo) / 2.0
      const currentX = calcBezier(guessForT, this.ax, this.bx, this.cx) - x
      if (Math.abs(currentX) < SUBDIVISION_PRECISION) return guessForT
      if (currentX > 0.0) {
        hi = guessForT
      } else {
        lo = guessForT
      }
    }
    return guessForT
  }

  onUpdate(cb: (value: T) => void): this {
    this.onUpdateCb = cb
    return this
  }

  onComplete(cb: () => void): this {
    this.onCompleteCb = cb
    return this
  }

  start(now: number = defaultNowMs()): this {
    this.currentValue = this.startValue
    this.progress = 0.0
    this.startTime = now
    this.totalPausedTime = 0
    this.animating = true
    this.paused = false
    for (const entry of this.chainedAnimations) {
      entry.triggered = false
    }
    return this
  }

  reset(initialValue: T, targetValue: T, now: number = defaultNowMs()): this {
    this.startValue = initialValue
    this.targetValue = targetValue
    this.currentValue = initialValue
    this.progress = 0.0
    this.startTime = now
    this.totalPausedTime = 0
    this.animating = true
    this.paused = false
    for (const entry of this.chainedAnimations) {
      entry.triggered = false
    }
    return this
  }

  set(value: T, now: number = defaultNowMs()): this {
    if (this.animating && !this.paused) {
      this.update(now)
    }
    this.startValue = this.currentValue
    this.targetValue = value
    this.progress = 0.0
    this.startTime = now
    this.animating = true
    this.paused = false
    this.totalPausedTime = 0
    for (const entry of this.chainedAnimations) {
      entry.triggered = false
    }
    return this
  }

  pause(now: number = defaultNowMs()): void {
    if (this.animating && !this.paused) {
      this.paused = true
      this.pauseStartTime = now
    }
  }

  resume(now: number = defaultNowMs()): void {
    if (this.animating && this.paused) {
      this.paused = false
      this.totalPausedTime += now - this.pauseStartTime
    }
  }

  stop(now: number = defaultNowMs()): void {
    this.animating = false
    this.paused = false
    this.progress = 1.0
    const t = this.getTForX(1.0)
    const bezierY = calcBezier(t, this.ay, this.by, this.cy)
    this.currentValue = this.interpolateFn(this.startValue, this.targetValue, bezierY)
    this.onUpdateCb?.(this.currentValue)
    this.checkAndTriggerChainedAnimations(now)
    this.onCompleteCb?.()
  }

  update(now: number = defaultNowMs()): T {
    if (!this.animating || this.paused) {
      return this.currentValue
    }
    const elapsed = now - this.startTime - this.totalPausedTime
    this.progress = clamp(elapsed / this.duration, 0, 1)

    const t = this.getTForX(this.progress)
    const bezierY = calcBezier(t, this.ay, this.by, this.cy)
    this.currentValue = this.interpolateFn(this.startValue, this.targetValue, bezierY)

    this.onUpdateCb?.(this.currentValue)
    this.checkAndTriggerChainedAnimations(now)

    if (this.progress >= 1.0) {
      this.animating = false
      this.onCompleteCb?.()
    }
    return this.currentValue
  }

  private checkAndTriggerChainedAnimations(now: number): void {
    for (const entry of this.chainedAnimations) {
      if (!entry.triggered && this.progress >= entry.triggerProgress) {
        entry.animation.start(now)
        entry.triggered = true
      }
    }
  }

  then(next: BezierAnimation<T>, triggerProgress = 1.0): BezierAnimation<T> {
    const clamped = clamp(triggerProgress, 0, 1)
    this.chainedAnimations.push({
      animation: next,
      triggerProgress: clamped,
      triggered: false
    })
    return next
  }

  isComplete(): boolean {
    return this.progress >= 1.0
  }

  isAnimating(): boolean {
    return this.animating
  }

  isPaused(): boolean {
    return this.paused
  }

  getCurrentValue(): T {
    return this.currentValue
  }

  getTargetValue(): T {
    return this.targetValue
  }

  getProgress(): number {
    return this.progress
  }
}

/**
 * Smooth cosine breathing oscillator matching upstream `BreathingUtil`.
 */
export class BreathingUtil {
  private startTimeMs: number
  private readonly durationMs: number
  private readonly minValue: number
  private readonly maxValue: number

  constructor(durationMs: number, minValue: number, maxValue: number, now: number = defaultNowMs()) {
    if (durationMs <= 0) {
      throw new Error('Duration must be positive.')
    }
    this.durationMs = durationMs
    this.minValue = Math.min(minValue, maxValue)
    this.maxValue = Math.max(minValue, maxValue)
    this.startTimeMs = now
  }

  reset(now: number = defaultNowMs()): void {
    this.startTimeMs = now
  }

  getCurrentValue(now: number = defaultNowMs()): number {
    if (this.minValue === this.maxValue) return this.minValue
    const elapsed = Math.max(0, now - this.startTimeMs)
    const cyclePos = (elapsed % this.durationMs) / this.durationMs
    const angle = cyclePos * 2 * Math.PI
    const normalized = (-Math.cos(angle) + 1) / 2
    return this.minValue + normalized * (this.maxValue - this.minValue)
  }
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

export function lerp(t: number, start: number, end: number): number {
  return start + (end - start) * t
}

export function rgba(hexRgb: number, alpha01: number): string {
  const r = (hexRgb >> 16) & 0xff
  const g = (hexRgb >> 8) & 0xff
  const b = hexRgb & 0xff
  return `rgba(${r}, ${g}, ${b}, ${clamp(alpha01, 0, 1).toFixed(4)})`
}

export function lerpHexColor(hexA: number, hexB: number, t: number, alpha01 = 1): string {
  const k = clamp(t, 0, 1)
  const ar = (hexA >> 16) & 0xff
  const ag = (hexA >> 8) & 0xff
  const ab = hexA & 0xff
  const br = (hexB >> 16) & 0xff
  const bg = (hexB >> 8) & 0xff
  const bb = hexB & 0xff
  const r = Math.round(lerp(k, ar, br))
  const g = Math.round(lerp(k, ag, bg))
  const b = Math.round(lerp(k, ab, bb))
  return `rgba(${r}, ${g}, ${b}, ${clamp(alpha01, 0, 1).toFixed(4)})`
}
