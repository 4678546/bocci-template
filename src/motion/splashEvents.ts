export const BOCCHI_SPLASH_REPLAY_EVENT = 'bocchi:replay-splash'
export const BOCCHI_SPLASH_FINISHED_EVENT = 'bocchi:splash-finished'

/**
 * Trigger the opening splash curtain replay event on `window`.
 */
export function triggerBocchiSplashReplay(): void {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent(BOCCHI_SPLASH_REPLAY_EVENT))
}

/**
 * Subscribe to splash curtain completion events. Returns an unsubscribe function.
 */
export function onBocchiSplashFinished(handler: () => void): () => void {
  if (typeof window === 'undefined') {
    return () => {}
  }
  const listener = () => handler()
  window.addEventListener(BOCCHI_SPLASH_FINISHED_EVENT, listener)
  return () => {
    window.removeEventListener(BOCCHI_SPLASH_FINISHED_EVENT, listener)
  }
}
