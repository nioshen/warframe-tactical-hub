import type {
  BuildsSubMode,
  GuidesSubTab,
  Language,
  MainTab,
  MyTennoSubTab,
  ToolsSubTab,
} from '../types/warframe'

export const SITE_BASE_URL = 'https://nioshen.github.io/warframe-tactical-hub/'

export interface RouteSeoState {
  lang: Language
  activeTab: MainTab
  guidesSubTab: GuidesSubTab
  buildsMode: BuildsSubMode
  toolsSubTab: ToolsSubTab
  myTennoSubTab: MyTennoSubTab
  focusedId: string | null
}

const VALID_TABS: MainTab[] = ['hub', 'guides', 'builds', 'tools', 'my-tenno']
const VALID_GUIDES: GuidesSubTab[] = ['resources', 'bosses', 'relics']
const VALID_BUILDS: BuildsSubMode[] = ['curated', 'simulator']
const VALID_TOOLS: ToolsSubTab[] = ['elements', 'worldstate', 'weekly']
const VALID_MY_TENNO: MyTennoSubTab[] = ['overview', 'mastery']

export function parseInitialRouteFromSearch(search: string): Partial<RouteSeoState> {
  const params = new URLSearchParams(search)
  const out: Partial<RouteSeoState> = {}

  const langParam = params.get('lang')
  if (langParam === 'zh' || langParam === 'en') {
    out.lang = langParam
  }

  const tabParam = params.get('tab') as MainTab | null
  if (tabParam && VALID_TABS.includes(tabParam)) {
    out.activeTab = tabParam
  }

  const subParam = params.get('sub')
  const modeParam = params.get('mode')

  if (tabParam === 'guides' && subParam && VALID_GUIDES.includes(subParam as GuidesSubTab)) {
    out.guidesSubTab = subParam as GuidesSubTab
  } else if (tabParam === 'builds' && modeParam && VALID_BUILDS.includes(modeParam as BuildsSubMode)) {
    out.buildsMode = modeParam as BuildsSubMode
  } else if (tabParam === 'tools' && subParam && VALID_TOOLS.includes(subParam as ToolsSubTab)) {
    out.toolsSubTab = subParam as ToolsSubTab
  } else if (tabParam === 'my-tenno' && subParam && VALID_MY_TENNO.includes(subParam as MyTennoSubTab)) {
    out.myTennoSubTab = subParam as MyTennoSubTab
  }

  const focusParam = params.get('focus')?.trim()
  if (focusParam && /^[a-zA-Z0-9_-]{1,64}$/.test(focusParam)) {
    out.focusedId = focusParam
  }

  return out
}

export function buildRouteQueryString(state: RouteSeoState): string {
  const params = new URLSearchParams()

  if (state.activeTab !== 'hub') {
    params.set('tab', state.activeTab)
    if (state.activeTab === 'guides') {
      params.set('sub', state.guidesSubTab)
    } else if (state.activeTab === 'builds') {
      params.set('mode', state.buildsMode)
    } else if (state.activeTab === 'tools') {
      params.set('sub', state.toolsSubTab)
    } else if (state.activeTab === 'my-tenno' && state.myTennoSubTab !== 'overview') {
      params.set('sub', state.myTennoSubTab)
    }
  }

  if (state.focusedId && (state.activeTab === 'guides' || state.activeTab === 'builds')) {
    params.set('focus', state.focusedId)
  }

  if (state.lang === 'en') {
    params.set('lang', 'en')
  }

  const qs = params.toString()
  return qs ? `?${qs}` : ''
}

function formatFocusLabel(focusedId: string): string {
  return focusedId
    .replace(/^build-/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase())
}

