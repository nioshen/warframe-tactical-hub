import type { BilingualText } from '../../types/warframe'

/**
 * Returns the Monday 00:00 UTC date string (`YYYY-MM-DD`) representing Warframe's active weekly cycle.
 */
export function getCurrentWeeklyCycleKey(date: Date = new Date()): string {
  const diffToMonday = (date.getUTCDay() + 6) % 7
  const mondayUtc = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() - diffToMonday)
  )
  return mondayUtc.toISOString().slice(0, 10)
}

export interface WeeklyResetTask {
  id: string
  title: BilingualText
  reward: BilingualText
  resetNote: BilingualText
  priority: 'high' | 'medium'
}

export const WEEKLY_RESET_TASKS: WeeklyResetTask[] = [
  {
    id: 'wk-archon-hunt',
    title: { zh: '執政官獵殺 Archon Hunt', en: 'Weekly Archon Hunt' },
    reward: { zh: '1 顆執政官源力石（20% Tau 機率保底遞增）', en: '1 Guaranteed Archon Shard (+Tauforged pity)' },
    resetNote: { zh: 'UTC 週一 00:00（台灣時間週一 08:00）重置', en: 'Resets Monday 00:00 UTC' },
    priority: 'high',
  },
  {
    id: 'wk-circuit-sp',
    title: { zh: '鋼韌雙衍王境無盡迴廊 (SP Circuit)', en: 'Steel Path Duviri Circuit' },
    reward: { zh: '每週 2 個頂級「靈化轉接器 Incarnon Adapter」＋賦能', en: '2 Incarnon Genesis Adapters + Arcanes' },
    resetNote: { zh: '至少打完 Tier 5（第 1 把靈化）；有空衝到 Tier 10', en: 'Tier 5 for 1st Adapter; Tier 10 for 2nd' },
    priority: 'high',
  },
  {
    id: 'wk-netracells-eda',
    title: { zh: '衰退室 & 深層科研 (Netracells / EDA)', en: 'Netracells & Deep Archimedea (EDA)' },
    reward: { zh: '每週 5 次搜尋脈衝 → 紅/藍/黃/紫/綠源力石 + 近戰神賦能', en: '5 Search Pulses -> Tau Shards + Melee Influence' },
    resetNote: { zh: '2 脈衝可開啟 1 場深層科研（EDA）拿最高 5 格獎勵', en: 'EDA costs 2 pulses for maximum shard/arcane drops' },
    priority: 'high',
  },
  {
    id: 'wk-1999-calendar',
    title: { zh: '《1999》霍瓦尼亞日曆 ＆ 時空科研 (ETA)', en: '1999 Höllvania Calendar & Temporal Archimedea' },
    reward: { zh: '日曆白給源力石 / 催化劑 / 紫卡 / Coda 心脈', en: 'Calendar Shards / Potatoes / Omni Forma / ETA loot' },
    resetNote: { zh: '每季固定給被動 Buff（覆寫）與週常清單任務，必清！', en: 'Seasonal hex overrides + weekly prize track' },
    priority: 'high',
  },
  {
    id: 'wk-teshin-sp',
    title: { zh: 'Teshin 鋼韌榮譽每週商店輪替', en: 'Teshin Steel Path Honors Weekly' },
    reward: { zh: 'Umbra Forma 藍圖 (150精華) / 30,000 赤毒 / 散彈紫卡 / 50k Endo', en: 'Umbra Forma BP / 30k Kuva / Kitgun & Shotgun Rivens' },
    resetNote: { zh: 'Umbra Forma 與武器/戰甲槽位轉接器出現必換', en: '8-week rotation; never miss Umbra Forma week' },
    priority: 'high',
  },
  {
    id: 'wk-bird3-shard',
    title: { zh: '解剖聖堂「三號鳥 Bird 3」兌換源力石', en: 'Bird 3 Archon Shard (Sanctum Anatomica)' },
    reward: { zh: '30,000 卡維亞聲望換 1 顆隨機顏色源力石', en: '30,000 Cavia Standing -> 1 Archon Shard' },
    resetNote: { zh: '卡維亞聲望滿 5 級後每週固定多拿 1 顆石頭', en: 'Requires Rank 5 Cavia Syndicate' },
    priority: 'medium',
  },
  {
    id: 'wk-iron-wake',
    title: { zh: '地球鋼鐵守望者據點 (Iron Wake) 換紫卡', en: 'Palladino at Iron Wake (Earth)' },
    reward: { zh: '10 裂罅碎銀 → 最多 2 張裂罅 Mod ＋ 35,000 赤毒 + 15萬現金', en: 'Riven Slivers -> 2x Riven Mods + 35,000 Kuva' },
    resetNote: { zh: '鋼韌日常自然溢出裂罅碎銀，每週記得去換免費紫卡', en: 'Weekly sink for spare Riven Slivers' },
    priority: 'medium',
  },
  {
    id: 'wk-hex-bounties',
    title: { zh: '六人組日常賞金 ＆ KIM 電腦對話好感', en: 'The Hex Bounties & KIM Chats' },
    reward: { zh: '1999 新賦能、Cyte-09、Reconifex、AX-52 與聲望', en: '1999 Arcanes, Cyte-09, Reconifex, AX-52' },
    resetNote: { zh: '每日花 2 分鐘在 POM-2 聊 KIM 提升好感免卡 4→5 級階級條件', en: 'Daily KIM chats unlock Hex Rank 4-5 progression' },
    priority: 'medium',
  },
]

