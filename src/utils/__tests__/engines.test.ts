import { describe, expect, it } from 'vitest'
import modsData from '../../data/generated/mods.json'
import marketData from '../../data/generated/market.json'
import warframesData from '../../data/generated/warframes.json'
import weaponsData from '../../data/generated/weapons.json'
import { CATALOG_ARCANES } from '../../data/curated/arcanes'
import { DUVIRI_INCARNON_WEEKS, getDuviriCircuitRotation } from '../../data/curated/duviriCircuit'
import { INCARNON_PROFILES } from '../../data/curated/incarnons'
import { PRESET_BUILDS } from '../../data/curated/presetBuilds'
import { RESOURCE_GUIDES } from '../../data/curated/resources'
import { getCurrentWeeklyCycleKey } from '../../data/curated/weekly1999'
import { resolveElementKey } from '../../components/common/WarframeIcons'
import type { CatalogMod, CatalogWarframe, CatalogWeapon, MarketSnapshot } from '../../types/warframe'
import { searchHub } from '../search'
import { parseCommunityBuildText } from '../buildImporter'
import { parseResourceInventoryText } from '../resourceOcrParser'
import { estimateBuildMarketCost } from '../marketCost'
import { calculateValenceFusionPlan, fuseOnce } from '../valenceFusion'
import {
  calculateMasterySummary,
  classifyAcquisitionSource,
  getMasteryKey,
  xpForMasteryRank,
} from '../mastery'
import { calcRelicRunOdds } from '../relicMath'
import { decodeBuildFromParam, encodeBuildToParam } from '../shareCodec'
import {
  applyModRank,
  calculateCapacity,
  calculateTargetDps,
  calculateWarframeStats,
  calculateWeaponStats,
  getCritTierMeta,
  getModConflict,
  simulateElementOrder,
  suggestMinimumForma,
} from '../simulator'
import { getArgonDecayCountdown, parseCycleProgress } from '../timeHelpers'
import {
  SITE_BASE_URL,
  buildRouteQueryString,
  parseInitialRouteFromSearch,
  resolvePageSeoMeta,
} from '../seo'
import {
  QR_SAFE_CHAR_LIMIT,
  decodeSyncPayload,
  encodeSyncPayload,
  mergeUserData,
  type UserSyncState,
} from '../syncCodec'

const warframes = warframesData as unknown as CatalogWarframe[]
const weapons = weaponsData as unknown as CatalogWeapon[]
const mods = modsData as unknown as CatalogMod[]

describe('Curated & Generated Data Integrity', () => {
  it('contains rich generated catalogs', () => {
    expect(warframes.length).toBeGreaterThan(50)
    expect(weapons.length).toBeGreaterThan(300)
    expect(mods.length).toBeGreaterThan(300)
    expect(warframes.every((w) => Boolean(w.imageName))).toBe(true)
    expect(weapons.every((w) => Boolean(w.imageName))).toBe(true)
  })

  it('resolves every itemId and modId referenced in PRESET_BUILDS', () => {
    expect(PRESET_BUILDS.length).toBeGreaterThanOrEqual(28)
    const wfIds = new Set(warframes.map((w) => w.id))
    const wpIds = new Set(weapons.map((w) => w.id))
    const modIds = new Set(mods.map((m) => m.id))

    for (const preset of PRESET_BUILDS) {
      if (preset.itemKind === 'warframe') {
        expect(wfIds.has(preset.itemId), `Missing warframe ${preset.itemId}`).toBe(true)
      } else {
        expect(wpIds.has(preset.itemId), `Missing weapon ${preset.itemId}`).toBe(true)
      }

      for (const variant of preset.variants) {
        if (variant.auraOrStanceId) {
          expect(modIds.has(variant.auraOrStanceId), `Missing aura/stance ${variant.auraOrStanceId}`).toBe(true)
        }
        if (variant.exilusId) {
          expect(modIds.has(variant.exilusId), `Missing exilus ${variant.exilusId}`).toBe(true)
        }
        for (const mId of variant.modIds) {
          if (mId) expect(modIds.has(mId), `Missing mod ${mId} in ${preset.id}`).toBe(true)
        }
        for (const sub of variant.substitutes) {
          expect(modIds.has(sub.originalModId), `Missing original sub mod ${sub.originalModId}`).toBe(true)
          expect(modIds.has(sub.substituteModId), `Missing substitute mod ${sub.substituteModId}`).toBe(true)
        }
      }
    }

    for (const profile of INCARNON_PROFILES) {
      expect(wpIds.has(profile.weaponId), `Missing Incarnon weapon ${profile.weaponId}`).toBe(true)
    }

    expect(DUVIRI_INCARNON_WEEKS).toHaveLength(8)
    for (const wk of DUVIRI_INCARNON_WEEKS) {
      expect(wk.weapons).toHaveLength(5)
      for (const dw of wk.weapons) {
        expect(wpIds.has(dw.weaponId), `Missing Duviri weapon ${dw.weaponId}`).toBe(true)
      }
    }
  })
})

