import { resolveIncarnonEffects } from '../data/curated/incarnons'
import { resolveShardEffects } from '../data/curated/shards'
import type {
  BilingualText,
  CatalogArcane,
  CatalogMod,
  CatalogWarframe,
  CatalogWeapon,
  CustomRivenConfig,
  EquippedArchonShard,
  Polarity,
} from '../types/warframe'

export const POLARITY_LABELS: Record<Polarity, { symbol: string; zh: string; en: string }> = {
  madurai: { symbol: 'V', zh: 'Madurai (V)', en: 'Madurai (V)' },
  vazarin: { symbol: 'D', zh: 'Vazarin (D)', en: 'Vazarin (D)' },
  naramon: { symbol: '—', zh: 'Naramon (-)', en: 'Naramon (-)' },
  zenurik: { symbol: '=', zh: 'Zenurik (=)', en: 'Zenurik (=)' },
  unairu: { symbol: 'R', zh: 'Unairu', en: 'Unairu' },
  penjaga: { symbol: 'Y', zh: 'Penjaga', en: 'Penjaga' },
  umbra: { symbol: 'U', zh: 'Umbra', en: 'Umbra' },
  aura: { symbol: '★', zh: '萬用光環', en: 'Universal Aura' },
  universal: { symbol: '✦', zh: '萬用極性', en: 'Universal' },
}

export const CYCLABLE_POLARITIES: (Polarity | null)[] = [
  null,
  'madurai',
  'vazarin',
  'naramon',
  'zenurik',
  'umbra',
]

// Mutually exclusive mod families that cannot be equipped together in Warframe
const EXCLUSIVE_GROUPS: string[][] = [
  ['serration', 'amalgam-serration'],
  ['split-chamber', 'galvanized-chamber'],
  ['point-strike', 'critical-delay'],
  ['argon-scope', 'galvanized-scope'],
  ['hell-s-chamber', 'galvanized-hell'],
  ['blunderbuss', 'critical-deceleration'],
  ['point-blank', 'primed-point-blank'],
  ['ravage', 'primed-ravage'],
  ['chilling-grasp', 'primed-chilling-grasp'],
  ['cryo-rounds', 'primed-cryo-rounds'],
  ['shred', 'primed-shred'],
  ['barrel-diffusion', 'galvanized-diffusion'],
  ['pistol-gambit', 'primed-pistol-gambit', 'creeping-bullseye'],
  ['target-cracker', 'primed-target-cracker'],
  ['heated-charge', 'primed-heated-charge'],
  ['convulsion', 'primed-convulsion'],
  ['pressure-point', 'primed-pressure-point', 'sacrificial-pressure'],
  ['true-steel', 'sacrificial-steel', 'galvanized-steel'],
  ['organ-shatter', 'amalgam-organ-shatter'],
  ['fury', 'primed-fury', 'berserker-fury'],
  ['reach', 'primed-reach'],
  ['fever-strike', 'primed-fever-strike'],
  ['heavy-trauma', 'primed-heavy-trauma'],
  ['vitality', 'umbral-vitality', 'archon-vitality'],
  ['redirection', 'primed-redirection'],
  ['steel-fiber', 'umbral-fiber'],
  ['intensify', 'umbral-intensify', 'precision-intensify', 'archon-intensify'],
  ['continuity', 'primed-continuity', 'archon-continuity'],
  ['stretch', 'archon-stretch'],
  ['flow', 'primed-flow', 'archon-flow'],
  ['sure-footed', 'primed-sure-footed'],
]

export function getModConflict(modId: string, equippedModIds: (string | null)[]): string | null {
  for (const existing of equippedModIds) {
    if (!existing) continue
    if (existing === modId) return existing
    const group = EXCLUSIVE_GROUPS.find((g) => g.includes(modId) && g.includes(existing))
    if (group) return existing
  }
  return null
}