export function resolvePageSeoMeta(state: RouteSeoState): {
  title: string
  description: string
  canonicalUrl: string
  htmlLang: 'zh-Hant' | 'en'
} {
  const zh = state.lang === 'zh'
  const qs = buildRouteQueryString(state)
  const canonicalUrl = `${SITE_BASE_URL}${qs}`
  const htmlLang = zh ? 'zh-Hant' : 'en'
  const focusSuffix = state.focusedId ? ` · ${formatFocusLabel(state.focusedId)}` : ''

  if (state.activeTab === 'guides') {
    if (state.guidesSubTab === 'resources') {
      return {
        htmlLang,
        canonicalUrl,
        title: zh
          ? `資源收集攻略${focusSuffix} | Tenno Tactical Hub`
          : `Resource Farming Guides${focusSuffix} | Tenno Tactical Hub`,
        description: zh
          ? 'Warframe 奧羅金電池、氬結晶、碲、Endo、鋼韌精華開荒單刷與鋼韌組隊最佳農點攻略。'
          : 'Optimal Warframe solo and Steel Path squad farming nodes for Orokin Cells, Argon, Tellurium, Endo & Steel Essence.',
      }
    }
    if (state.guidesSubTab === 'bosses') {
      return {
        htmlLang,
        canonicalUrl,
        title: zh
          ? `Boss 30 秒戰術卡攻略${focusSuffix} | Tenno Tactical Hub`
          : `Boss Tactical Guides${focusSuffix} | Tenno Tactical Hub`,
        description: zh
          ? '夜靈三傻、利潤收割者、執政官獵殺、虛空天使與 1999 H-09 戰車弱點配裝與戰鬥盯屏速查卡。'
          : '30-second Warframe boss tactical cards for Eidolon Trio, Profit-Taker, Archon Hunts, Void Angels & 1999 H-09 Tank.',
      }
    }
    return {
      htmlLang,
      canonicalUrl,
      title: zh
        ? `遺物農點與 Prime 市場行情${focusSuffix} | Tenno Tactical Hub`
        : `Relic Farming & Prime Market${focusSuffix} | Tenno Tactical Hub`,
      description: zh
        ? '古/前/中/後紀與阿耶最高效遺物農點、光輝車機率試算與 warframe.market 白金杜卡德效率排行。'
        : 'Best Lith/Meso/Neo/Axi & Aya relic farms, Radshare odds calculator, and warframe.market Platinum/Ducat rankings.',
    }
  }

  if (state.activeTab === 'builds') {
    if (state.buildsMode === 'simulator') {
      return {
        htmlLang,
        canonicalUrl,
        title: zh
          ? '全圖鑑自由配卡模擬器 | Tenno Tactical Hub'
          : 'Full-Catalog Build Simulator | Tenno Tactical Hub',
        description: zh
          ? '收錄 121 支戰甲、584 把武器與 1,052 張 Mod，支援靈化進化、紫卡、源力石、Auto-Forma、元素權重條與截圖 OCR 匯入。'
          : 'Interactive Warframe build simulator supporting 121 Warframes, 584 Weapons, 1,052 Mods, Incarnons, Rivens, Archon Shards, Auto-Forma & OCR import.',
      }
    }
    return {
      htmlLang,
      canonicalUrl,
      title: zh
        ? `主流精選配卡庫${focusSuffix} | Tenno Tactical Hub`
        : `Meta Curated Builds${focusSuffix} | Tenno Tactical Hub`,
      description: zh
        ? 'Warframe 開荒與鋼韌雙配置精選配卡庫，含 1999、Coda 與靈化神武一鍵帶入模擬器與市場估價。'
        : 'Starter and Steel Path curated Warframe builds including 1999, Technocyte Coda, and Incarnon setups with market cost estimates.',
    }
  }

  if (state.activeTab === 'tools') {
    if (state.toolsSubTab === 'elements') {
      return {
        htmlLang,
        canonicalUrl,
        title: zh
          ? '元素克制表與效價融合計算機 | Tenno Tactical Hub'
          : 'Elemental Matrix & Valence Fusion | Tenno Tactical Hub',
        description: zh
          ? 'Jade Shadows 與 1999 最新派系弱點、4 格 Mod 元素順序合成模擬與赤毒/信條/Coda 60% 效價融合計算。'
          : 'Post-Jade Shadows & 1999 faction weaknesses, 4-slot elemental order simulator, and Kuva/Tenet/Coda 60% Valence Fusion calculator.',
      }
    }
    if (state.toolsSubTab === 'worldstate') {
      return {
        htmlLang,
        canonicalUrl,
        title: zh
          ? '即時世界狀態與虛空裂縫 | Tenno Tactical Hub'
          : 'Live Worldstate & Void Fissures | Tenno Tactical Hub',
        description: zh
          ? '即時追蹤夜靈平野日夜、奧布山谷冷暖、魔胎之境、雙衍王境情緒、扎日曼、虛空裂縫與虛空商人 Baro 倒數。'
          : 'Live Warframe timers for Cetus, Orb Vallis, Cambion Drift, Duviri Mood, Zariman, Void Fissures, Archon Hunt & Baro.',
      }
    }
    return {
      htmlLang,
      canonicalUrl,
      title: zh
        ? '1999 週常清單與鋼韌迴廊輪替 | Tenno Tactical Hub'
        : '1999 Weekly Checklist & Circuit Rotation | Tenno Tactical Hub',
      description: zh
        ? 'Warframe 1999 六人組、萬能裂縫、UTC 週一自動歸零每週清單與鋼韌無盡迴廊 8 週靈化輪替推算。'
        : 'Warframe 1999 Hex syndicate tips, Omnia Fissures, UTC Monday weekly checklist, and 8-week Steel Path Duviri Incarnon rotation.',
    }
  }

  if (state.activeTab === 'my-tenno') {
    if (state.myTennoSubTab === 'mastery') {
      return {
        htmlLang,
        canonicalUrl,
        title: zh
          ? '精通段位進度追蹤器 (MR / LR) | Tenno Tactical Hub'
          : 'Mastery Rank Tracker (MR / LR) | Tenno Tactical Hub',
        description: zh
          ? '免帳密追蹤全圖鑑已水裝備與入手來源分類，自動估算 MR/LR 段位並支援 QR Code 跨裝置同步。'
          : 'Passwordless Warframe Mastery Rank tracker with acquisition source filters, XP calculation, and QR cross-device sync.',
      }
    }
    return {
      htmlLang,
      canonicalUrl,
      title: zh
        ? '我的指揮台與待農清單 | Tenno Tactical Hub'
        : 'My Tenno Command Center & Farm List | Tenno Tactical Hub',
      description: zh
        ? '管理待農資源進度、氬結晶半衰期倒數、已存配卡、截圖 OCR 盤點與開荒至鋼韌路線圖。'
        : 'Track resource farming goals, Argon decay countdowns, saved builds, OCR inventory scans & Star Chart progression.',
    }
  }

  return {
    htmlLang,
    canonicalUrl,
    title: zh
      ? 'Tenno Tactical Hub | Warframe 中英雙語實戰攻略與配卡模擬器'
      : 'Tenno Tactical Hub | Bilingual Warframe Guide & Build Simulator',
    description: zh
      ? 'Warframe 戰甲神兵中英雙語實戰攻略 PWA：資源收集農點、Boss 30 秒戰術卡、遺物與市場行情、全圖鑑配卡模擬器、元素克制、1999 週常與截圖 OCR 盤點。'
      : 'Bilingual Warframe field guide & full-catalog build simulator PWA with Incarnons, Rivens, Archon Shards, market prices, 1999 weekly tracker & client-side OCR.',
  }
}

function setMetaContent(selector: string, content: string): void {
  const el = document.querySelector(selector)
  if (el) el.setAttribute('content', content)
}

export function syncDocumentSeo(state: RouteSeoState): void {
  if (typeof document === 'undefined') return
  const meta = resolvePageSeoMeta(state)
  document.documentElement.lang = meta.htmlLang
  document.title = meta.title
  setMetaContent('meta[name="description"]', meta.description)
  setMetaContent('meta[property="og:title"]', meta.title)
  setMetaContent('meta[property="og:description"]', meta.description)
  setMetaContent('meta[property="og:url"]', meta.canonicalUrl)
  setMetaContent('meta[property="og:locale"]', state.lang === 'zh' ? 'zh_TW' : 'en_US')
  setMetaContent('meta[property="og:locale:alternate"]', state.lang === 'zh' ? 'en_US' : 'zh_TW')
  setMetaContent('meta[name="twitter:title"]', meta.title)
  setMetaContent('meta[name="twitter:description"]', meta.description)

  const canonical = document.querySelector('link[rel="canonical"]')
  if (canonical) {
    canonical.setAttribute('href', meta.canonicalUrl)
  }
}