describe('Cross-Language Search Engine', () => {
  it('matches Traditional Chinese, English, and community aliases', () => {
    const cellRes = searchHub('cell')
    expect(cellRes.some((r) => r.targetId === 'orokin-cell')).toBe(true)

    const zhRes = searchHub('電池')
    expect(zhRes.some((r) => r.targetId === 'orokin-cell')).toBe(true)

    const aliasRes = searchHub('三傻')
    expect(aliasRes.some((r) => r.targetId === 'eidolon-trio')).toBe(true)

    const frameAlias = searchHub('貓甲', { warframes, weapons })
    expect(frameAlias.some((r) => r.targetId === 'build-khora-prime' || r.targetId === 'warframe:khora')).toBe(true)

    expect(searchHub('1999').some((r) => r.toolsSubTab === 'weekly')).toBe(true)
    expect(searchHub('六人組').some((r) => r.toolsSubTab === 'weekly')).toBe(true)
    expect(searchHub('萬能裂縫').some((r) => r.toolsSubTab === 'weekly')).toBe(true)
    expect(searchHub('Valence Fusion').some((r) => r.toolsSubTab === 'elements')).toBe(true)
    expect(searchHub('屬性融合').some((r) => r.toolsSubTab === 'elements')).toBe(true)
  })
})

