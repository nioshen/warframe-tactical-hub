export type RelicRarityTier = 'Rare' | 'Uncommon' | 'Common'
export type RelicRefinement = 'Intact' | 'Exceptional' | 'Flawless' | 'Radiant'

// Official Warframe Relic per-drop probability tables (3 common slots, 2 uncommon slots, 1 rare slot)
export const RELIC_DROP_PROBS: Record<RelicRarityTier, Record<RelicRefinement, number>> = {
  Rare: {
    Intact: 0.02,
    Exceptional: 0.04,
    Flawless: 0.06,
    Radiant: 0.10,
  },
  Uncommon: {
    Intact: 0.11,
    Exceptional: 0.13,
    Flawless: 0.17,
    Radiant: 0.20,
  },
  Common: {
    Intact: 0.2533,
    Exceptional: 0.2333,
    Flawless: 0.20,
    Radiant: 0.1667,
  },
}

export const REFINEMENT_TRACE_COST: Record<RelicRefinement, number> = {
  Intact: 0,
  Exceptional: 25,
  Flawless: 50,
  Radiant: 100,
}

export interface RelicOddsResult {
  singleRelicChance: number
  perRunChance: number
  cumulativeChance: number
  expectedRuns: number
  runsFor90Percent: number
  totalTraces: number
}

export function calcRelicRunOdds(params: {
  rarity: RelicRarityTier
  refinement: RelicRefinement
  squadSize: 1 | 2 | 3 | 4
  runs: number
}): RelicOddsResult {
  const single = RELIC_DROP_PROBS[params.rarity][params.refinement]
  const squad = Math.min(4, Math.max(1, params.squadSize))
  const runs = Math.max(1, Math.round(params.runs))

  const perRun = 1 - Math.pow(1 - single, squad)
  const cumulative = 1 - Math.pow(1 - perRun, runs)
  const expectedRuns = perRun > 0 ? Math.round((1 / perRun) * 10) / 10 : 999
  const runsFor90Percent = perRun >= 1 ? 1 : Math.ceil(Math.log(0.1) / Math.log(1 - perRun))
  const totalTraces = REFINEMENT_TRACE_COST[params.refinement] * runs

  return {
    singleRelicChance: single,
    perRunChance: perRun,
    cumulativeChance: cumulative,
    expectedRuns,
    runsFor90Percent,
    totalTraces,
  }
}
