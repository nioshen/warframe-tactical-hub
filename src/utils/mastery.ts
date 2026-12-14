import type { CatalogWarframe, CatalogWeapon, MasteryMap } from '../types/warframe'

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