describe('Build Simulator Engine', () => {
  it('computes capacity, aura doubling, polarity halving, and mismatch rounding accurately', () => {
    const growingPower = mods.find((m) => m.id === 'growing-power')! // drain 7, madurai
    const blindRage = mods.find((m) => m.id === 'blind-rage')! // drain 16, madurai
    const streamline = mods.find((m) => m.id === 'streamline')! // drain 9, naramon

    const cap = calculateCapacity({
      maxRank: 30,
      hasPotato: true,
      innatePolarities: ['madurai'],
      innateAuraPolarity: 'madurai',
      auraPolarity: 'madurai',
      auraMod: growingPower,
      exilusMod: null,
      slotPolarities: ['madurai', 'vazarin', null, null, null, null, null, null],
      slotMods: [blindRage, streamline, null, null, null, null, null, null],
    })

    // Base 30*2 = 60 + matching aura 7*2 = 14 => maxCapacity 74
    expect(cap.maxCapacity).toBe(74)
    // blindRage (16) in madurai => ceil(16/2) = 8; streamline (9, naramon) in vazarin => round(9*1.25) = 11
    expect(cap.slotDrains[0]).toBe(8)
    expect(cap.slotDrains[1]).toBe(11)
    expect(cap.usedCapacity).toBe(19)
    expect(cap.remainingCapacity).toBe(55)
    expect(cap.formaUsed).toBe(1) // vazarin added beyond innate madurai
  })

  it('detects exclusive mod conflicts', () => {
    expect(getModConflict('galvanized-chamber', ['split-chamber', 'serration'])).toBe('split-chamber')
    expect(getModConflict('vital-sense', ['serration', 'split-chamber'])).toBeNull()
  })

  it('calculates weapon DPS and warframe modded stats', () => {
    const nataruk = weapons.find((w) => w.id === 'nataruk')!
    const serration = mods.find((m) => m.id === 'serration')!
    const splitChamber = mods.find((m) => m.id === 'split-chamber')!
    const pointStrike = mods.find((m) => m.id === 'point-strike')!
    const vitalSense = mods.find((m) => m.id === 'vital-sense')!

    const baseStats = calculateWeaponStats(nataruk, [])
    const moddedStats = calculateWeaponStats(nataruk, [serration, splitChamber, pointStrike, vitalSense])
    expect(moddedStats.burstDps).toBeGreaterThan(baseStats.burstDps * 4)
    expect(moddedStats.critChance).toBeGreaterThan(baseStats.critChance)

    const revenant = warframes.find((f) => f.id === 'revenant-prime')!
    const blindRage = mods.find((m) => m.id === 'blind-rage')!
    const wfStats = calculateWarframeStats(revenant, [blindRage])
    expect(wfStats.abilityStrength).toBe(199)
    expect(wfStats.abilityEfficiency).toBe(45)
  })

  it('auto-combines elements in slot order and applies innate weapon elements last', () => {
    const burstonPrime = weapons.find((w) => w.id === 'burston-prime')!
    const malignant = mods.find((m) => m.id === 'malignant-force')! // Toxin
    const rime = mods.find((m) => m.id === 'rime-rounds')! // Cold
    const hellfire = mods.find((m) => m.id === 'hellfire')! // Heat
    const infected = mods.find((m) => m.id === 'infected-clip')! // Toxin

    // Toxin + Cold + Heat => Viral + Heat; extra Toxin merges into Viral
    const stats = calculateWeaponStats(burstonPrime, [malignant, rime, hellfire, infected])
    expect(stats.elements.viral).toBeGreaterThan(0)
    expect(stats.elements.heat).toBeGreaterThan(0)
    expect(stats.elements.toxin).toBeUndefined()

    // Torid has innate Toxin -> adding Rime Rounds (Cold) alone forms Viral!
    const torid = weapons.find((w) => w.id === 'torid')!
    const toridStats = calculateWeaponStats(torid, [rime])
    expect(toridStats.elements.viral).toBeGreaterThan(0)
    expect(toridStats.elements.toxin).toBeUndefined()
  })

  it('scales weapon DPS and warframe stats with Arcanes and Max Stacks', () => {
    const burstonPrime = weapons.find((w) => w.id === 'burston-prime')!
    const galvChamber = mods.find((m) => m.id === 'galvanized-chamber')!
    const primaryMerciless = CATALOG_ARCANES.find((a) => a.id === 'primary-merciless')!

    const noStacks = calculateWeaponStats(burstonPrime, [galvChamber], {
      arcanes: [primaryMerciless],
      maxStacks: false,
    })
    const withStacks = calculateWeaponStats(burstonPrime, [galvChamber], {
      arcanes: [primaryMerciless],
      maxStacks: true,
    })
    expect(withStacks.multishot).toBeGreaterThan(noStacks.multishot)
    expect(withStacks.burstDps).toBeGreaterThan(noStacks.burstDps * 4)

    const revenant = warframes.find((f) => f.id === 'revenant-prime')!
    const moltAugmented = CATALOG_ARCANES.find((a) => a.id === 'molt-augmented')!
    const wfWithStacks = calculateWarframeStats(revenant, [], {
      arcanes: [moltAugmented],
      maxStacks: true,
    })
    expect(wfWithStacks.abilityStrength).toBe(160)
  })

  it('applies Custom Riven stats & elements and Warframe Archon Shards accurately', () => {
    const torid = weapons.find((w) => w.id === 'torid')!
    const rivenStats = calculateWeaponStats(torid, [], {
      riven: {
        enabled: true,
        stats: [
          { key: 'critChance', percent: 150 },
          { key: 'cold', percent: 90 },
          { key: 'fireRate', percent: -20 },
        ],
      },
    })
    expect(rivenStats.elements.viral).toBeGreaterThan(0)
    expect(rivenStats.critChance).toBeGreaterThan(torid.critChance * 2.4)
    expect(rivenStats.fireRate).toBeLessThan(torid.fireRate)

    const revenant = warframes.find((f) => f.id === 'revenant-prime')!
    const shardStats = calculateWarframeStats(revenant, [], {
      archonShards: [
        { color: 'crimson', bonusId: 'str', tauforged: true },
        { color: 'azure', bonusId: 'armor', tauforged: true },
        { color: 'emerald', bonusId: 'em_corr', tauforged: true },
        null,
        null,
      ],
    })
    expect(shardStats.abilityStrength).toBe(115)
    expect(shardStats.armor).toBe(revenant.armor + 225)
    expect(shardStats.utilityNotes).toHaveLength(1)
  })

  it('applies Incarnon flat base stats and Devouring Attrition non-crit multiplier', () => {
    const torid = weapons.find((w) => w.id === 'torid')!
    const baseTorid = calculateWeaponStats(torid, [])
    const evoTorid = calculateWeaponStats(torid, [], {
      incarnonChoices: { '2': 'torid-e2-mayhem', '3': 'torid-e3-volley', '4': 'torid-e4-edge' },
    })
    expect(evoTorid.totalDamagePerShot).toBeGreaterThan(baseTorid.totalDamagePerShot)
    expect(evoTorid.critChance).toBeCloseTo(torid.critChance + 0.15, 4)
    expect(evoTorid.statusChance).toBeCloseTo(torid.statusChance + 0.15, 4)

    const phenmor = weapons.find((w) => w.id === 'phenmor')!
    const noAttr = calculateWeaponStats(phenmor, [], {
      incarnonChoices: { '2': 'phenmor-e2-rapid', '3': 'phenmor-e3-ready', '4': 'phenmor-e4-excess', '5': 'phenmor-e5-overwhelming' },
    })
    const withDevouring = calculateWeaponStats(phenmor, [], {
      incarnonChoices: { '2': 'phenmor-e2-rapid', '3': 'phenmor-e3-ready', '4': 'phenmor-e4-excess', '5': 'phenmor-e5-devouring' },
    })
    expect(withDevouring.burstDps).toBeGreaterThan(noAttr.burstDps * 7)
    expect(withDevouring.incarnonNotes.length).toBeGreaterThan(0)
  })

  it('computes Crit Tier colors and Target Combat DPS with armor strip & Viral multipliers', () => {
    expect(getCritTierMeta(0.85).tier).toBe(1)
    expect(getCritTierMeta(1.4).tier).toBe(2)
    expect(getCritTierMeta(2.3).tier).toBe(3)
    expect(getCritTierMeta(3.5).tier).toBe(4)

    const burston = weapons.find((w) => w.id === 'burston-prime')!
    const malignant = mods.find((m) => m.id === 'malignant-force')!
    const rime = mods.find((m) => m.id === 'rime-rounds')!
    const hellfire = mods.find((m) => m.id === 'hellfire')!
    const stats = calculateWeaponStats(burston, [malignant, rime, hellfire])

    const dummy = calculateTargetDps(stats, 'dummy', { maxStacks: true, fullArmorStrip: false })
    const grineerPartial = calculateTargetDps(stats, 'sp_grineer', { maxStacks: true, fullArmorStrip: false })
    const grineerFullStrip = calculateTargetDps(stats, 'sp_grineer', { maxStacks: true, fullArmorStrip: true })

    expect(dummy.effectiveBurstDps).toBe(stats.burstDps)
    expect(grineerPartial.armorDrPercent).toBeGreaterThan(50)
    expect(grineerFullStrip.armorDrPercent).toBe(0)
    expect(grineerFullStrip.effectiveBurstDps).toBeGreaterThan(stats.burstDps * 4)
    expect(grineerFullStrip.effectiveBurstDps).toBeGreaterThan(grineerPartial.effectiveBurstDps * 3)
  })
})

