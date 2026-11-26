export type BocchiLocale = 'en' | 'zh-CN' | 'ja-JP'

export interface BocchiMessages {
  pageTitle: string
  brandSub: string
  stageTitle: string
  stageSubtitle: string
  usernamePlaceholder: string
  toggleShowcase: string
  replayIntro: string
  showCard: string
  hideCard: string
  splashBrandTag: string
  splashTapToStart: string
  splashSkipHint: string
  members: {
    bocchi: string
    nijika: string
    ryo: string
    kita: string
  }
}

export const BOCCHI_I18N_MESSAGES: Record<BocchiLocale, BocchiMessages> = {
  en: {
    pageTitle: 'Bocchi Misayos UI — Framework-Agnostic Theme & Motion Preview',
    brandSub: 'Framework-Agnostic TS & CSS',
    stageTitle: 'Kessoku Band Theme',
    stageSubtitle:
      'Pure CSS primitives + zero-dep TypeScript GPU parallax & stage controllers.',
    usernamePlaceholder: 'Username (e.g. gotoh_hitori)',
    toggleShowcase: 'Toggle Showcase Mode',
    replayIntro: 'Replay Intro',
    showCard: 'Show Card',
    hideCard: 'Hide Card',
    splashBrandTag: 'BOCCHI THE ROCK! · STARRY',
    splashTapToStart: 'TAP TO START',
    splashSkipHint: 'Click anywhere or press Enter / Space to enter',
    members: {
      bocchi: 'Bocchi',
      nijika: 'Nijika',
      ryo: 'Ryo',
      kita: 'Kita'
    }
  },
  'zh-CN': {
    pageTitle: 'Bocchi Misayos UI — 框架无关主题与高帧率动效预览',
    brandSub: '框架无关 TS & CSS',
    stageTitle: '结束乐队主题',
    stageSubtitle: '纯 CSS 视觉原语 + 零依赖 TypeScript GPU 视差与舞台控制器。',
    usernamePlaceholder: '用户名（如 gotoh_hitori）',
    toggleShowcase: '切换壁纸欣赏模式',
    replayIntro: '重放开场',
    showCard: '显示卡片',
    hideCard: '隐藏卡片',
    splashBrandTag: '孤独摇滚！· STARRY',
    splashTapToStart: '点击任意处进入',
    splashSkipHint: '点击屏幕或按 Enter / Space 跳过开场',
    members: {
      bocchi: '波奇',
      nijika: '虹夏',
      ryo: '凉',
      kita: '喜多'
    }
  },
  'ja-JP': {
    pageTitle: 'Bocchi Misayos UI — フレームワーク非依存テーマ＆モーションプレビュー',
    brandSub: 'フレームワーク非依存 TS & CSS',
    stageTitle: '結束バンド テーマ',
    stageSubtitle:
      '純粋 CSS プリミティブ + ゼロ依存 TypeScript GPU パララックス＆ステージ制御。',
    usernamePlaceholder: 'ユーザー名（例: gotoh_hitori）',
    toggleShowcase: 'ショーケース切替',
    replayIntro: 'イントロ再生',
    showCard: 'カード表示',
    hideCard: 'カード非表示',
    splashBrandTag: 'ぼっち・ざ・ろっく！ · STARRY',
    splashTapToStart: 'TAP TO START',
    splashSkipHint: '画面をクリックまたは Enter / Space でスキップ',
    members: {
      bocchi: 'ぼっち',
      nijika: '虹夏',
      ryo: 'リョウ',
      kita: '喜多'
    }
  }
}

/**
 * Normalize a locale string (e.g. "zh", "zh-Hans", "ja", "en-US") to a supported `BocchiLocale`.
 */
export function resolveBocchiLocale(input?: string | null): BocchiLocale {
  const normalized = (input ?? '').trim().toLowerCase()
  if (normalized.startsWith('zh')) return 'zh-CN'
  if (normalized.startsWith('ja') || normalized.startsWith('jp')) return 'ja-JP'
  return 'en'
}

/**
 * Get localized UI strings for a given locale (defaults to English).
 */
export function getBocchiMessages(locale?: BocchiLocale | string | null): BocchiMessages {
  return BOCCHI_I18N_MESSAGES[resolveBocchiLocale(locale)]
}
