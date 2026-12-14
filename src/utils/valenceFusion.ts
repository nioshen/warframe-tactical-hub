export interface ValenceFusionStep {
  from: number
  sacrifice: number
  result: number
}

export interface ValenceFusionPlan {
  startingHighest: number
  steps: ValenceFusionStep[]
  currentResult: number
  isMaxed: boolean
  extraFodderNeededFor60: number
  oneShotThreshold: number
}

function clampValence(val: number): number {
  if (!Number.isFinite(val)) return 25
  return Math.min(60, Math.max(25, Math.round(val * 10) / 10))
}

/**
 * Warframe Valence Fusion formula (Update 27.3.14+):
 * Fusing two Kuva/Tenet/Coda copies keeps max(a, b) * 1.1; results >= 58.0% round up to 60.0%.
 */
export function fuseOnce(a: number, b: number): number {
  const high = clampValence(Math.max(clampValence(a), clampValence(b)))
  if (high >= 60) return 60
  const raw = Math.round(high * 1.1 * 10) / 10
  return raw >= 58.0 ? 60 : Math.min(60, raw)
}

export function calculateValenceFusionPlan(
  basePercent: number,
  extraCopies: number[] = []
): ValenceFusionPlan {
  const all = [basePercent, ...extraCopies].map(clampValence).sort((a, b) => b - a)
  const startingHighest = all[0]
  let current = startingHighest
  const steps: ValenceFusionStep[] = []

  for (let i = 1; i < all.length; i++) {
    if (current >= 60) break
    const sacrifice = all[i]
    const next = fuseOnce(current, sacrifice)
    steps.push({ from: current, sacrifice, result: next })
    current = next
  }

  let sim = current
  let extraFodderNeededFor60 = 0
  while (sim < 60 && extraFodderNeededFor60 < 15) {
    sim = fuseOnce(sim, 25)
    extraFodderNeededFor60 += 1
  }

  return {
    startingHighest,
    steps,
    currentResult: current,
    isMaxed: current >= 60,
    extraFodderNeededFor60,
    oneShotThreshold: 52.8,
  }
}