describe('Mastery & Community Build Importer', () => {
  it('computes Mastery XP, MR & LR thresholds accurately', () => {
    expect(xpForMasteryRank(1)).toBe(2500)
    expect(xpForMasteryRank(30)).toBe(2_250_000)
    expect(xpForMasteryRank(31)).toBe(2_397_500)

    const summary = calculateMasterySummary(warframes, weapons, {
      [getMasteryKey('warframe', 'revenant-prime')]: 'mastered',
      [getMasteryKey('weapon', 'torid')]: 'mastered',
      [getMasteryKey('weapon', 'laetum')]: 'owned',
    })
    expect(summary.totalXp).toBe(9000)
    expect(summary.masteredCount).toBe(2)
    expect(summary.ownedCount).toBe(1)
    expect(summary.estimatedRank).toBe(1)
    expect(summary.rankLabelEn).toBe('MR 1')

    expect(classifyAcquisitionSource({ id: 'revenant-prime', nameEn: 'Revenant Prime', kind: 'warframe', isPrime: true })).toBe('prime')
    expect(classifyAcquisitionSource({ id: 'coda-bassocyst', nameEn: 'Coda Bassocyst', kind: 'weapon', maxRank: 40 })).toBe('adversary')
    expect(classifyAcquisitionSource({ id: 'torid', nameEn: 'Torid', kind: 'weapon', maxRank: 30 })).toBe('clan')
    expect(classifyAcquisitionSource({ id: 'laetum', nameEn: 'Laetum', kind: 'weapon', maxRank: 30 })).toBe('syndicate')
    expect(classifyAcquisitionSource({ id: 'rhino', nameEn: 'Rhino', kind: 'warframe' })).toBe('boss_quest')
    expect(classifyAcquisitionSource({ id: 'braton', nameEn: 'Braton', kind: 'weapon', maxRank: 30 })).toBe('market')
  })

  it('parses Overframe URL + EN mod list and ZH mod list cleanly', () => {
    const enParsed = parseCommunityBuildText(
      'https://overframe.gg/build/466702/torid/torid-incarnon/\nGalvanized Chamber\nCritical Delay\nVital Sense\nRime Rounds\nPrimary Merciless',
      { warframes, weapons, mods, arcanes: CATALOG_ARCANES }
    )
    expect(enParsed.detectedFromUrl).toBe(true)
    expect(enParsed.itemKind).toBe('weapon')
    expect(enParsed.itemId).toBe('torid')
    expect(enParsed.slotModIds).toContain('galvanized-chamber')
    expect(enParsed.slotModIds).toContain('critical-delay')
    expect(enParsed.arcaneIds).toContain('primary-merciless')

    const zhParsed = parseCommunityBuildText(
      'Revenant Prime\n成長之力\n盲怒\n持久力 Prime\n翻滾防護',
      { warframes, weapons, mods, arcanes: CATALOG_ARCANES }
    )
    expect(zhParsed.itemKind).toBe('warframe')
    expect(zhParsed.itemId).toBe('revenant-prime')
    expect(zhParsed.auraOrStanceId).toBe('growing-power')
    expect(zhParsed.slotModIds).toContain('blind-rage')
    expect(zhParsed.slotModIds).toContain('primed-continuity')
    expect(zhParsed.slotModIds).toContain('rolling-guard')
  })

  it('recovers OCR typos & noisy lines for Arsenal builds and Foundry inventory', () => {
    const ocrBuild = parseCommunityBuildText(
      'T0R1D\nGa1vanized Charnber\n14 Galvanized Aptitude R10\nV Critica1 De1ay 9\nVita1 Sense\nPrirnary Merci1ess',
      { warframes, weapons, mods, arcanes: CATALOG_ARCANES }
    )
    expect(ocrBuild.itemId).toBe('torid')
    expect(ocrBuild.slotModIds).toContain('galvanized-chamber')
    expect(ocrBuild.slotModIds).toContain('galvanized-aptitude')
    expect(ocrBuild.slotModIds).toContain('critical-delay')
    expect(ocrBuild.slotModIds).toContain('vital-sense')
    expect(ocrBuild.arcaneIds).toContain('primary-merciless')

    const parsedResources = parseResourceInventoryText(
      [
        'Orokin Cell   14',
        '氬結晶 x3',
        'Endo 12,500',
        '0rokin Ce11 99', // duplicate ID should stay 14 from first hit
        'Tellurium',
        '8',
      ].join('\n'),
      RESOURCE_GUIDES
    )
    const byId = new Map(parsedResources.map((r) => [r.resource.id, r.detectedCount]))
    expect(byId.get('orokin-cell')).toBe(14)
    expect(byId.get('argon-crystal')).toBe(3)
    expect(byId.get('endo')).toBe(12500)
    expect(byId.get('tellurium')).toBe(8)

    const kSuffix = parseResourceInventoryText('Endo 12.5k\n0rokin Ce11 6', RESOURCE_GUIDES)
    const kById = new Map(kSuffix.map((r) => [r.resource.id, r.detectedCount]))
    expect(kById.get('endo')).toBe(12500)
    expect(kById.get('orokin-cell')).toBe(6)
  })
})

