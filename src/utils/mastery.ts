import type { CatalogWarframe, CatalogWeapon, MasteryMap } from '../types/warframe'

export type AcquisitionSource =
  | 'market'
  | 'clan'
  | 'prime'
  | 'adversary'
  | 'syndicate'
  | 'boss_quest'

export const ACQUISITION_META: Record<
  AcquisitionSource,
  { zh: string; en: string; badgeClass: string }
> = {
  market: {
    zh: '商城藍圖',
    en: 'Market BP',
    badgeClass: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  },
  clan: {
    zh: '氏族道場',
    en: 'Clan Dojo',
    badgeClass: 'border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300',
  },
  prime: {
    zh: 'Prime 遺物',
    en: 'Prime Relic',
    badgeClass: 'border-orokin/50 bg-orokin/15 text-orokin-bright',
  },
  adversary: {
    zh: '赤毒/信條/Coda',
    en: 'Kuva/Tenet/Coda',
    badgeClass: 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300',
  },
  syndicate: {
    zh: '集團/開放世界',
    en: 'Syndicate/Hub',
    badgeClass: 'border-violet-500/40 bg-violet-500/10 text-violet-700 dark:text-violet-300',
  },
  boss_quest: {
    zh: 'Boss/主線',
    en: 'Boss/Quest',
    badgeClass: 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300',
  },
}

const CLAN_DOJO_IDS = new Set([
  'volt',
  'zephyr',
  'banshee',
  'nezha',
  'wukong',
  'dagath',
  'yareli',
  'torid',
  'ignis',
  'ignis-wraith',
  'bubonico',
  'dual-toxocyst',
  'dual-ichor',
  'ocucor',
  'nikana',
  'guandao',
  'lanka',
  'opticor',
  'arca-plasmor',
  'cerata',
  'amphis',
  'jat-kittag',
  'synapse',
  'phage',
  'hema',
  'pox',
  'caustacyst',
  'acrid',
  'ferrox',
  'lenz',
  'staticor',
  'sonicor',
  'quanta',
  'supra',
  'dera',
  'glaxion',
  'flux-rifle',
  'spectra',
  'embolist',
  'scoliac',
  'venka',
  'battacor',
  'komorex',
  'cyanex',
  'mios',
  'falcor',
  'plinx',
  'ocucor',
])

const SYNDICATE_HUB_IDS = new Set([
  'phenmor',
  'laetum',
  'felarx',
  'innodem',
  'praedos',
  'cyte-09',
  'ax-52',
  'vesper-77',
  'reconifex',
  'dante',
  'baruuk',
  'hildryn',
  'garuda',
  'lavos',
  'xaku',
  'voruna',
  'citrine',
  'kullervo',
  'qorvex',
  'jade',
  'koumei',
  'temple',
  'styanax',
  'gyre',
  'caliban',
  'oraxia',
  'vauban',
  'protea',
  'sevagoth',
  'gauss',
  'grendel',
  'wisp',
  'khora',
  'revenant',
  'nidus',
  'octavia',
  'harrow',
  'gara',
  'titania',
  'inaros',
  'ivara',
])

const BOSS_QUEST_IDS = new Set([
  'excalibur',
  'excalibur-umbra',
  'mag',
  'rhino',
  'ember',
  'frost',
  'loki',
  'nyx',
  'nova',
  'trinity',
  'valkyr',
  'saryn',
  'hydroid',
  'nekros',
  'mesa',
  'atlas',
  'equinox',
  'chroma',
  'limbo',
  'mirage',
  'oberon',
  'ash',
  'nataruk',
  'xoris',
  'broken-war',
  'skiajati',
  'paracesis',
  'grimoire',
  'hate',
  'dread',
  'despair',
  'war',
  'miter',
  'twin-gremlins',
  'seer',
  'cronus',
])

export function classifyAcquisitionSource(item: {
  id: string
  nameEn: string
  kind: 'warframe' | 'weapon'
  isPrime?: boolean
  maxRank?: 30 | 40
}): AcquisitionSource {
  const lower = item.nameEn.toLowerCase()
  if (item.isPrime || /\bprime\b/i.test(item.nameEn)) return 'prime'
  if (
    (item.maxRank === 40 && item.id !== 'paracesis') ||
    lower.startsWith('kuva ') ||
    lower.startsWith('tenet ') ||
    lower.startsWith('coda ') ||
    lower.startsWith('dual coda ')
  ) {
    return 'adversary'
  }
  if (CLAN_DOJO_IDS.has(item.id)) return 'clan'
  if (
    SYNDICATE_HUB_IDS.has(item.id) ||
    /\b(?:vaykor|telos|synoid|secura|rakta|sancti|prisma|wraith|vandal)\b/i.test(item.nameEn)
  ) {
    return 'syndicate'
  }
  if (BOSS_QUEST_IDS.has(item.id)) return 'boss_quest'
  return 'market'
}

