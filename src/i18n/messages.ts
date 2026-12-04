export type BocchiLocale = 'en' | 'zh-CN' | 'ja-JP'

export const BOCCHI_LOCALE_LABELS: Record<BocchiLocale, string> = {
  en: 'EN',
  'zh-CN': '中文',
  'ja-JP': '日本語'
}

export interface BocchiMisayosMessages {
  brandTitle: string
  branchLabel: string
  footerLines: [string, string]
  heroLines: [string, string]
  decorateText: string
  subtitlePill: string
  taglineBox: string
  bioLines: [string, string, string]
  menu: {
    single: string
    multi: string
    alt: string
    option: string
    lang: string
    quit: string
  }
}

export interface BocchiPoulsenMessages {
  firstName: string
  lastName: string
  japaneseName: string
  japaneseKana: string
  aliasText: string
  infoTitle: string
  infoLine1: string
  infoLine2: string
  menu: {
    single: string
  }
}

export interface BocchiPreviewMessages {
  sceneMisayos: string
  scenePoulsen: string
  replaySplash: string
  replayIntro: string
  clickedLabel: string
  localeSwitched: string
  fileBannerTitle: string
  fileBannerBody: string
}

export interface BocchiMessages {
  pageTitle: string
  splashTapToStart: string
  members: {
    bocchi: string
    nijika: string
    ryo: string
    kita: string
  }
  misayos: BocchiMisayosMessages
  poulsen: BocchiPoulsenMessages
  preview: BocchiPreviewMessages
}