describe('Weekly 1999 Reset Cycle', () => {
  it('rolls over weekly cycle key at Monday 00:00 UTC', () => {
    const beforeReset = getCurrentWeeklyCycleKey(new Date('2026-12-13T23:59:59Z'))
    const afterReset = getCurrentWeeklyCycleKey(new Date('2026-12-14T00:00:00Z'))
    expect(beforeReset).toBe('2026-12-07')
    expect(afterReset).toBe('2026-12-14')

    const anchorWeekH = getDuviriCircuitRotation(new Date('2024-10-07T00:00:00Z'))
    expect(anchorWeekH.currentWeek.weekLetter).toBe('H')
    expect(anchorWeekH.nextWeek.weekLetter).toBe('A')

    const nextMondayWeekA = getDuviriCircuitRotation(new Date('2024-10-14T00:00:00Z'))
    expect(nextMondayWeekA.currentWeek.weekLetter).toBe('A')
  })

  it('normalizes EN and ZH element names cleanly', () => {
    expect(resolveElementKey('病毒 Viral')).toBe('viral')
    expect(resolveElementKey('輻射 Radiation')).toBe('radiation')
    expect(resolveElementKey('Corrosive')).toBe('corrosive')
    expect(resolveElementKey('切割 Slash')).toBe('slash')
  })
})