export interface HexVendorInfo {
  member: BilingualText
  role: BilingualText
  keyRewards: BilingualText
}

export const HEX_MEMBERS: HexVendorInfo[] = [
  {
    member: { zh: '亞瑟 Arthur（指揮官）', en: 'Arthur' },
    role: { zh: '集團階級晉升 ＆ 聲望總管', en: 'Syndicate Rank-Up' },
    keyRewards: { zh: '解鎖 1999 商場後院、階級晉升與鋼韌賞金', en: 'Main Hex Syndicate progression & standing caps' },
  },
  {
    member: { zh: '埃莉諾 Eleanor', en: 'Eleanor' },
    role: { zh: '1999 賦能 ＆ 終戰武器 (Coda)', en: '1999 Arcanes & Coda Weapons' },
    keyRewards: { zh: '近戰銳鋒、奧術偽裝 (Camisado)、主/副手暴擊賦能與高數值 Coda 武器兌換', en: 'Arcane Camisado, Melee Doughty, Crepuscular & Technocyte Coda weapons' },
  },
  {
    member: { zh: '阿米爾 Amir', en: 'Amir' },
    role: { zh: '戰甲 Cyte-09 ＆ 1999 武器藍圖', en: 'Cyte-09 & Blueprints' },
    keyRewards: { zh: '新戰甲 Cyte-09（牆穿狙擊手）、AX-52、Vesper 77、Reconifex 藍圖', en: 'Cyte-09, AX-52, Vesper 77, Reconifex blueprints' },
  },
  {
    member: { zh: '碧 / 萊蒂 / 昆西 (Quincy / Lettie / Aoi)', en: 'Quincy / Lettie / Aoi' },
    role: { zh: '賞金委託 ＆ 戰利品轉換 ＆ 裝飾', en: 'Treasures, Captura & Atomicycle' },
    keyRewards: { zh: '1999 拾取寶物轉換聲望（Lettie）、Atomicycle 雙輪機車改裝與皮膚', en: 'Convert Höllvania Treasures to Standing & Atomicycle Mods' },
  },
]

export const HEX_1999_FACTIONS = [
  {
    name: { zh: '熾蛇軍 Scaldra', en: 'Scaldra' },
    weakness: { zh: '弱：腐蝕 Corrosive ＋ 衝擊 Impact', en: 'Weak: Corrosive + Impact' },
    tip: { zh: '重甲軍事單位與坦克 Boss；帶剝甲或高腐蝕配卡可迅速擊破綠色裝甲條', en: 'Armored militia & tank units; Corrosive or armor strip melts them fast' },
  },
  {
    name: { zh: '科腐 Techrot', en: 'Techrot' },
    weakness: { zh: '弱：毒氣 Gas ＋ 磁力 Magnetic', en: 'Weak: Gas + Magnetic' },
    tip: { zh: '1999 地下感染科技體；磁力對抗「Techrot Babau 護盾」與氣體 AoE 清群表現極佳', en: 'Infested cybernetics; Magnetic destroys overguard/shields and Gas clears dense tunnels' },
  },
]