export function isModCompatibleWithItem(
  mod: CatalogMod,
  itemKind: 'warframe' | 'weapon',
  weaponCategory?: 'Primary' | 'Secondary' | 'Melee',
  weaponClass?: string
): boolean {
  if (itemKind === 'warframe') {
    return mod.compat === 'Warframe' || mod.compat === 'Aura'
  }
  if (weaponCategory === 'Primary') {
    if (weaponClass === 'Shotgun') {
      return mod.compat === 'Shotgun' || mod.compat === 'Primary'
    }
    return mod.compat === 'Rifle' || mod.compat === 'Primary'
  }
  if (weaponCategory === 'Secondary') {
    return mod.compat === 'Secondary'
  }
  if (weaponCategory === 'Melee') {
    return mod.compat === 'Melee' || mod.compat === 'Stance'
  }
  return false
}

export function calculateAuraOrStanceBonus(
  mod: CatalogMod | null,
  slotPolarity: Polarity | null
): number {
  if (!mod) return 0
  if (!slotPolarity) return mod.maxDrain
  if (
    slotPolarity === 'aura' ||
    slotPolarity === 'universal' ||
    mod.polarity === 'aura' ||
    mod.polarity === slotPolarity
  ) {
    return mod.maxDrain * 2
  }
  return Math.round(mod.maxDrain * 0.8)
}

export function calculateNormalSlotDrain(
  mod: CatalogMod | null,
  slotPolarity: Polarity | null
): number {
  if (!mod) return 0
  if (!slotPolarity) return mod.maxDrain
  if (slotPolarity === 'universal' || mod.polarity === slotPolarity) {
    return Math.ceil(mod.maxDrain / 2)
  }
  return Math.round(mod.maxDrain * 1.25)
}

export interface CapacitySummary {
  baseCapacity: number
  auraBonus: number
  maxCapacity: number
  usedCapacity: number
  remainingCapacity: number
  isOverCapacity: boolean
  formaUsed: number
  slotDrains: number[]
  exilusDrain: number
}

export function calculateCapacity(params: {
  maxRank: 30 | 40
  hasPotato: boolean
  innatePolarities: Polarity[]
  innateAuraPolarity: Polarity | null
  auraPolarity: Polarity | null
  auraMod: CatalogMod | null
  exilusPolarity?: Polarity | null
  exilusMod: CatalogMod | null
  slotPolarities: (Polarity | null)[]
  slotMods: (CatalogMod | null)[]
}): CapacitySummary {
  const baseCapacity = params.maxRank * (params.hasPotato ? 2 : 1)
  const auraBonus = calculateAuraOrStanceBonus(params.auraMod, params.auraPolarity)
  const maxCapacity = baseCapacity + auraBonus
  const slotDrains = params.slotMods.map((mod, idx) =>
    calculateNormalSlotDrain(mod, params.slotPolarities[idx] ?? null)
  )
  const exilusDrain = calculateNormalSlotDrain(params.exilusMod, params.exilusPolarity ?? null)
  const usedCapacity = slotDrains.reduce((sum, d) => sum + d, 0) + exilusDrain

  // Estimate minimum Forma count based on polarity mismatches vs innate polarities
  const innateCounts: Record<string, number> = {}
  for (const p of params.innatePolarities) {
    innateCounts[p] = (innateCounts[p] ?? 0) + 1
  }
  const currentCounts: Record<string, number> = {}
  for (const p of params.slotPolarities) {
    if (p) currentCounts[p] = (currentCounts[p] ?? 0) + 1
  }
  let formaUsed = 0
  for (const [pol, count] of Object.entries(currentCounts)) {
    const innate = innateCounts[pol] ?? 0
    if (count > innate) formaUsed += count - innate
  }
  if (
    params.auraPolarity !== params.innateAuraPolarity &&
    params.auraPolarity !== null
  ) {
    formaUsed += 1
  }

  return {
    baseCapacity,
    auraBonus,
    maxCapacity,
    usedCapacity,
    remainingCapacity: maxCapacity - usedCapacity,
    isOverCapacity: usedCapacity > maxCapacity,
    formaUsed,
    slotDrains,
    exilusDrain,
  }
}

export interface ModdedWarframeStats {
  health: number
  shield: number
  armor: number
  armorDrPercent: number
  effectiveHp: number
  energy: number
  sprint: number
  abilityStrength: number
  abilityDuration: number
  abilityEfficiency: number
  abilityRange: number
  utilityNotes: BilingualText[]
}