describe('Relic Odds Calculator', () => {
  it('computes exact Radiant & Radshare probabilities', () => {
    const soloRad = calcRelicRunOdds({ rarity: 'Rare', refinement: 'Radiant', squadSize: 1, runs: 1 })
    expect(soloRad.perRunChance).toBeCloseTo(0.10, 4)

    const radshare = calcRelicRunOdds({ rarity: 'Rare', refinement: 'Radiant', squadSize: 4, runs: 4 })
    expect(radshare.perRunChance).toBeCloseTo(0.3439, 4)
    expect(radshare.runsFor90Percent).toBe(6)
    expect(radshare.totalTraces).toBe(400)
  })
})

describe('Market Snapshot Integrity', () => {
  it('contains valid Prime sets and item prices from warframe.market', () => {
    const snap = marketData as unknown as MarketSnapshot
    expect(snap.source).toBe('warframe.market')
    expect(snap.primeSets.length).toBeGreaterThan(10)
    expect(Object.keys(snap.items).length).toBeGreaterThan(40)
    for (const ps of snap.primeSets) {
      expect(ps.avgPlat).toBeGreaterThan(0)
      expect(ps.ducatsPerPlat).toBeGreaterThan(0)
    }

    const arcaneIds = CATALOG_ARCANES.map((a) => a.id)
    expect(new Set(arcaneIds).size).toBe(arcaneIds.length)

    const est = estimateBuildMarketCost({
      itemId: 'revenant-prime',
      modIds: ['blind-rage', 'blind-rage', 'primed-continuity', 'rolling-guard'],
      arcaneIds: ['molt-augmented'],
      snapshot: snap,
    })
    expect(est.primeSetPlat).toBeGreaterThan(0)
    expect(est.modsPlat).toBeGreaterThan(0)
    expect(est.arcanesPlat).toBeGreaterThan(0)
    expect(est.pricedItems).toHaveLength(5) // deduplicated blind-rage
    expect(est.totalPlat).toBe(est.primeSetPlat + est.modsPlat + est.arcanesPlat)
  })

  it('computes 60% Valence Fusion steps and fodder counts accurately', () => {
    expect(fuseOnce(52.8, 25)).toBe(60)
    expect(fuseOnce(25, 25)).toBe(27.5)

    const oneShotPlan = calculateValenceFusionPlan(35, [53])
    expect(oneShotPlan.startingHighest).toBe(53)
    expect(oneShotPlan.currentResult).toBe(60)
    expect(oneShotPlan.isMaxed).toBe(true)
    expect(oneShotPlan.steps).toHaveLength(1)
    expect(oneShotPlan.extraFodderNeededFor60).toBe(0)

    const worstCase25 = calculateValenceFusionPlan(25, [])
    expect(worstCase25.isMaxed).toBe(false)
    expect(worstCase25.extraFodderNeededFor60).toBe(9)
  })
})