export const BOCCHI_I18N_MESSAGES: Record<BocchiLocale, BocchiMessages> = {
  en: {
    pageTitle: 'Bocchi Misayos UI — 1:1 Upstream Stage Preview',
    splashTapToStart: 'TAP TO START',
    members: {
      bocchi: 'Bocchi',
      nijika: 'Nijika',
      ryo: 'Ryo',
      kita: 'Kita'
    },
    misayos: {
      brandTitle: 'BOCCHI',
      branchLabel: '"ALPHA"',
      footerLines: ['Bocchi Client    Version - 1.0', '@COPYRIGHT MISAYO'],
      heroLines: ['BOCCHI', 'THE ROCK!'],
      decorateText: 'SOCIAL  PHOBIA',
      subtitlePill: 'Gotoh Hitori',
      taglineBox: 'A reclusive girl',
      bioLines: [
        'Goto, nicknamed "Little Solitude", ',
        'is a girl who always starts her speech with "Ah..." ',
        'and is extremely accepting and introverted'
      ],
      menu: {
        single: 'SinglePlayer',
        multi: 'MultiPlayer',
        alt: 'Alt Manager',
        option: 'Options',
        lang: 'Language',
        quit: 'Quit'
      }
    },
    poulsen: {
      firstName: 'HITORI',
      lastName: 'GOTO',
      japaneseName: '後藤 ひとり',
      japaneseKana: 'ご   とう',
      aliasText: 'ギターヒーロー',
      infoTitle: 'FEBRUARY 21',
      infoLine1: '50 kg & 156 cm',
      infoLine2: 'Aqua eye',
      menu: {
        single: 'SinglePlayer'
      }
    },
    preview: {
      sceneMisayos: 'Misayos',
      scenePoulsen: 'Poulsen',
      replaySplash: 'Replay Splash',
      replayIntro: 'Replay Intro',
      clickedLabel: 'Clicked',
      localeSwitched: 'Language switched to',
      fileBannerTitle: 'Serve via HTTP to Load ESM Modules',
      fileBannerBody:
        'Browsers block ES module imports (../dist/index.js) over file://. Start the local preview server from the repository root:'
    }
  },
  'zh-CN': {
    pageTitle: 'Bocchi Misayos UI — 1:1 上游动效舞台预览',
    splashTapToStart: '点击任意处开始',
    members: {
      bocchi: '波奇',
      nijika: '虹夏',
      ryo: '凉',
      kita: '喜多'
    },
    misayos: {
      brandTitle: 'BOCCHI',
      branchLabel: '"测试版"',
      footerLines: ['波奇客户端    版本 - 1.0', '@COPYRIGHT MISAYO'],
      heroLines: ['BOCCHI', 'THE ROCK!'],
      decorateText: 'SOCIAL  PHOBIA',
      subtitlePill: 'Gotoh Hitori',
      taglineBox: 'A reclusive girl',
      bioLines: [
        'Goto, nicknamed "Little Solitude", ',
        'is a girl who always starts her speech with "Ah..." ',
        'and is extremely accepting and introverted'
      ],
      menu: {
        single: '单人模式',
        multi: '多人联机',
        alt: '账号管理',
        option: '系统设置',
        lang: '切换语言',
        quit: '退出'
      }
    },
    poulsen: {
      firstName: 'HITORI',
      lastName: 'GOTO',
      japaneseName: '後藤 ひとり',
      japaneseKana: 'ご   とう',
      aliasText: 'ギターヒーロー',
      infoTitle: 'FEBRUARY 21',
      infoLine1: '50 kg & 156 cm',
      infoLine2: 'Aqua eye',
      menu: {
        single: '单人模式'
      }
    },
    preview: {
      sceneMisayos: 'Misayos 暗紫',
      scenePoulsen: 'Poulsen 白粉',
      replaySplash: '重放开屏',
      replayIntro: '重放入场',
      clickedLabel: '点击了',
      localeSwitched: '已切换语言为',
      fileBannerTitle: '请通过 HTTP 服务打开以加载 ESM 模块',
      fileBannerBody:
        '浏览器在 file:// 协议下会拦截 ES 模块导入（../dist/index.js）。请在仓库根目录启动本地预览服务器：'
    }
  },
  'ja-JP': {
    pageTitle: 'Bocchi Misayos UI — 上流 1:1 ステージプレビュー',
    splashTapToStart: 'タップして開始',
    members: {
      bocchi: 'ぼっち',
      nijika: '虹夏',
      ryo: 'リョウ',
      kita: '喜多'
    },
    misayos: {
      brandTitle: 'BOCCHI',
      branchLabel: '"アルファ"',
      footerLines: ['Bocchi Client    Ver. 1.0', '@COPYRIGHT MISAYO'],
      heroLines: ['BOCCHI', 'THE ROCK!'],
      decorateText: 'SOCIAL  PHOBIA',
      subtitlePill: 'Gotoh Hitori',
      taglineBox: 'A reclusive girl',
      bioLines: [
        'Goto, nicknamed "Little Solitude", ',
        'is a girl who always starts her speech with "Ah..." ',
        'and is extremely accepting and introverted'
      ],
      menu: {
        single: 'シングルプレイ',
        multi: 'マルチプレイ',
        alt: 'アカウント管理',
        option: '設定',
        lang: '言語切替',
        quit: '終了'
      }
    },
    poulsen: {
      firstName: 'HITORI',
      lastName: 'GOTO',
      japaneseName: '後藤 ひとり',
      japaneseKana: 'ご   とう',
      aliasText: 'ギターヒーロー',
      infoTitle: 'FEBRUARY 21',
      infoLine1: '50 kg & 156 cm',
      infoLine2: 'Aqua eye',
      menu: {
        single: 'シングルプレイ'
      }
    },
    preview: {
      sceneMisayos: 'Misayos',
      scenePoulsen: 'Poulsen',
      replaySplash: 'スプラッシュ再生',
      replayIntro: 'イントロ再生',
      clickedLabel: 'クリック',
      localeSwitched: '言語を切り替えました:',
      fileBannerTitle: 'ESM モジュール読込には HTTP サーバーが必要です',
      fileBannerBody:
        'file:// プロトコルでは ES モジュール（../dist/index.js）の読み込みがブロックされます。リポジトリルートで以下を実行してください：'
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

/**
 * Cycle through supported locales in order: `en -> zh-CN -> ja-JP -> en`.
 */
export function getNextBocchiLocale(locale: BocchiLocale): BocchiLocale {
  if (locale === 'en') return 'zh-CN'
  if (locale === 'zh-CN') return 'ja-JP'
  return 'en'
}