export const CALENDAR_TIPS: BilingualText[] = [
  {
    zh: 'POM-2 日曆每 3 個月（遊戲內季節）會輪替「日曆任務＋六人組被動覆寫（Hex Overrides）」與豐厚週常禮物，記得打開 POM-2 切換至 Calendar 頁領取。',
    en: 'Check the POM-2 Calendar tab weekly for Hex passive Overrides and free Archon Shards / Catalysts / Omni Forma.',
  },
  {
    zh: '終戰技藝 Coda 武器（類似赤毒/信條）：擊敗任務中出現的 Technocyte Coda 病毒偶像拿「Live Heartcells」心脈，等埃莉諾商店輪替出現高 %（≥52%）屬性時直接買！',
    en: 'Technocyte Coda weapons rotate in Eleanor’s shop for Live Heartcells — wait for 52%+ elemental valence rolls.',
  },
]

export interface OmniaNodeGuide {
  id: string
  node: BilingualText
  planet: BilingualText
  whyRun: BilingualText
  lootCombo: BilingualText
}

export const OMNIA_FISSURE_NODES: OmniaNodeGuide[] = [
  {
    id: 'omnia-cascade',
    node: { zh: '虛空連湧 Void Cascade（Tuvul Commons）', en: 'Void Cascade (Tuvul Commons)' },
    planet: { zh: '扎日曼 Zariman', en: 'Zariman Ten Zero' },
    whyRun: { zh: '全遊戲最快轉化輪次！熟練小隊每 60-90 秒開 1 顆遺物＋同時刷掉虛空羽翎', en: 'Fastest relic cracking speed in Warframe + endless Thrax Arcanes' },
    lootCombo: { zh: '開任何紀元遺物（古/前/中/後）＋ 蛻化/絕靈賦能 ＋ 鋼韌精華', en: 'All relic eras + Molt/Cascadia Arcanes + Steel Essence' },
  },
  {
    id: 'omnia-lua',
    node: { zh: '合流生存 Conjunction Survival（Yuvarium / Circulus）', en: 'Conjunction Survival (Circulus)' },
    planet: { zh: '月球 Lua', en: 'Lua' },
    whyRun: { zh: '懶人掛機／組隊最穩：每 5 分鐘同時結算「月球 Thrax 漿質 ＋ Voruna 部件 ＋ 隨機紀元遺物」', en: 'Relaxed 5-min survival stacking Thrax Plasm, Voruna parts, and relics' },
    lootCombo: { zh: '古~後紀萬能開箱 ＋ 月球賦能 ＋ Voruna/Sarofang 藍圖換杜卡德/現金', en: 'Omni relic crack + Lua Arcanes + Thrax Plasm' },
  },
  {
    id: 'omnia-sanctum',
    node: { zh: '煉金 Alchemy（Cambire）', en: 'Alchemy (Cambire)' },
    planet: { zh: '火衛二・解剖聖堂', en: 'Deimos (Sanctum Anatomica)' },
    whyRun: { zh: '單刷比生存更快！丟元素瓶節奏自己掌握，順便刷全遊戲稀有「元素轉換戰書 Mod」', en: 'Solo-paced fast rounds + rare Tome Mods / Tennokai drops' },
    lootCombo: { zh: '萬能遺物 ＋ 天樞書 Mod ＋ 聖堂元素轉換卡 ＋ 卡維亞戰利品', en: 'Omni relics + Tome/Tennokai Mods + Entrati Lanthorns/Voca' },
  },
  {
    id: 'omnia-1999',
    node: { zh: '地獄清道夫 Hell-Scrub / 遺產收割（1999 霍瓦尼亞）', en: 'Hell-Scrub / Legacyte Harvest (Höllvania)' },
    planet: { zh: '《1999》霍瓦尼亞 POM-2', en: '1999 Höllvania' },
    whyRun: { zh: '開核同時農「POM-2 日曆殺敵進度、1999 賦能、Coda 進度與六人組戰利品」一舉四得！', en: 'Crack relics while clearing 1999 Calendar tasks, 1999 Arcanes & Coda progress' },
    lootCombo: { zh: '全紀元遺物 ＋ 1999 日曆獎勵 ＋ Höllvania 寶物聲望', en: 'Omni relics + 1999 Arcanes + Hex standing treasures' },
  },
]