describe('Share & Sync Codecs', () => {
  it('round-trips build share URL parameter', () => {
    const encoded = encodeBuildToParam({
      name: 'My Torid SP',
      itemId: 'torid',
      itemKind: 'weapon',
      hasPotato: true,
      auraOrStanceId: null,
      exilusId: 'sinister-reach',
      slotModIds: ['galvanized-chamber', 'critical-delay', null, null, null, null, null, null],
      slotPolarities: ['madurai', 'madurai', null, null, null, null, null, null],
      arcaneIds: ['primary-merciless'],
      maxStacks: true,
      riven: { enabled: true, stats: [{ key: 'critChance', percent: 150 }] },
      archonShards: [{ color: 'crimson', bonusId: 'str', tauforged: true }],
      incarnonChoices: { '2': 'torid-e2-mayhem', '4': 'torid-e4-edge' },
    })
    const decoded = decodeBuildFromParam(encoded)
    expect(decoded).not.toBeNull()
    expect(decoded?.itemId).toBe('torid')
    expect(decoded?.hasPotato).toBe(true)
    expect(decoded?.slotModIds[0]).toBe('galvanized-chamber')
    expect(decoded?.arcaneIds).toEqual(['primary-merciless'])
    expect(decoded?.maxStacks).toBe(true)
    expect(decoded?.riven?.enabled).toBe(true)
    expect(decoded?.archonShards?.[0]?.tauforged).toBe(true)
    expect(decoded?.incarnonChoices).toEqual({ '2': 'torid-e2-mayhem', '4': 'torid-e4-edge' })
  })

  it('encodes, decodes, and merges user sync payloads cleanly', () => {
    const current: UserSyncState = {
      v: 1,
      lang: 'zh',
      theme: 'dark',
      playerFilter: { stage: 'early', party: 'solo', hasLootFrame: false },
      farmingList: [
        { id: 'orokin-cell', nameZh: '奧羅金電池', nameEn: 'Orokin Cell', current: 5, target: 20, done: false },
      ],
      bookmarkedIds: ['eidolon-trio'],
      completedRoadmapIds: ['rm-rhino-xoris'],
      savedBuilds: [],
      masteryMap: {
        'warframe:revenant-prime': 'owned',
        'weapon:torid': 'wish',
      },
    }
    const { code } = encodeSyncPayload(current)
    const parsed = decodeSyncPayload(code)
    expect(parsed).not.toBeNull()
    expect(parsed?.masteryMap?.['warframe:revenant-prime']).toBe('owned')

    const incoming: UserSyncState = {
      ...current,
      farmingList: [
        { id: 'orokin-cell', nameZh: '奧羅金電池', nameEn: 'Orokin Cell', current: 12, target: 20, done: false },
        { id: 'argon-crystal', nameZh: '氬結晶', nameEn: 'Argon Crystal', current: 1, target: 4, done: false },
      ],
      bookmarkedIds: ['profit-taker'],
      masteryMap: {
        'warframe:revenant-prime': 'mastered',
        'weapon:torid': 'wish',
        'weapon:laetum': 'owned',
      },
    }
    const merged = mergeUserData(current, incoming, 'merge')
    expect(merged.farmingList).toHaveLength(2)
    expect(merged.farmingList.find((i) => i.id === 'orokin-cell')?.current).toBe(12)
    expect(merged.bookmarkedIds).toEqual(['eidolon-trio', 'profit-taker'])
    expect(merged.masteryMap?.['warframe:revenant-prime']).toBe('mastered')
    expect(merged.masteryMap?.['weapon:laetum']).toBe('owned')
  })

  it('gracefully trims oversized QR sync payloads below QR_SAFE_CHAR_LIMIT', () => {
    const hugeMastery: Record<string, 'mastered'> = {}
    for (const wf of warframes) hugeMastery[`warframe:${wf.id}`] = 'mastered'
    for (const wp of weapons.slice(0, 400)) hugeMastery[`weapon:${wp.id}`] = 'mastered'

    const hugeBuilds = Array.from({ length: 12 }, (_, idx) => ({
      id: `b-${idx}`,
      name: `Custom Long Build Name ${idx} With Extra Detail`,
      itemId: 'revenant-prime',
      itemKind: 'warframe' as const,
      hasPotato: true,
      auraOrStanceId: 'growing-power',
      exilusId: 'sure-footed',
      slotModIds: ['blind-rage', 'transient-fortitude', 'primed-continuity', 'narrow-minded', 'primed-flow', 'rolling-guard', 'equilibrium', 'augur-secrets'],
      slotPolarities: ['madurai', 'madurai', 'madurai', 'vazarin', 'naramon', 'vazarin', null, null] as any,
      updatedAt: Date.now() + idx,
    }))

    const trimmed = encodeSyncPayload(
      {
        v: 1,
        lang: 'zh',
        theme: 'dark',
        playerFilter: { stage: 'steel_path', party: 'squad', hasLootFrame: true },
        farmingList: [],
        bookmarkedIds: [],
        completedRoadmapIds: [],
        savedBuilds: hugeBuilds,
        masteryMap: hugeMastery,
      },
      true
    )

    expect(trimmed.trimmedBuilds).toBe(true)
    expect(trimmed.code.length).toBeLessThanOrEqual(QR_SAFE_CHAR_LIMIT)
  })
})

