export {
  BOCCHI_PALETTE,
  BOCCHI_GRADIENTS,
  KESSOKU_BAND_COLORS,
  BOCCHI_UPSTREAM_PALETTE,
  BOCCHI_CSS_VARS
} from './tokens/palette'

export {
  applyBocchiTokens,
  getCssVar,
  toCssVarRef,
  type BocchiCssVarName
} from './tokens/cssVars'

export {
  BezierControlPoints,
  BezierAnimation,
  BreathingUtil,
  clamp,
  lerp,
  rgba,
  lerpHexColor,
  type Interpolator
} from './animation/bezier'

export {
  calculateCenterPosition,
  calculateStartPosition,
  drawRoundedRectPath,
  drawDashLine,
  drawBlindsRect,
  drawShapeAlongCurve,
  measureTrackedText,
  drawTrackedText,
  drawTextBox,
  drawTextStrokeBox,
  type Point2D,
  type Rect2D,
  type TextBoxOptions
} from './animation/geometry'

export {
  BOCCHI_ICON_PATHS,
  drawBocchiIcon,
  type BocchiIconName
} from './assets/icons'

export {
  loadBocchiImage,
  getCachedBocchiImage,
  preloadBocchiAssets,
  createTintedImageCanvas,
  createDilatedTintCanvas,
  createVinylCanvas,
  type BocchiPreloadProgress,
  type PreloadBocchiAssetsOptions,
  type PreloadedBocchiAssets
} from './assets/loader'

export {
  BOCCHI_FONT_DISPLAY,
  BOCCHI_FONT_SANS,
  BOCCHI_FONT_JP,
  resolveBocchiAssets,
  readSafeAreaInsets,
  computeFrameMetrics,
  computeStageViewport,
  computeMainMenuLogoRect,
  type BocchiSceneMode,
  type BocchiAssetPaths,
  type ResolvedBocchiAssets,
  type MisayosMenuItem,
  type MisayosIconItem,
  type PoulsenMenuItem,
  type BocchiFrameMetrics,
  type BocchiSafeAreaInsets,
  type BocchiStageViewport,
  type LogoRect,
  type BocchiStageController
} from './scenes/types'

export {
  createBocchiSplash,
  type BocchiSplashOptions,
  type BocchiSplashController
} from './scenes/splash'

export {
  createMisayosStage,
  type MisayosStageOptions,
  type MisayosDrawerTrigger
} from './scenes/misayos'

export {
  createPoulsenStage,
  type PoulsenStageOptions
} from './scenes/poulsen'

export {
  createBocchiShowcase,
  type BocchiShowcaseOptions,
  type BocchiShowcaseController
} from './scenes/app'

export {
  BOCCHI_I18N_MESSAGES,
  BOCCHI_LOCALE_LABELS,
  resolveBocchiLocale,
  getBocchiMessages,
  getNextBocchiLocale,
  type BocchiLocale,
  type BocchiMessages,
  type BocchiMisayosMessages,
  type BocchiPoulsenMessages,
  type BocchiPreviewMessages
} from './i18n/messages'
