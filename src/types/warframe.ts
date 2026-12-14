export type Language = 'zh' | 'en'
export type ThemeMode = 'dark' | 'light'
export type MainTab = 'hub' | 'guides' | 'builds' | 'tools' | 'my-tenno'
export type GuidesSubTab = 'resources' | 'bosses' | 'relics'
export type BuildsSubMode = 'curated' | 'simulator'
export type ToolsSubTab = 'elements' | 'worldstate' | 'weekly'
export type MyTennoSubTab = 'overview' | 'mastery'
export type MasteryStatus = 'mastered' | 'owned' | 'wish'
export type MasteryMap = Record<string, MasteryStatus>
export type CombatTargetId = 'dummy' | 'sp_grineer' | 'sp_corpus' | 'scaldra_1999'

export type Polarity =
  | 'madurai'
  | 'vazarin'
  | 'naramon'
  | 'zenurik'
  | 'unairu'
  | 'penjaga'
  | 'umbra'
  | 'aura'
  | 'universal'

export interface BilingualText {
  zh: string
  en: string
}

export type PlayerStage = 'early' | 'mid' | 'steel_path'
export type PartyMode = 'solo' | 'squad'

export interface PlayerStateFilter {
  stage: PlayerStage
  party: PartyMode
  hasLootFrame: boolean
}

export interface CatalogWarframe {
  id: string
  nameEn: string
  nameZh: string
  aliases: string[]
  health: number
  shield: number
  armor: number
  energy: number
  sprint: number
  auraPolarity: Polarity | null
  polarities: Polarity[]
  masteryReq: number
  isPrime: boolean
  imageName?: string
}

export interface CatalogWeapon {
  id: string
  category: 'Primary' | 'Secondary' | 'Melee'
  weaponClass: string
  nameEn: string
  nameZh: string
  aliases: string[]
  maxRank: 30 | 40
  polarities: Polarity[]
  stancePolarity: Polarity | null
  masteryReq: number
  imageName?: string
  baseDamage: number
  damageBreakdown: Record<string, number | undefined>
  critChance: number
  critMultiplier: number
  statusChance: number
  multishot: number
  fireRate: number
  magazine: number
  reload: number
}

export interface CatalogArcane {
  id: string
  slug: string
  kind: 'warframe' | 'Primary' | 'Secondary' | 'Melee'
  name: BilingualText
  maxRankDesc: BilingualText
  effects: Record<string, number>
  stackEffects?: Record<string, number>
}

export interface PrimeSetMarketEntry {
  id: string
  slug: string
  nameZh: string
  nameEn: string
  era: string
  ducats: number
  minSellPlat: number
  avgPlat: number
  ducatsPerPlat: number
}

export interface MarketItemPrice {
  slug: string
  minSellPlat: number
  avgPlat: number
}

export interface MarketSnapshot {
  updatedAt: string
  source: string
  isFallback: boolean
  primeSets: PrimeSetMarketEntry[]
  items: Record<string, MarketItemPrice>
}

export interface CatalogMod {
  id: string
  nameEn: string
  nameZh: string
  aliases: string[]
  compat: 'Warframe' | 'Primary' | 'Secondary' | 'Melee' | 'Aura' | 'Stance' | 'Rifle' | 'Shotgun'
  slotType: 'normal' | 'aura' | 'stance' | 'exilus'
  polarity: Polarity
  maxDrain: number
  statsTextEn: string[]
  effects: Record<string, number | undefined>
  rarity: string
}

export type ResourceCategory = 'rare' | 'open_world' | 'endgame' | 'common'

export interface FarmingMethod {
  node: BilingualText
  planet: BilingualText
  planetKey: string
  missionType: BilingualText
  recommendedFrames: string[]
  rateTip: BilingualText
  steps: BilingualText
}

export interface ResourceGuide {
  id: string
  name: BilingualText
  aliases: string[]
  category: ResourceCategory
  dropNote: BilingualText
  starterMethod: FarmingMethod
  endgameMethod: FarmingMethod
  lootFrames: string[]
  recruitText: BilingualText
  defaultTarget: number
}

export interface BossPhase {
  title: BilingualText
  summary: BilingualText
  tips: BilingualText[]
}

export interface BossGuide {
  id: string
  name: BilingualText
  aliases: string[]
  location: BilingualText
  worldstateHook?: 'cetusCycle' | 'vallisCycle' | 'cambionCycle' | 'archonHunt'
  weaknesses: string[]
  mechanicsBadge: BilingualText
  starterLoadout: {
    frames: string[]
    weapons: string[]
    note: BilingualText
  }
  squadLoadout: {
    frames: string[]
    weapons: string[]
    note: BilingualText
  }
  phases: BossPhase[]
  recruitText: BilingualText
}

export interface RelicEraGuide {
  era: 'Lith' | 'Meso' | 'Neo' | 'Axi' | 'Aya'
  name: BilingualText
  aliases: string[]
  bestSoloNode: {
    node: BilingualText
    planet: BilingualText
    planetKey: string
    missionType: BilingualText
    avgTime: BilingualText
    note: BilingualText
  }
  bestSquadNode: {
    node: BilingualText
    planet: BilingualText
    planetKey: string
    missionType: BilingualText
    avgTime: BilingualText
    note: BilingualText
  }
  conduitTable?: {
    round: BilingualText
    conduits: BilingualText
    rotation: string
  }[]
  voidTraceTip: BilingualText
}

export type BuildTier = 'starter' | 'endgame' | 'boss'

export interface BuildSubstitute {
  originalModId: string
  substituteModId: string
  reason: BilingualText
}