export function getMasteryKey(kind: 'warframe' | 'weapon', id: string): string {
  return `${kind}:${id}`
}

export function getItemMasteryXp(kind: 'warframe' | 'weapon', maxRank: 30 | 40 = 30): number {
  if (kind === 'warframe') return 6000
  return maxRank === 40 ? 4000 : 3000
}

export function xpForMasteryRank(rank: number): number {
  if (rank <= 0) return 0
  if (rank <= 30) return 2500 * rank * rank
  return 2_250_000 + (rank - 30) * 147_500
}

export interface MasterySummary {
  totalXp: number
  maxCatalogXp: number
  masteredCount: number
  ownedCount: number
  wishCount: number
  warframeMastered: number
  warframeTotal: number
  weaponMastered: number
  weaponTotal: number
  estimatedRank: number
  rankLabelZh: string
  rankLabelEn: string
  xpIntoCurrentRank: number
  xpForNextRank: number
  xpRemainingToNext: number
  nextRankProgressPct: number
  weaponsNeededForNext: number
}

export function calculateMasterySummary(
  warframes: CatalogWarframe[],
  weapons: CatalogWeapon[],
  masteryMap: MasteryMap
): MasterySummary {
  let totalXp = 0
  let maxCatalogXp = 0
  let masteredCount = 0
  let ownedCount = 0
  let wishCount = 0
  let warframeMastered = 0
  let weaponMastered = 0

  for (const wf of warframes) {
    const xp = getItemMasteryXp('warframe')
    maxCatalogXp += xp
    const status = masteryMap[getMasteryKey('warframe', wf.id)] ?? masteryMap[wf.id]
    if (status === 'mastered') {
      totalXp += xp
      masteredCount += 1
      warframeMastered += 1
    } else if (status === 'owned') {
      ownedCount += 1
    } else if (status === 'wish') {
      wishCount += 1
    }
  }

  for (const wp of weapons) {
    const xp = getItemMasteryXp('weapon', wp.maxRank)
    maxCatalogXp += xp
    const status = masteryMap[getMasteryKey('weapon', wp.id)] ?? masteryMap[wp.id]
    if (status === 'mastered') {
      totalXp += xp
      masteredCount += 1
      weaponMastered += 1
    } else if (status === 'owned') {
      ownedCount += 1
    } else if (status === 'wish') {
      wishCount += 1
    }
  }

  let estimatedRank = 0
  for (let r = 1; r <= 60; r++) {
    if (xpForMasteryRank(r) <= totalXp) estimatedRank = r
    else break
  }

  const currentRankFloor = xpForMasteryRank(estimatedRank)
  const nextRankFloor = xpForMasteryRank(estimatedRank + 1)
  const xpIntoCurrentRank = totalXp - currentRankFloor
  const xpForNextRank = nextRankFloor - currentRankFloor
  const xpRemainingToNext = Math.max(0, nextRankFloor - totalXp)
  const nextRankProgressPct =
    xpForNextRank > 0 ? Math.min(100, Math.round((xpIntoCurrentRank / xpForNextRank) * 100)) : 100
  const weaponsNeededForNext = Math.ceil(xpRemainingToNext / 3000)

  const rankLabelZh =
    estimatedRank > 30 ? `傳奇段位 LR ${estimatedRank - 30}` : `段位 MR ${estimatedRank}`
  const rankLabelEn = estimatedRank > 30 ? `LR ${estimatedRank - 30}` : `MR ${estimatedRank}`

  return {
    totalXp,
    maxCatalogXp,
    masteredCount,
    ownedCount,
    wishCount,
    warframeMastered,
    warframeTotal: warframes.length,
    weaponMastered,
    weaponTotal: weapons.length,
    estimatedRank,
    rankLabelZh,
    rankLabelEn,
    xpIntoCurrentRank,
    xpForNextRank,
    xpRemainingToNext,
    nextRankProgressPct,
    weaponsNeededForNext,
  }
}
