import {
  defineComponent,
  h,
  onMounted,
  onUnmounted,
  ref,
  watch,
  type DefineComponent,
  type PropType
} from 'vue'
import { resolveBocchiLocale, type BocchiLocale } from '../../src/i18n/messages'
import { createBocchiShowcase, type BocchiShowcaseController } from '../../src/scenes/app'
import {
  createMisayosStage,
  type MisayosDrawerTrigger,
  type MisayosStageOptions
} from '../../src/scenes/misayos'
import { createPoulsenStage, type PoulsenStageOptions } from '../../src/scenes/poulsen'
import { createBocchiSplash, type BocchiSplashController } from '../../src/scenes/splash'
import type {
  BocchiAssetPaths,
  BocchiSceneMode,
  BocchiStageController,
  MisayosIconItem,
  MisayosMenuItem,
  PoulsenMenuItem
} from '../../src/scenes/types'

export interface BocchiShowcaseProps {
  scene?: BocchiSceneMode
  locale?: BocchiLocale
  showSplash?: boolean
  splashDurationMs?: number
  tapToStartText?: string
  assets?: BocchiAssetPaths
  autoCycleLocaleOnLangAction?: boolean
  misayosOptions?: Omit<MisayosStageOptions, 'container' | 'assets' | 'locale' | 'logoDelayMs' | 'onAction'>
  poulsenOptions?: Omit<PoulsenStageOptions, 'container' | 'assets' | 'locale' | 'logoDelayMs' | 'onAction'>
}

export interface BocchiMisayosStageProps {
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
}

export interface BocchiPoulsenStageProps {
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
}

export interface BocchiSplashProps {
  assets?: BocchiAssetPaths
  locale?: BocchiLocale
  tapToStartText?: string
  durationMs?: number
  autoStart?: boolean
}

export interface BocchiHairCubesProps {
  size?: number
}

const CONTAINER_STYLE = {
  position: 'relative',
  width: '100%',
  height: '100%',
  overflow: 'hidden'
}

export const BocchiShowcase: DefineComponent<BocchiShowcaseProps> = defineComponent<BocchiShowcaseProps>({
  name: 'BocchiShowcase',
  props: {
    scene: { type: String as PropType<BocchiSceneMode>, default: 'misayos' },
    locale: { type: String as PropType<BocchiLocale>, default: 'en' },
    showSplash: { type: Boolean, default: true },
    splashDurationMs: { type: Number, default: undefined },
    tapToStartText: { type: String, default: undefined },
    assets: { type: Object as PropType<BocchiAssetPaths>, default: undefined },
    autoCycleLocaleOnLangAction: { type: Boolean, default: true },
    misayosOptions: { type: Object, default: undefined },
    poulsenOptions: { type: Object, default: undefined }
  },
  emits: ['sceneChange', 'localeChange', 'action'],
  setup(
    props: BocchiShowcaseProps,
    ctx: {
      emit: (event: string, ...args: unknown[]) => void
      expose: (exposed: Record<string, unknown>) => void
    }
  ) {
    const containerRef = ref<HTMLElement | null>(null)
    let controller: BocchiShowcaseController | null = null

    onMounted(() => {
      if (!containerRef.value) return
      controller = createBocchiShowcase({
        container: containerRef.value,
        initialScene: props.scene ?? 'misayos',
        locale: props.locale,
        showSplash: props.showSplash ?? true,
        splashDurationMs: props.splashDurationMs,
        tapToStartText: props.tapToStartText,
        assets: props.assets,
        autoCycleLocaleOnLangAction: props.autoCycleLocaleOnLangAction,
        misayosOptions: props.misayosOptions,
        poulsenOptions: props.poulsenOptions,
        onSceneChange: (next) => ctx.emit('sceneChange', next),
        onLocaleChange: (next) => ctx.emit('localeChange', next),
        onAction: (id, item, scene) => ctx.emit('action', id, item, scene)
      })
      controller.mount()
    })

    watch(
      () => props.scene,
      (next) => {
        if (next && controller) {
          controller.setScene(next)
        }
      }
    )

    watch(
      () => props.locale,
      (next) => {
        if (next && controller) {
          controller.setLocale(next)
        }
      }
    )

    onUnmounted(() => {
      controller?.unmount()
      controller = null
    })

    ctx.expose({
      setScene: (scene: BocchiSceneMode) => controller?.setScene(scene),
      getScene: () => controller?.getScene() ?? props.scene ?? 'misayos',
      setLocale: (locale: BocchiLocale) => controller?.setLocale(locale),
      getLocale: () => controller?.getLocale() ?? resolveBocchiLocale(props.locale),
      replaySplash: () => controller?.replaySplash(),
      replayEntrance: () => controller?.replayEntrance()
    })

    return () => h('div', { ref: containerRef, style: CONTAINER_STYLE })
  }
})

