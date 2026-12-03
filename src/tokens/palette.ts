/**
 * Gotoh Hitori (Bocchi Misayos) & Kessoku Band signature color palette.
 */
export const BOCCHI_PALETTE = {
  primary: '#fc67a7',
  primaryHover: '#ff85b3',
  primaryLight: '#fba0be',
  primarySoft: 'rgba(252, 103, 167, 0.16)',
  primaryText: '#ffd0e4',
  accentViolet: '#a855f7',
  cubeYellow: '#facc15',
  cubeBlue: '#38bdf8',
  bgApp: '#0c081a',
  bgRail: 'rgba(12, 8, 26, 0.88)',
  bgSurface: 'rgba(22, 14, 44, 0.82)',
  bgSubtle: 'rgba(33, 22, 62, 0.76)',
  bgMuted: 'rgba(50, 34, 82, 0.72)',
  bgOverlay: 'rgba(24, 15, 50, 0.96)',
  border: 'rgba(252, 103, 167, 0.24)',
  borderStrong: 'rgba(252, 103, 167, 0.48)',
  borderSubtle: 'rgba(255, 255, 255, 0.09)',
  textPrimary: '#f8fafc',
  textRegular: '#e2e8f0',
  textSecondary: '#cbd5e1',
  textMuted: '#94a3b8'
} as const

export const BOCCHI_GRADIENTS = {
  stageBg: 'linear-gradient(155deg, #0c081a 0%, #1c1232 46%, #3a1d40 82%, #522d4c 100%)',
  primary: 'linear-gradient(135deg, #fc67a7 0%, #ff85b3 100%)',
  pinkBackdrop: 'linear-gradient(155deg, #f69db2 0%, #ff78bb 100%)',
  specularCard: 'linear-gradient(155deg, rgba(28, 16, 56, 0.94) 0%, rgba(18, 10, 38, 0.96) 100%)'
} as const

export const KESSOKU_BAND_COLORS = {
  bocchiPink: '#fc67a7',
  nijikaYellow: '#facc15',
  ryoBlue: '#38bdf8',
  kitaRose: '#fb7185',
  healthyEmerald: '#34d399'
} as const

/**
 * Exact upstream hex palette for SplashUI, MainMenuMisayosScreen, and MainMenuScreen (Poulsen).
 */
export const BOCCHI_UPSTREAM_PALETTE = {
  splashBg: '#1F1F1F',
  misayosBgTop: '#07021C',
  misayosBgBottom: '#492F49',
  misayosBlock1Lower: '#FC67A7',
  misayosBlock1Upper: '#FB85AE',
  misayosBlock3Start: '#F69DB2',
  misayosBlock3End: '#FF78BB',
  misayosDrawerBorder: '#FFFFFF',
  misayosDrawerBody: '#F5F5F5',
  misayosDrawerInk: '#353535',
  misayosButtonHover: '#FBA0BE',
  poulsenBgWhite: '#FFFFFF',
  poulsenBandPink: '#F567B4',
  poulsenBandLilac: '#F198D3',
  poulsenInkPink: '#E95A9F',
  poulsenInkLightPink: '#FF86C0',
  poulsenCircleRed: '#F24949',
  poulsenCircleMagenta: '#E5439B',
  poulsenCircleSoft: '#FF90C5'
} as const

export const BOCCHI_CSS_VARS = {
  '--bocchi-bg-app': BOCCHI_PALETTE.bgApp,
  '--bocchi-bg-gradient': BOCCHI_GRADIENTS.stageBg,
  '--bocchi-bg-rail': BOCCHI_PALETTE.bgRail,
  '--bocchi-bg-surface': BOCCHI_PALETTE.bgSurface,
  '--bocchi-bg-subtle': BOCCHI_PALETTE.bgSubtle,
  '--bocchi-bg-muted': BOCCHI_PALETTE.bgMuted,
  '--bocchi-bg-overlay': BOCCHI_PALETTE.bgOverlay,
  '--bocchi-border': BOCCHI_PALETTE.border,
  '--bocchi-border-strong': BOCCHI_PALETTE.borderStrong,
  '--bocchi-border-subtle': BOCCHI_PALETTE.borderSubtle,
  '--bocchi-text-primary': BOCCHI_PALETTE.textPrimary,
  '--bocchi-text-regular': BOCCHI_PALETTE.textRegular,
  '--bocchi-text-secondary': BOCCHI_PALETTE.textSecondary,
  '--bocchi-text-muted': BOCCHI_PALETTE.textMuted,
  '--bocchi-primary': BOCCHI_PALETTE.primary,
  '--bocchi-primary-hover': BOCCHI_PALETTE.primaryHover,
  '--bocchi-primary-light': BOCCHI_PALETTE.primaryLight,
  '--bocchi-primary-soft': BOCCHI_PALETTE.primarySoft,
  '--bocchi-primary-text': BOCCHI_PALETTE.primaryText,
  '--bocchi-primary-gradient': BOCCHI_GRADIENTS.primary,
  '--bocchi-accent-violet': BOCCHI_PALETTE.accentViolet,
  '--bocchi-cube-yellow': BOCCHI_PALETTE.cubeYellow,
  '--bocchi-cube-blue': BOCCHI_PALETTE.cubeBlue,
  '--bocchi-success-soft': 'rgba(16, 185, 129, 0.16)',
  '--bocchi-success-border': 'rgba(52, 211, 153, 0.35)',
  '--bocchi-success-text': '#6ee7b7',
  '--bocchi-warning-soft': 'rgba(250, 204, 21, 0.15)',
  '--bocchi-warning-border': 'rgba(250, 204, 21, 0.36)',
  '--bocchi-warning-text': '#fde047',
  '--bocchi-danger-soft': 'rgba(251, 113, 133, 0.18)',
  '--bocchi-danger-border': 'rgba(251, 113, 133, 0.38)',
  '--bocchi-danger-text': '#fda4af',
  '--bocchi-info-soft': 'rgba(56, 189, 248, 0.16)',
  '--bocchi-info-border': 'rgba(56, 189, 248, 0.36)',
  '--bocchi-info-text': '#7dd3fc',
  '--bocchi-status-healthy': KESSOKU_BAND_COLORS.healthyEmerald,
  '--bocchi-status-warning': KESSOKU_BAND_COLORS.nijikaYellow,
  '--bocchi-status-danger': KESSOKU_BAND_COLORS.kitaRose,
  '--bocchi-radius-bento': '20px',
  '--bocchi-radius-card': '14px',
  '--bocchi-radius-pill': '999px',
  '--bocchi-shadow-bento': '0 12px 32px rgba(5, 2, 18, 0.45), 0 0 0 1px rgba(252, 103, 167, 0.08)',
  '--bocchi-shadow-glow': '0 8px 26px rgba(252, 103, 167, 0.24)',
  '--bocchi-bg-art': 'none',
  '--bocchi-font-sans':
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Hiragino Sans GB", "Hiragino Kaku Gothic ProN", sans-serif',
  '--bocchi-font-mono': 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'
} as const
