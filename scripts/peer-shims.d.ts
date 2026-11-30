// Build-time minimal peer type declarations so `tsc` can emit `.js` + `.d.ts`
// for optional React and Vue adapters without installing framework bloat.
// `.d.ts` inputs are never emitted into `dist/`.

declare module 'react' {
  export interface RefObject<T> {
    readonly current: T | null
  }
  export function useRef<T>(initialValue: T): { current: T }
  export function useMemo<T>(factory: () => T, deps: readonly unknown[]): T
  export function useEffect(effect: () => void | (() => void), deps?: readonly unknown[]): void
  export function useCallback<T extends (...args: never[]) => unknown>(
    callback: T,
    deps: readonly unknown[]
  ): T
}

declare module 'vue' {
  export interface Ref<T = unknown> {
    value: T
  }
  export type DefineComponent<Props = Record<string, unknown>> = new () => {
    $props: Props
  }
  export function onMounted(hook: () => unknown): void
  export function onUnmounted(hook: () => unknown): void
}

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<Record<string, unknown>>
  export default component
}
