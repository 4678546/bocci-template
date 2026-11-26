export {
  BOCCHI_PALETTE,
  BOCCHI_GRADIENTS,
  KESSOKU_BAND_COLORS,
  BOCCHI_CSS_VARS
} from './tokens/palette'

export {
  applyBocchiTokens,
  getCssVar,
  toCssVarRef,
  type BocchiCssVarName
} from './tokens/cssVars'

export {
  createParallaxController,
  prefersReducedMotion,
  type ParallaxLayerConfig,
  type ParallaxControllerOptions,
  type ParallaxController
} from './motion/parallax'

export {
  BOCCHI_SPLASH_REPLAY_EVENT,
  BOCCHI_SPLASH_FINISHED_EVENT,
  triggerBocchiSplashReplay,
  onBocchiSplashFinished
} from './motion/splashEvents'

export {
  createSplashCurtain,
  type SplashCurtainOptions,
  type SplashCurtainController
} from './motion/splashController'

export {
  createLoginStageController,
  type LoginStageControllerOptions,
  type LoginStageController
} from './motion/loginStageController'

export {
  BOCCHI_I18N_MESSAGES,
  resolveBocchiLocale,
  getBocchiMessages,
  type BocchiLocale,
  type BocchiMessages
} from './i18n/messages'
