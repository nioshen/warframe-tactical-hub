import type { BilingualText, Language } from '../types/warframe'

export function pickText(text: BilingualText, lang: Language): string {
  return lang === 'zh' ? text.zh : text.en
}

export function pickSubText(text: BilingualText, lang: Language): string {
  return lang === 'zh' ? text.en : text.zh
}

export const UI_STRINGS = {
  appName: { zh: 'Tenno 戰術中樞', en: 'Tenno Tactical Hub' },
  appSubtitle: { zh: 'Warframe 中英雙語實戰攻略庫', en: 'Warframe Bilingual Field Guide' },
  searchPlaceholder: { zh: '跨語系秒搜：電池 / Cell / 三傻 / Torid / 貓甲...', en: 'Search EN/ZH: Cell / 電池 / Eidolon / Torid / Khora...' },
  nav: {
    hub: { zh: '總覽', en: 'Hub' },
    guides: { zh: '攻略', en: 'Guides' },
    builds: { zh: '配卡', en: 'Builds' },
    tools: { zh: '工具', en: 'Tools' },
    myTenno: { zh: '我的', en: 'My Tenno' },
  },
  guidesSub: {
    resources: { zh: '資源收集', en: 'Resources' },
    bosses: { zh: 'Boss 攻略', en: 'Bosses' },
    relics: { zh: '遺物農點', en: 'Relics' },
  },
  buildsSub: {
    curated: { zh: '精選攻略配卡', en: 'Curated Guides' },
    simulator: { zh: '自由配卡模擬器', en: 'Build Simulator' },
  },
  toolsSub: {
    elements: { zh: '元素克制速查', en: 'Elements & Damage' },
    worldstate: { zh: '即時世界狀態', en: 'Live Worldstate' },
    weekly: { zh: '1999 & 週常速查', en: '1999 & Weekly' },
  },
  playerFilter: {
    title: { zh: '我的實戰進度篩選', en: 'My Tenno Context Filter' },
    early: { zh: '星圖開荒', en: 'Early / Star Chart' },
    mid: { zh: '中期仲裁', en: 'Mid / Arbitrations' },
    steelPath: { zh: '鋼韌之道', en: 'Steel Path' },
    solo: { zh: '單人單刷', en: 'Solo' },
    squad: { zh: '組隊速刷', en: 'Squad' },
    lootFrameOn: { zh: '我有打寶甲 (貓甲/摸屍)', en: 'Has Loot Frame' },
    lootFrameOff: { zh: '無打寶甲', en: 'No Loot Frame' },
  },
  actions: {
    addTodo: { zh: '加入待農清單', en: 'Add to Farm List' },
    inTodo: { zh: '已在待農清單', en: 'In Farm List' },
    copyRecruit: { zh: '複製招募頻喊話', en: 'Copy Recruit Chat' },
    copied: { zh: '已複製！', en: 'Copied!' },
    openSimulator: { zh: '載入模擬器微調', en: 'Load in Simulator' },
    saveBuild: { zh: '儲存配卡', en: 'Save Build' },
    shareLink: { zh: '複製分享網址', en: 'Copy Share URL' },
    bookmark: { zh: '收藏', en: 'Bookmark' },
    bookmarked: { zh: '已收藏', en: 'Saved' },
    close: { zh: '關閉', en: 'Close' },
  },
} as const
