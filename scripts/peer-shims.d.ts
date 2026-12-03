// Build-time minimal peer type declarations so `tsc` can emit `.js` + `.d.ts`
// for optional React and Vue adapters without installing framework bloat.
// `.d.ts` inputs are never emitted into `dist/`.

declare module 'react' {
  export type CSSProperties = Record<string, string | number | undefined>

  export interface RefObject<T> {
    readonly current: T | null
  }

  export type ForwardedRef<T> = ((instance: T | null) => void) | { current: T | null } | null

  export interface ReactElement<P = unknown> {
    type: unknown
    props: P
    key: string | null
  }

  export interface RefAttributes<T> {
    ref?: ForwardedRef<T>
  }

  export interface ForwardRefExoticComponent<P> {
    (props: P): ReactElement | null
    displayName?: string
  }

  export function createElement(
    type: string | unknown,
    props?: Record<string, unknown> | null,
    ...children: unknown[]
  ): ReactElement

  export function forwardRef<T, P = Record<string, unknown>>(
    render: (props: P, ref: ForwardedRef<T>) => ReactElement | null
  ): ForwardRefExoticComponent<P & RefAttributes<T>>

  export function useImperativeHandle<T, R extends T>(
    ref: ForwardedRef<T> | undefined,
    init: () => R,
    deps?: readonly unknown[]
  ): void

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

  export type PropType<T> = { new (...args: never[]): unknown } | (() => T)

  export type VNode = unknown

  export interface DefineComponent<Props = Record<string, unknown>> {
    new (): {
      $props: Props
    }
  }

  export interface App {
    component(name: string, component: unknown): this
  }

  export type Plugin = {
    install(app: App, ...options: unknown[]): unknown
  }

  export function defineComponent<Props = Record<string, unknown>>(
    options: Record<string, unknown>
  ): DefineComponent<Props>

  export function h(
    type: string | unknown,
    props?: Record<string, unknown> | null,
    children?: unknown
  ): VNode

  export function ref<T>(value: T): Ref<T>

  export function watch<T>(
    source: (() => T) | Ref<T>,
    cb: (newValue: T, oldValue: T) => void,
    options?: { immediate?: boolean }
  ): () => void

  export function onMounted(hook: () => unknown): void
  export function onUnmounted(hook: () => unknown): void
}
