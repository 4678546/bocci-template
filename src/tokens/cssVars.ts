import { BOCCHI_CSS_VARS } from './palette'

export type BocchiCssVarName = keyof typeof BOCCHI_CSS_VARS

/**
 * Apply `--bocchi-*` custom properties onto `target` (defaults to `document.documentElement`).
 * Safe no-op during SSR when `document` is undefined.
 */
export function applyBocchiTokens(
  overrides?: Partial<Record<BocchiCssVarName | `--${string}`, string>>,
  target?: HTMLElement
): void {
  if (typeof document === 'undefined') return
  const el = target ?? document.documentElement
  const merged = overrides ? { ...BOCCHI_CSS_VARS, ...overrides } : BOCCHI_CSS_VARS
  for (const [key, value] of Object.entries(merged)) {
    if (typeof value === 'string') {
      el.style.setProperty(key, value)
    }
  }
}

/**
 * Read a resolved CSS custom property value from `el` (defaults to `document.documentElement`).
 */
export function getCssVar(name: BocchiCssVarName | `--${string}`, el?: HTMLElement): string {
  if (typeof document === 'undefined' || typeof getComputedStyle === 'undefined') {
    return (BOCCHI_CSS_VARS as Record<string, string>)[name] ?? ''
  }
  const target = el ?? document.documentElement
  return getComputedStyle(target).getPropertyValue(name).trim()
}

/**
 * Format a CSS variable name into a `var(--...)` reference string.
 */
export function toCssVarRef(name: BocchiCssVarName | `--${string}`): string {
  return `var(${name})`
}