export interface SimulatorOptions {
  arcanes?: (CatalogArcane | null)[]
  maxStacks?: boolean
  riven?: CustomRivenConfig | null
  archonShards?: (EquippedArchonShard | null)[]
  incarnonChoices?: Record<string, string>
}

export const GALVANIZED_STACK_BONUSES: Record<string, Record<string, number>> = {
  'galvanized-chamber': { multishot: 1.50 },
  'galvanized-diffusion': { multishot: 1.20 },
  'galvanized-hell': { multishot: 1.20 },
  'galvanized-scope': { critChance: 2.00 },
  'galvanized-crosshairs': { critChance: 2.00 },
  'galvanized-aptitude': { baseDamage: 2.40 },
  'galvanized-shot': { baseDamage: 2.40 },
  'galvanized-savvy': { baseDamage: 2.40 },
  'galvanized-steel': { critMultiplier: 1.20 },
  'galvanized-elementalist': { statusChance: 0.90 },
  'blood-rush': { critChance: 4.00 },
  'weeping-wounds': { statusChance: 4.00 },
  'condition-overload': { baseDamage: 1.60 },
}

const PRIMARY_ELEMENTS = ['heat', 'cold', 'electricity', 'toxin'] as const
type PrimaryElement = (typeof PRIMARY_ELEMENTS)[number]

const ELEMENT_PAIR_MAP: Record<string, { id: string; zh: string; en: string }> = {
  'cold+heat': { id: 'blast', zh: '爆炸 Blast', en: 'Blast' },
  'electricity+heat': { id: 'radiation', zh: '輻射 Radiation', en: 'Radiation' },
  'heat+toxin': { id: 'gas', zh: '毒氣 Gas', en: 'Gas' },
  'cold+electricity': { id: 'magnetic', zh: '磁力 Magnetic', en: 'Magnetic' },
  'cold+toxin': { id: 'viral', zh: '病毒 Viral', en: 'Viral' },
  'electricity+toxin': { id: 'corrosive', zh: '腐蝕 Corrosive', en: 'Corrosive' },
}

const ELEMENT_LABELS: Record<string, { zh: string; en: string }> = {
  impact: { zh: '衝擊 Impact', en: 'Impact' },
  puncture: { zh: '穿刺 Puncture', en: 'Puncture' },
  slash: { zh: '切割 Slash', en: 'Slash' },
  heat: { zh: '火焰 Heat', en: 'Heat' },
  cold: { zh: '冰凍 Cold', en: 'Cold' },
  electricity: { zh: '電擊 Electricity', en: 'Electricity' },
  toxin: { zh: '毒素 Toxin', en: 'Toxin' },
  blast: { zh: '爆炸 Blast', en: 'Blast' },
  radiation: { zh: '輻射 Radiation', en: 'Radiation' },
  gas: { zh: '毒氣 Gas', en: 'Gas' },
  magnetic: { zh: '磁力 Magnetic', en: 'Magnetic' },
  viral: { zh: '病毒 Viral', en: 'Viral' },
  corrosive: { zh: '腐蝕 Corrosive', en: 'Corrosive' },
  void: { zh: '虛空 Void', en: 'Void' },
}

function combinePairKey(a: PrimaryElement, b: PrimaryElement): { id: string; zh: string; en: string } {
  const key = [a, b].sort().join('+')
  return ELEMENT_PAIR_MAP[key]
}

