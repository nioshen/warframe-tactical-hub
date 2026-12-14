import type { MarketSnapshot } from '../types/warframe'

export interface PricedBuildItem {
  id: string
  slug: string
  avgPlat: number
  kind: 'mod' | 'arcane' | 'prime'
}

export interface BuildMarketCostEstimate {
  modsPlat: number
  arcanesPlat: number
  primeSetPlat: number
  totalPlat: number
  pricedItems: PricedBuildItem[]
}

export function estimateBuildMarketCost(params: {
  itemId?: string | null
  modIds: (string | null | undefined)[]
  arcaneIds?: (string | null | undefined)[]
  snapshot: MarketSnapshot | null
}): BuildMarketCostEstimate {
  const { itemId, modIds, arcaneIds = [], snapshot } = params
  if (!snapshot) {
    return { modsPlat: 0, arcanesPlat: 0, primeSetPlat: 0, totalPlat: 0, pricedItems: [] }
  }

  let modsPlat = 0
  let arcanesPlat = 0
  let primeSetPlat = 0
  const pricedItems: PricedBuildItem[] = []

  if (itemId) {
    const primeMatch = snapshot.primeSets.find((p) => p.id === itemId)
    if (primeMatch && primeMatch.avgPlat > 0) {
      primeSetPlat = primeMatch.avgPlat
      pricedItems.push({
        id: primeMatch.id,
        slug: primeMatch.slug,
        avgPlat: primeMatch.avgPlat,
        kind: 'prime',
      })
    }
  }

  const seenMods = new Set<string>()
  for (const mId of modIds) {
    if (!mId || seenMods.has(mId)) continue
    seenMods.add(mId)
    const entry = snapshot.items[mId]
    if (entry && entry.avgPlat > 0) {
      modsPlat += entry.avgPlat
      pricedItems.push({
        id: mId,
        slug: entry.slug,
        avgPlat: entry.avgPlat,
        kind: 'mod',
      })
    }
  }

  const seenArcanes = new Set<string>()
  for (const aId of arcaneIds) {
    if (!aId || seenArcanes.has(aId)) continue
    seenArcanes.add(aId)
    const entry = snapshot.items[aId]
    if (entry && entry.avgPlat > 0) {
      arcanesPlat += entry.avgPlat
      pricedItems.push({
        id: aId,
        slug: entry.slug,
        avgPlat: entry.avgPlat,
        kind: 'arcane',
      })
    }
  }

  return {
    modsPlat,
    arcanesPlat,
    primeSetPlat,
    totalPlat: primeSetPlat + modsPlat + arcanesPlat,
    pricedItems,
  }
}