export interface PresetBuildVariant {
  tier: BuildTier
  label: BilingualText
  auraOrStanceId: string | null
  exilusId: string | null
  modIds: (string | null)[] // 8 slots
  arcanes: BilingualText[]
  archonShards?: BilingualText[]
  helminth?: BilingualText
  synergySummary: BilingualText
  substitutes: BuildSubstitute[]
}

export interface PresetBuild {
  id: string
  itemId: string
  itemKind: 'warframe' | 'weapon'
  weaponCategory?: 'Primary' | 'Secondary' | 'Melee'
  name: BilingualText
  aliases: string[]
  roleTags: BilingualText[]
  variants: PresetBuildVariant[]
}

export interface FactionWeakness {
  id: string
  faction: BilingualText
  subNote: BilingualText
  weaknesses: string[]
  resistances: string[]
  recommendedCombo: BilingualText
  armorShieldTip: BilingualText
}

export interface ElementCombo {
  id: string
  name: BilingualText
  inputs: [string, string]
  colorClass: string
  statusEffect: BilingualText
  maxStacks: string
  bestAgainst: BilingualText
}

export interface StatusEffectInfo {
  id: string
  name: BilingualText
  category: 'physical' | 'primary' | 'combined'
  effect: BilingualText
  stackCap: string
}

export interface RoadmapMilestone {
  id: string
  stageId: string
  title: BilingualText
  unlocks: BilingualText
  tip: BilingualText
  targetStage?: PlayerStage
}

export interface RoadmapStage {
  id: string
  title: BilingualText
  subtitle: BilingualText
  items: RoadmapMilestone[]
}

export type RivenStatKey =
  | 'baseDamage'
  | 'multishot'
  | 'critChance'
  | 'critMultiplier'
  | 'statusChance'
  | 'fireRate'
  | 'heat'
  | 'cold'
  | 'electricity'
  | 'toxin'
  | 'impact'
  | 'puncture'
  | 'slash'

export interface CustomRivenConfig {
  enabled: boolean
  name?: string
  stats: { key: RivenStatKey; percent: number }[]
}

export type ArchonShardColor = 'crimson' | 'amber' | 'azure' | 'violet' | 'topaz' | 'emerald'

export interface ArchonShardBonusDef {
  id: string
  label: BilingualText
  normalVal: number
  tauVal: number
  statKey?: 'abilityStrength' | 'abilityDuration' | 'flatHealth' | 'flatShield' | 'flatArmor' | 'flatEnergy'
  unit: '%' | ''
}

export interface EquippedArchonShard {
  color: ArchonShardColor
  bonusId: string
  tauforged: boolean
}

export interface IncarnonBonusEffects {
  flatBaseDamage?: number
  flatCritChance?: number
  flatCritMultiplier?: number
  flatStatusChance?: number
  multishot?: number
  fireRate?: number
  reloadSpeed?: number
  nonCritDmgMult?: number
  note?: BilingualText
}

export interface IncarnonEvolutionOption {
  id: string
  name: BilingualText
  desc: BilingualText
  effects: IncarnonBonusEffects
}

export interface IncarnonEvolutionTier {
  tier: number // 2, 3, 4, or 5
  label: BilingualText
  options: IncarnonEvolutionOption[]
}

export interface IncarnonWeaponProfile {
  weaponId: string
  tiers: IncarnonEvolutionTier[]
  defaultSelections: Record<string, string>
}

export interface SavedBuild {
  id: string
  name: string
  itemId: string
  itemKind: 'warframe' | 'weapon'
  hasPotato: boolean
  auraOrStanceId: string | null
  exilusId: string | null
  slotModIds: (string | null)[]
  slotPolarities: (Polarity | null)[]
  auraPolarityOverride?: Polarity | null
  arcaneIds?: (string | null)[]
  maxStacks?: boolean
  riven?: CustomRivenConfig | null
  archonShards?: (EquippedArchonShard | null)[]
  incarnonChoices?: Record<string, string>
  updatedAt: number
}

export interface FarmingTodoItem {
  id: string // resourceId or custom key
  nameZh: string
  nameEn: string
  current: number
  target: number
  done: boolean
  note?: string
}

export interface WorldstateCycle {
  state: string
  timeLeft: string
  expiry?: string
  isDay?: boolean
  isWarm?: boolean
}

export interface WorldstateFissure {
  id: string
  node: string
  missionType: string
  tier: string
  tierNum: number
  enemy: string
  eta: string
  expiry: string
  isHard: boolean
  isStorm: boolean
}

export interface WorldstateData {
  cetusCycle: WorldstateCycle
  vallisCycle: WorldstateCycle
  cambionCycle: WorldstateCycle
  duviriCycle?: WorldstateCycle
  zarimanCycle?: {
    state: string
    isCorpus: boolean
    timeLeft: string
    expiry?: string
  }
  calendar1999?: {
    season: string
    yearIteration: number
    timeLeft: string
    expiry?: string
  }
  arbitration?: {
    node: string
    type: string
    enemy: string
    timeLeft: string
    expiry?: string
  } | null
  fissures: WorldstateFissure[]
  sortie: {
    boss: string
    faction: string
    eta: string
    variants: { missionType: string; modifier: string; node: string }[]
  } | null
  archonHunt: {
    boss: string
    eta: string
    missions: { type: string; node: string }[]
  } | null
  voidTrader: {
    active: boolean
    location: string
    startString: string
    endString: string
    character: string
  } | null
  lastUpdated: number
  isFallback: boolean
}