describe('v2.6 Visual, Mod Rank, Auto-Forma & Time Helpers', () => {
  it('scales mod drain & effects with applyModRank and computes Auto-Forma suggestions', () => {
    const blindRage = mods.find((m) => m.id === 'blind-rage')!
    const r5BlindRage = applyModRank(blindRage, 5)
    expect(r5BlindRage.maxDrain).toBe(blindRage.maxDrain - 5)
    expect(r5BlindRage.effects.abilityStrength!).toBeLessThan(blindRage.effects.abilityStrength!)

    // Build exceeding base 60 capacity with no polarities
    const heavyMods = [
      'blind-rage',
      'transient-fortitude',
      'primed-continuity',
      'narrow-minded',
      'primed-flow',
      'umbral-intensify',
      'adaptation',
      'equilibrium',
    ].map((id) => mods.find((m) => m.id === id)!)

    const suggestion = suggestMinimumForma({
      maxRank: 30,
      hasPotato: true,
      innatePolarities: [],
      innateAuraPolarity: null,
      auraPolarity: null,
      auraMod: null,
      exilusMod: null,
      slotPolarities: Array(8).fill(null),
      slotMods: heavyMods,
    })
    expect(suggestion.extraFormaNeeded).toBeGreaterThan(0)
    expect(suggestion.canFit).toBe(true)
    expect(suggestion.projectedRemaining).toBeGreaterThanOrEqual(0)
  })

  it('simulates multi-slot elemental ordering with innate #9 element and time helpers', () => {
    const viralHeat = simulateElementOrder(['toxin', 'cold'], 'heat')
    expect(viralHeat.map((e) => e.id)).toEqual(['viral', 'heat'])

    const radToxin = simulateElementOrder(['heat', 'electricity', 'toxin'], null)
    expect(radToxin.map((e) => e.id)).toEqual(['radiation', 'toxin'])

    const argon = getArgonDecayCountdown(new Date('2026-12-18T22:30:00Z'))
    expect(argon.hours).toBe(1)
    expect(argon.minutes).toBe(30)
    expect(argon.isUrgent).toBe(true)

    expect(parseCycleProgress('25:00', 50)).toBe(50)
    expect(parseCycleProgress('1h 00m', 120)).toBe(50)
    expect(parseCycleProgress('--:--', 50)).toBeNull()
  })

  it('parses deep links, builds clean query strings, and resolves bilingual SEO metadata', () => {
    const defaultMeta = resolvePageSeoMeta({
      lang: 'zh',
      activeTab: 'hub',
      guidesSubTab: 'resources',
      buildsMode: 'curated',
      toolsSubTab: 'elements',
      myTennoSubTab: 'overview',
      focusedId: null,
    })
    expect(defaultMeta.canonicalUrl).toBe(SITE_BASE_URL)
    expect(defaultMeta.htmlLang).toBe('zh-Hant')

    const parsed = parseInitialRouteFromSearch('?tab=guides&sub=bosses&focus=eidolon-trio&lang=en')
    expect(parsed).toEqual({
      lang: 'en',
      activeTab: 'guides',
      guidesSubTab: 'bosses',
      focusedId: 'eidolon-trio',
    })

    const state = {
      lang: 'en' as const,
      activeTab: 'guides' as const,
      guidesSubTab: 'bosses' as const,
      buildsMode: 'curated' as const,
      toolsSubTab: 'elements' as const,
      myTennoSubTab: 'overview' as const,
      focusedId: 'eidolon-trio',
    }
    expect(buildRouteQueryString(state)).toBe('?tab=guides&sub=bosses&focus=eidolon-trio&lang=en')
    const bossMeta = resolvePageSeoMeta(state)
    expect(bossMeta.htmlLang).toBe('en')
    expect(bossMeta.title).toContain('Boss Tactical Guides')
    expect(bossMeta.title).toContain('Eidolon Trio')

    const invalid = parseInitialRouteFromSearch('?tab=evil&focus=<script>&lang=fr')
    expect(invalid).toEqual({})
  })
})