export function calculateWarframeStats(
  frame: CatalogWarframe,
  mods: (CatalogMod | null)[],
  options: SimulatorOptions = {}
): ModdedWarframeStats {
  const sum = {
    health: 0,
    flatHealth: 0,
    shield: 0,
    flatShield: 0,
    armor: 0,
    flatArmor: 0,
    energy: 0,
    flatEnergy: 0,
    sprint: 0,
    abilityStrength: 0,
    abilityDuration: 0,
    abilityEfficiency: 0,
    abilityRange: 0,
  }

  for (const mod of mods) {
    if (!mod) continue
    for (const [k, v] of Object.entries(mod.effects)) {
      if (typeof v === 'number' && k in sum) {
        sum[k as keyof typeof sum] += v
      }
    }
  }

  for (const arc of options.arcanes ?? []) {
    if (!arc) continue
    for (const [k, v] of Object.entries(arc.effects)) {
      if (typeof v === 'number' && k in sum) sum[k as keyof typeof sum] += v
    }
    if (options.maxStacks && arc.stackEffects) {
      for (const [k, v] of Object.entries(arc.stackEffects)) {
        if (typeof v === 'number' && k in sum) sum[k as keyof typeof sum] += v
      }
    }
  }

  const shardResolution = resolveShardEffects(options.archonShards ?? [])
  for (const [k, v] of Object.entries(shardResolution.numericEffects)) {
    if (k in sum) sum[k as keyof typeof sum] += v
  }

  const health = Math.max(1, Math.round(frame.health * (1 + sum.health) + sum.flatHealth))
  const shield = Math.max(0, Math.round(frame.shield * (1 + sum.shield) + sum.flatShield))
  const armor = Math.max(0, Math.round(frame.armor * (1 + sum.armor) + sum.flatArmor))
  const armorDrPercent = Math.round((armor / (armor + 300)) * 1000) / 10
  const effectiveHp = Math.round(health * (1 + armor / 300) + shield * 2)
  const energy = Math.max(0, Math.round(frame.energy * (1 + sum.energy) + sum.flatEnergy))
  const sprint = Math.round(frame.sprint * (1 + sum.sprint) * 100) / 100

  const abilityStrength = Math.max(10, Math.round((1 + sum.abilityStrength) * 100))
  const abilityDuration = Math.max(10, Math.round((1 + sum.abilityDuration) * 100))
  const abilityEfficiency = Math.min(175, Math.max(45, Math.round((1 + sum.abilityEfficiency) * 100)))
  const abilityRange = Math.max(34, Math.round((1 + sum.abilityRange) * 100))

  return {
    health,
    shield,
    armor,
    armorDrPercent,
    effectiveHp,
    energy,
    sprint,
    abilityStrength,
    abilityDuration,
    abilityEfficiency,
    abilityRange,
    utilityNotes: shardResolution.utilityNotes,
  }
}

export interface CombinedElementEntry {
  id: string
  zh: string
  en: string
  amount: number
  isCombined: boolean
}

export interface ModdedWeaponStats {
  totalDamagePerShot: number
  critChance: number
  critTier: number
  critMultiplier: number
  statusChance: number
  multishot: number
  fireRate: number
  burstDps: number
  sustainedDps: number
  elements: Record<string, number>
  combinedElements: CombinedElementEntry[]
  incarnonNotes: BilingualText[]
}