export const BocchiStageCanvas: DefineComponent<BocchiShowcaseProps> = BocchiShowcase

export const BocchiMisayosStage: DefineComponent<BocchiMisayosStageProps> =
  defineComponent<BocchiMisayosStageProps>({
    name: 'BocchiMisayosStage',
    props: {
      assets: { type: Object as PropType<BocchiAssetPaths>, default: undefined },
      locale: { type: String as PropType<BocchiLocale>, default: 'en' },
      drawerTrigger: { type: String as PropType<MisayosDrawerTrigger>, default: undefined },
      pinOnHover: { type: Boolean, default: undefined },
      brandTitle: { type: String, default: undefined },
      version: { type: String, default: undefined },
      branchLabel: { type: String, default: undefined },
      footerLines: { type: Array as PropType<[string, string]>, default: undefined },
      heroLines: { type: Array as PropType<[string, string]>, default: undefined },
      subtitlePill: { type: String, default: undefined },
      taglineBox: { type: String, default: undefined },
      decorateText: { type: String, default: undefined },
      bioLines: { type: Array as PropType<[string, string, string]>, default: undefined },
      menuItems: { type: Array as PropType<MisayosMenuItem[]>, default: undefined },
      iconItems: { type: Array as PropType<MisayosIconItem[]>, default: undefined },
      logoDelayMs: { type: Number, default: undefined }
    },
    emits: ['action'],
    setup(
      props: BocchiMisayosStageProps,
      ctx: {
        emit: (event: string, ...args: unknown[]) => void
        expose: (exposed: Record<string, unknown>) => void
      }
    ) {
      const containerRef = ref<HTMLElement | null>(null)
      let stage: BocchiStageController | null = null

      onMounted(() => {
        if (!containerRef.value) return
        stage = createMisayosStage({
          container: containerRef.value,
          assets: props.assets,
          locale: props.locale,
          drawerTrigger: props.drawerTrigger,
          pinOnHover: props.pinOnHover,
          brandTitle: props.brandTitle,
          version: props.version,
          branchLabel: props.branchLabel,
          footerLines: props.footerLines,
          heroLines: props.heroLines,
          subtitlePill: props.subtitlePill,
          taglineBox: props.taglineBox,
          decorateText: props.decorateText,
          bioLines: props.bioLines,
          menuItems: props.menuItems,
          iconItems: props.iconItems,
          logoDelayMs: props.logoDelayMs,
          onAction: (id, item) => ctx.emit('action', id, item)
        })
        stage.mount()
      })

      watch(
        () => props.locale,
        (next) => {
          if (next && stage) {
            stage.setLocale(next)
          }
        }
      )

      onUnmounted(() => {
        stage?.unmount()
        stage = null
      })

      ctx.expose({
        replayEntrance: () => stage?.replayEntrance(),
        resize: () => stage?.resize(),
        setLocale: (locale: BocchiLocale) => stage?.setLocale(locale)
      })

      return () => h('div', { ref: containerRef, style: CONTAINER_STYLE })
    }
  })