export function calculateWeaponStats(
  weapon: CatalogWeapon,
  mods: (CatalogMod | null)[],
  options: SimulatorOptions = {}
): ModdedWeaponStats {
  const sum = {
    baseDamage: 0,
    meleeDamage: 0,
    multishot: 0,
    critChance: 0,
    critMultiplier: 0,
    statusChance: 0,
    fireRate: 0,
    reloadSpeed: 0,
    corrosiveBonus: 0,
    impact: 0,
    puncture: 0,
    slash: 0,
    heat: 0,
    cold: 0,
    electricity: 0,
    toxin: 0,
  }

  for (const mod of mods) {
    if (!mod) continue
    for (const [k, v] of Object.entries(mod.effects)) {
      if (typeof v === 'number' && k in sum) {
        sum[k as keyof typeof sum] += v
      }
    }
    if (options.maxStacks && mod.id in GALVANIZED_STACK_BONUSES) {
      for (const [k, v] of Object.entries(GALVANIZED_STACK_BONUSES[mod.id])) {
        if (k in sum) sum[k as keyof typeof sum] += v
      }
    }
  }

  for (const arc of options.arcanes ?? []) {
    if (!arc) continue
    for (const [k, v] of Object.entries(arc.effects)) {
      if (typeof v === 'number' && k in sum) sum[k as keyof typeof sum] += v
    }
    if (options.maxStacks && arc.stackEffects) {
      for (const [k, v] of Object.entries(arc.stackEffects)) {
        if (typeof v === 'number' && k in sum) sum[k as keyof typeof sum] += v
      }
    }
  }

  if (options.riven?.enabled) {
    for (const stat of options.riven.stats) {
      if (stat.key in sum && Number.isFinite(stat.percent)) {
        sum[stat.key] += stat.percent / 100
      }
    }
  }

  const incarnon = options.incarnonChoices
    ? resolveIncarnonEffects(weapon.id, options.incarnonChoices)
    : null
  if (incarnon) {
    sum.multishot += incarnon.multishot
    sum.fireRate += incarnon.fireRate
    sum.reloadSpeed += incarnon.reloadSpeed
  }

  const dmgMult = Math.max(0.1, 1 + sum.baseDamage + (weapon.category === 'Melee' ? sum.meleeDamage : 0))
  const effectiveBaseWeaponDmg = Math.max(1, weapon.baseDamage + (incarnon?.flatBaseDamage ?? 0))
  const breakdownScale = weapon.baseDamage > 0 ? effectiveBaseWeaponDmg / weapon.baseDamage : 1
  const baseTotal = effectiveBaseWeaponDmg * dmgMult

  // 1. Collect physical + innate non-primary elemental damages
  const rawElements: Record<string, number> = {}
  const innatePrimaryTokens: { el: PrimaryElement; amount: number }[] = []

  for (const [elKey, val] of Object.entries(weapon.damageBreakdown)) {
    if (typeof val !== 'number') continue
    let physicalMult = 1
    if (elKey === 'impact') physicalMult += sum.impact
    if (elKey === 'puncture') physicalMult += sum.puncture
    if (elKey === 'slash') physicalMult += sum.slash
    const scaled = val * breakdownScale * dmgMult * Math.max(0, physicalMult)
    if ((PRIMARY_ELEMENTS as readonly string[]).includes(elKey)) {
      innatePrimaryTokens.push({ el: elKey as PrimaryElement, amount: scaled })
    } else {
      rawElements[elKey] = Math.round(scaled * 10) / 10
    }
  }

  // 2. Collect modded elemental tokens in exact slot order (Slot 0..7 -> Riven -> weapon innate primary last)
  const modPrimaryTokens: { el: PrimaryElement; amount: number }[] = []
  let extraElemDamage = 0
  for (const mod of mods) {
    if (!mod) continue
    for (const el of PRIMARY_ELEMENTS) {
      const pct = mod.effects[el]
      if (typeof pct === 'number' && pct > 0) {
        const added = baseTotal * pct
        extraElemDamage += added
        modPrimaryTokens.push({ el, amount: added })
      }
    }
  }
  if (options.riven?.enabled) {
    for (const stat of options.riven.stats) {
      if ((PRIMARY_ELEMENTS as readonly string[]).includes(stat.key) && stat.percent > 0) {
        const added = baseTotal * (stat.percent / 100)
        extraElemDamage += added
        modPrimaryTokens.push({ el: stat.key as PrimaryElement, amount: added })
      }
    }
  }

  // 3. Apply Warframe elemental combination order
  interface Bucket {
    id: string
    zh: string
    en: string
    amount: number
    isCombined: boolean
    parts: PrimaryElement[]
  }
  const buckets: Bucket[] = []

  for (const token of [...modPrimaryTokens, ...innatePrimaryTokens]) {
    // Check if an existing combined element already uses this primary element
    const existingCombined = buckets.find((b) => b.isCombined && b.parts.includes(token.el))
    if (existingCombined) {
      existingCombined.amount += token.amount
      continue
    }
    // Check if an existing standalone primary bucket matches this element
    const samePrimary = buckets.find((b) => !b.isCombined && b.id === token.el)
    if (samePrimary) {
      samePrimary.amount += token.amount
      continue
    }
    // Check if another standalone primary bucket can combine with it
    const otherPrimary = buckets.find((b) => !b.isCombined && b.id !== token.el)
    if (otherPrimary) {
      const combo = combinePairKey(otherPrimary.parts[0], token.el)
      otherPrimary.id = combo.id
      otherPrimary.zh = combo.zh
      otherPrimary.en = combo.en
      otherPrimary.amount += token.amount
      otherPrimary.isCombined = true
      otherPrimary.parts = [otherPrimary.parts[0], token.el]
      continue
    }
    // Otherwise open a new standalone primary bucket
    buckets.push({
      id: token.el,
      zh: ELEMENT_LABELS[token.el].zh,
      en: ELEMENT_LABELS[token.el].en,
      amount: token.amount,
      isCombined: false,
      parts: [token.el],
    })
  }

  if (sum.corrosiveBonus > 0) {
    const corrDamage = baseTotal * sum.corrosiveBonus
    extraElemDamage += corrDamage
    const existingCorr = buckets.find((b) => b.id === 'corrosive')
    if (existingCorr) {
      existingCorr.amount += corrDamage
    } else {
      buckets.push({
        id: 'corrosive',
        zh: ELEMENT_LABELS.corrosive.zh,
        en: ELEMENT_LABELS.corrosive.en,
        amount: corrDamage,
        isCombined: true,
        parts: ['electricity', 'toxin'],
      })
    }
  }

  const elements: Record<string, number> = { ...rawElements }
  for (const b of buckets) {
    elements[b.id] = Math.round(((elements[b.id] ?? 0) + b.amount) * 10) / 10
  }

  const combinedElements: CombinedElementEntry[] = Object.entries(elements)
    .filter(([, v]) => v > 0)
    .map(([id, amount]) => {
      const lbl = ELEMENT_LABELS[id] ?? { zh: id, en: id }
      return {
        id,
        zh: lbl.zh,
        en: lbl.en,
        amount,
        isCombined: ['viral', 'corrosive', 'magnetic', 'radiation', 'gas', 'blast'].includes(id),
      }
    })
    .sort((a, b) => b.amount - a.amount)

  const multishot = Math.max(1, Math.round(weapon.multishot * (1 + sum.multishot) * 100) / 100)
  const damagePerProjectile = baseTotal + extraElemDamage
  const totalDamagePerShot = Math.round(damagePerProjectile * multishot * 10) / 10

  const baseCritChance = Math.max(0, weapon.critChance + (incarnon?.flatCritChance ?? 0))
  const baseCritMult = Math.max(1, weapon.critMultiplier + (incarnon?.flatCritMultiplier ?? 0))
  const baseStatusChance = Math.max(0, weapon.statusChance + (incarnon?.flatStatusChance ?? 0))

  const critChance = Math.max(0, baseCritChance * (1 + sum.critChance))
  const critMultiplier = Math.max(1, baseCritMult * (1 + sum.critMultiplier))
  const statusChance = Math.max(0, baseStatusChance * (1 + sum.statusChance))
  const fireRate = Math.max(0.1, Math.round(weapon.fireRate * (1 + sum.fireRate) * 100) / 100)

  const nonCritBonus = incarnon?.nonCritDmgMult ?? 0
  const avgCritMult =
    nonCritBonus > 0 && critChance < 1
      ? (1 - critChance) * (1 + nonCritBonus) + critChance * critMultiplier
      : 1 + critChance * (critMultiplier - 1)
  const burstDps = Math.round(totalDamagePerShot * avgCritMult * fireRate)

  let sustainedDps = burstDps
  if (weapon.magazine > 0 && weapon.reload > 0) {
    const effectiveReload = weapon.reload / Math.max(0.2, 1 + sum.reloadSpeed)
    const timeToEmpty = weapon.magazine / fireRate
    const cycleTime = timeToEmpty + effectiveReload
    sustainedDps = Math.round((burstDps * timeToEmpty) / cycleTime)
  }

  const critTier = critChance >= 2 ? 3 : critChance >= 1 ? 2 : critChance >= 0.05 ? 1 : 0

  return {
    totalDamagePerShot,
    critChance,
    critTier,
    critMultiplier: Math.round(critMultiplier * 100) / 100,
    statusChance,
    multishot,
    fireRate,
    burstDps,
    sustainedDps,
    elements,
    combinedElements,
    incarnonNotes: incarnon?.notes ?? [],
  }
}