export const BocchiPoulsenStage: DefineComponent<BocchiPoulsenStageProps> =
  defineComponent<BocchiPoulsenStageProps>({
    name: 'BocchiPoulsenStage',
    props: {
      assets: { type: Object as PropType<BocchiAssetPaths>, default: undefined },
      locale: { type: String as PropType<BocchiLocale>, default: 'en' },
      firstName: { type: String, default: undefined },
      lastName: { type: String, default: undefined },
      japaneseName: { type: String, default: undefined },
      japaneseKana: { type: String, default: undefined },
      aliasText: { type: String, default: undefined },
      infoTitle: { type: String, default: undefined },
      infoLine1: { type: String, default: undefined },
      infoLine2: { type: String, default: undefined },
      menuItems: { type: Array as PropType<PoulsenMenuItem[]>, default: undefined },
      logoDelayMs: { type: Number, default: undefined }
    },
    emits: ['action'],
    setup(
      props: BocchiPoulsenStageProps,
      ctx: {
        emit: (event: string, ...args: unknown[]) => void
        expose: (exposed: Record<string, unknown>) => void
      }
    ) {
      const containerRef = ref<HTMLElement | null>(null)
      let stage: BocchiStageController | null = null

      onMounted(() => {
        if (!containerRef.value) return
        stage = createPoulsenStage({
          container: containerRef.value,
          assets: props.assets,
          locale: props.locale,
          firstName: props.firstName,
          lastName: props.lastName,
          japaneseName: props.japaneseName,
          japaneseKana: props.japaneseKana,
          aliasText: props.aliasText,
          infoTitle: props.infoTitle,
          infoLine1: props.infoLine1,
          infoLine2: props.infoLine2,
          menuItems: props.menuItems,
          logoDelayMs: props.logoDelayMs,
          onAction: (id, item) => ctx.emit('action', id, item)
        })
        stage.mount()
      })

      watch(
        () => props.locale,
        (next) => {
          if (next && stage) {
            stage.setLocale(next)
          }
        }
      )

      onUnmounted(() => {
        stage?.unmount()
        stage = null
      })

      ctx.expose({
        replayEntrance: () => stage?.replayEntrance(),
        resize: () => stage?.resize(),
        setLocale: (locale: BocchiLocale) => stage?.setLocale(locale)
      })

      return () => h('div', { ref: containerRef, style: CONTAINER_STYLE })
    }
  })

export const BocchiSplash: DefineComponent<BocchiSplashProps> = defineComponent<BocchiSplashProps>({
  name: 'BocchiSplash',
  props: {
    assets: { type: Object as PropType<BocchiAssetPaths>, default: undefined },
    locale: { type: String as PropType<BocchiLocale>, default: 'en' },
    tapToStartText: { type: String, default: undefined },
    durationMs: { type: Number, default: undefined },
    autoStart: { type: Boolean, default: true }
  },
  emits: ['beginFadeOut', 'finish'],
  setup(
    props: BocchiSplashProps,
    ctx: {
      emit: (event: string, ...args: unknown[]) => void
      expose: (exposed: Record<string, unknown>) => void
    }
  ) {
    const containerRef = ref<HTMLElement | null>(null)
    let splash: BocchiSplashController | null = null

    onMounted(() => {
      if (!containerRef.value) return
      splash = createBocchiSplash({
        container: containerRef.value,
        assets: props.assets,
        locale: props.locale,
        tapToStartText: props.tapToStartText,
        durationMs: props.durationMs,
        autoStart: props.autoStart ?? true,
        onBeginFadeOut: () => ctx.emit('beginFadeOut'),
        onFinish: () => ctx.emit('finish')
      })
      splash.mount()
    })

    watch(
      () => props.locale,
      (next) => {
        if (next && splash) {
          splash.setLocale(next)
        }
      }
    )

    onUnmounted(() => {
      splash?.unmount()
      splash = null
    })

    ctx.expose({
      replay: () => splash?.replay(),
      setProgress: (p: number) => splash?.setProgress(p),
      triggerFadeOut: () => splash?.triggerFadeOut(),
      setLocale: (locale: BocchiLocale) => splash?.setLocale(locale)
    })

    return () => h('div', { ref: containerRef, style: CONTAINER_STYLE })
  }
})

export const BocchiHairCubes: DefineComponent<BocchiHairCubesProps> =
  defineComponent<BocchiHairCubesProps>({
    name: 'BocchiHairCubes',
    props: {
      size: { type: Number, default: 7 }
    },
    setup(props: BocchiHairCubesProps) {
      return () => {
        const px = `${props.size ?? 7}px`
        return h('span', { class: 'bocchi-hair-cubes', 'aria-hidden': 'true' }, [
          h('span', { class: 'cube-yellow', style: { width: px, height: px } }),
          h('span', { class: 'cube-blue', style: { width: px, height: px } })
        ])
      }
    }
  })
