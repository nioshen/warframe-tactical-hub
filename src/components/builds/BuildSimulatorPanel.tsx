import { useEffect, useMemo, useState } from 'react'
import {
  ArrowLeftRight,
  Check,
  ClipboardPaste,
  Coins,
  Flame,
  Pin,
  PinOff,
  Plus,
  RotateCcw,
  Save,
  Search,
  Share2,
  ShieldOff,
  SlidersHorizontal,
  Sparkles,
  Target,
  Trash2,
  Zap,
} from 'lucide-react'
import { CATALOG_ARCANES } from '../../data/curated/arcanes'
import { getIncarnonProfile } from '../../data/curated/incarnons'
import { getShardColorMeta } from '../../data/curated/shards'
import { useAppStore } from '../../hooks/useAppStore'
import { useMarketPrices } from '../../hooks/useMarketPrices'
import { UI_STRINGS, pickText } from '../../i18n/translations'
import type {
  CatalogArcane,
  CatalogMod,
  CatalogWarframe,
  CatalogWeapon,
  CombatTargetId,
  CustomRivenConfig,
  EquippedArchonShard,
  Polarity,
} from '../../types/warframe'
import type { ParsedCommunityBuild } from '../../utils/buildImporter'
import { estimateBuildMarketCost } from '../../utils/marketCost'
import { encodeBuildToParam } from '../../utils/shareCodec'
import {
  CYCLABLE_POLARITIES,
  calculateCapacity,
  calculateTargetDps,
  calculateWarframeStats,
  calculateWeaponStats,
  getCritTierMeta,
  type ModdedWarframeStats,
  type ModdedWeaponStats,
  type TargetDpsResult,
} from '../../utils/simulator'
import { ModalDialog } from '../common/ModalDialog'
import {
  ElementIcon,
  GearThumbnail,
  PolarityGlyph,
  getModRarityAccentClass,
} from '../common/WarframeIcons'
import { BuildImportModal } from './BuildImportModal'
import { ModPickerDialog } from './ModPickerDialog'
import { ArchonShardModal, RivenEditorModal } from './RivenAndShardModals'

export function BuildSimulatorPanel() {
  const { lang, simulatorDraft, setSimulatorDraft, saveCustomBuild } = useAppStore()
  const { snapshot: marketSnapshot } = useMarketPrices()

  const [warframes, setWarframes] = useState<CatalogWarframe[]>([])
  const [weapons, setWeapons] = useState<CatalogWeapon[]>([])
  const [mods, setMods] = useState<CatalogMod[]>([])
  const [catalogLoaded, setCatalogLoaded] = useState(false)

  // Build state
  const [itemKind, setItemKind] = useState<'warframe' | 'weapon'>('warframe')
  const [itemId, setItemId] = useState<string>('revenant-prime')
  const [buildName, setBuildName] = useState<string>('Custom Build')
  const [hasPotato, setHasPotato] = useState<boolean>(true)
  const [auraOrStanceId, setAuraOrStanceId] = useState<string | null>('growing-power')
  const [auraPolOverride, setAuraPolOverride] = useState<Polarity | null>('madurai')
  const [exilusId, setExilusId] = useState<string | null>(null)
  const [slotModIds, setSlotModIds] = useState<(string | null)[]>(Array(8).fill(null))
  const [slotPolarities, setSlotPolarities] = useState<(Polarity | null)[]>(Array(8).fill(null))
  const [arcaneIds, setArcaneIds] = useState<(string | null)[]>([null, null])
  const [maxStacks, setMaxStacks] = useState<boolean>(true)
  const [riven, setRiven] = useState<CustomRivenConfig>({ enabled: false, stats: [] })
  const [archonShards, setArchonShards] = useState<(EquippedArchonShard | null)[]>(Array(5).fill(null))
  const [incarnonChoices, setIncarnonChoices] = useState<Record<string, string>>({})
  const [swapMode, setSwapMode] = useState(false)
  const [swapSourceIdx, setSwapSourceIdx] = useState<number | null>(null)

  // Dialog states
  const [itemPickerOpen, setItemPickerOpen] = useState(false)
  const [itemPickerSearch, setItemPickerSearch] = useState('')
  const [itemPickerFilter, setItemPickerFilter] = useState<'warframe' | 'Primary' | 'Secondary' | 'Melee'>('warframe')
  const [modPickerTarget, setModPickerTarget] = useState<
    { type: 'aura' | 'stance' | 'exilus' } | { type: 'normal'; index: number } | null
  >(null)
  const [arcanePickerSlot, setArcanePickerSlot] = useState<number | null>(null)
  const [rivenEditorOpen, setRivenEditorOpen] = useState(false)
  const [shardPickerSlot, setShardPickerSlot] = useState<number | null>(null)
  const [importModalOpen, setImportModalOpen] = useState(false)

  const [combatTarget, setCombatTarget] = useState<CombatTargetId>('dummy')
  const [fullArmorStrip, setFullArmorStrip] = useState(false)
  const [pinnedBaseline, setPinnedBaseline] = useState<{
    itemId: string
    warframeStats?: ModdedWarframeStats
    weaponStats?: ModdedWeaponStats
    targetDps?: TargetDpsResult
  } | null>(null)

  const [copiedShare, setCopiedShare] = useState(false)
  const [savedNotice, setSavedNotice] = useState(false)

  useEffect(() => {
    Promise.all([
      import('../../data/generated/warframes.json'),
      import('../../data/generated/weapons.json'),
      import('../../data/generated/mods.json'),
    ]).then(([wf, wp, md]) => {
      setWarframes(wf.default as unknown as CatalogWarframe[])
      setWeapons(wp.default as unknown as CatalogWeapon[])
      setMods(md.default as unknown as CatalogMod[])
      setCatalogLoaded(true)
    })
  }, [])

  const modMap = useMemo(() => {
    const m = new Map<string, CatalogMod>()
    for (const item of mods) m.set(item.id, item)
    return m
  }, [mods])

  // Apply incoming preset/shared draft once catalog is loaded
  useEffect(() => {
    if (!catalogLoaded || !simulatorDraft) return
    setItemKind(simulatorDraft.itemKind)
    setItemId(simulatorDraft.itemId)
    setBuildName(simulatorDraft.name)
    setHasPotato(simulatorDraft.hasPotato)
    setAuraOrStanceId(simulatorDraft.auraOrStanceId)
    setExilusId(simulatorDraft.exilusId)
    setArcaneIds(
      simulatorDraft.arcaneIds && simulatorDraft.arcaneIds.length > 0
        ? simulatorDraft.arcaneIds
        : simulatorDraft.itemKind === 'warframe'
          ? [null, null]
          : [null]
    )
    if (typeof simulatorDraft.maxStacks === 'boolean') {
      setMaxStacks(simulatorDraft.maxStacks)
    }
    setRiven(simulatorDraft.riven ?? { enabled: false, stats: [] })
    setArchonShards(
      simulatorDraft.archonShards && simulatorDraft.archonShards.length === 5
        ? simulatorDraft.archonShards
        : Array(5).fill(null)
    )
    const draftIncarnon = simulatorDraft.itemKind === 'weapon'
      ? (simulatorDraft.incarnonChoices ?? getIncarnonProfile(simulatorDraft.itemId)?.defaultSelections ?? {})
      : {}
    setIncarnonChoices(draftIncarnon)
    setSwapMode(false)
    setSwapSourceIdx(null)
    setPinnedBaseline(null)

    if (simulatorDraft.slotPolarities.some(Boolean)) {
      setSlotModIds(simulatorDraft.slotModIds)
      setSlotPolarities(simulatorDraft.slotPolarities)
    } else if (simulatorDraft.itemKind === 'weapon') {
      // Preserve exact weapon mod order so elemental slot combination stays faithful
      const wp = weapons.find((w) => w.id === simulatorDraft.itemId)
      const innate = wp?.polarities ?? []
      setSlotModIds(simulatorDraft.slotModIds)
      setSlotPolarities(Array.from({ length: 8 }, (_, idx) => innate[idx] ?? null))
      setAuraPolOverride(wp?.stancePolarity ?? null)
    } else {
      // Seed innate polarities and align warframe preset mods to matching polarity slots first
      const item = warframes.find((w) => w.id === simulatorDraft.itemId)
      const innate = item?.polarities ?? []
      const seededPols: (Polarity | null)[] = Array.from({ length: 8 }, (_, idx) => innate[idx] ?? null)
      const arranged: (string | null)[] = Array(8).fill(null)
      const modsToPlace = simulatorDraft.slotModIds
        .filter((id): id is string => Boolean(id))
        .sort((a, b) => (modMap.get(b)?.maxDrain ?? 0) - (modMap.get(a)?.maxDrain ?? 0))

      const leftover: string[] = []
      for (const mId of modsToPlace) {
        const modPol = modMap.get(mId)?.polarity
        const matchIdx = seededPols.findIndex((p, idx) => !arranged[idx] && p !== null && p === modPol)
        if (matchIdx >= 0) {
          arranged[matchIdx] = mId
        } else {
          leftover.push(mId)
        }
      }
      for (const mId of leftover) {
        const emptyIdx = seededPols.findIndex((p, idx) => !arranged[idx] && p === null)
        if (emptyIdx >= 0) {
          arranged[emptyIdx] = mId
        } else {
          const anyIdx = arranged.findIndex((m) => m === null)
          if (anyIdx >= 0) arranged[anyIdx] = mId
        }
      }

      setSlotModIds(arranged)
      setSlotPolarities(seededPols)
      if (simulatorDraft.itemKind === 'warframe') {
        setAuraPolOverride((item as CatalogWarframe | undefined)?.auraPolarity ?? null)
      } else {
        setAuraPolOverride((item as CatalogWeapon | undefined)?.stancePolarity ?? null)
      }
    }
    setSimulatorDraft(null)
  }, [catalogLoaded, simulatorDraft, warframes, weapons, modMap, setSimulatorDraft])

  const selectedWarframe = useMemo(
    () => (itemKind === 'warframe' ? warframes.find((w) => w.id === itemId) ?? warframes[0] : undefined),
    [itemKind, itemId, warframes]
  )
  const selectedWeapon = useMemo(
    () => (itemKind === 'weapon' ? weapons.find((w) => w.id === itemId) ?? weapons[0] : undefined),
    [itemKind, itemId, weapons]
  )

  const selectNewItem = (kind: 'warframe' | 'weapon', id: string) => {
    setItemKind(kind)
    setItemId(id)
    setAuraOrStanceId(null)
    setExilusId(null)
    setSlotModIds(Array(8).fill(null))
    setArcaneIds(kind === 'warframe' ? [null, null] : [null])
    setRiven({ enabled: false, stats: [] })
    setArchonShards(Array(5).fill(null))
    setIncarnonChoices(kind === 'weapon' ? (getIncarnonProfile(id)?.defaultSelections ?? {}) : {})
    setSwapMode(false)
    setSwapSourceIdx(null)
    setPinnedBaseline(null)

    if (kind === 'warframe') {
      const wf = warframes.find((w) => w.id === id)
      setBuildName(`${wf ? (lang === 'zh' ? wf.nameZh : wf.nameEn) : id} Build`)
      setAuraPolOverride(wf?.auraPolarity ?? null)
      setSlotPolarities(Array.from({ length: 8 }, (_, idx) => wf?.polarities[idx] ?? null))
    } else {
      const wp = weapons.find((w) => w.id === id)
      setBuildName(`${wp ? (lang === 'zh' ? wp.nameZh : wp.nameEn) : id} Build`)
      setAuraPolOverride(wp?.stancePolarity ?? null)
      setSlotPolarities(Array.from({ length: 8 }, (_, idx) => wp?.polarities[idx] ?? null))
    }
    setItemPickerOpen(false)
  }

  const equippedMods = useMemo(
    () => slotModIds.map((id) => (id ? modMap.get(id) ?? null : null)),
    [slotModIds, modMap]
  )
  const auraOrStanceMod = auraOrStanceId ? modMap.get(auraOrStanceId) ?? null : null
  const exilusMod = exilusId ? modMap.get(exilusId) ?? null : null

  const capacity = useMemo(() => {
    const maxRank = selectedWeapon ? selectedWeapon.maxRank : 30
    const innatePols = selectedWarframe?.polarities ?? selectedWeapon?.polarities ?? []
    const innateAuraPol =
      itemKind === 'warframe'
        ? selectedWarframe?.auraPolarity ?? null
        : selectedWeapon?.stancePolarity ?? null

    return calculateCapacity({
      maxRank,
      hasPotato,
      innatePolarities: innatePols,
      innateAuraPolarity: innateAuraPol,
      auraPolarity: auraPolOverride,
      auraMod: auraOrStanceMod,
      exilusMod,
      slotPolarities,
      slotMods: equippedMods,
    })
  }, [
    selectedWarframe,
    selectedWeapon,
    itemKind,
    hasPotato,
    auraPolOverride,
    auraOrStanceMod,
    exilusMod,
    slotPolarities,
    equippedMods,
  ])

  const allStatsMods = useMemo(
    () => [...equippedMods, exilusMod, auraOrStanceMod].filter(Boolean) as CatalogMod[],
    [auraOrStanceMod, exilusMod, equippedMods]
  )

  const equippedArcanes = useMemo(
    () =>
      arcaneIds
        .map((id) => (id ? CATALOG_ARCANES.find((a) => a.id === id) ?? null : null))
        .filter(Boolean) as CatalogArcane[],
    [arcaneIds]
  )

  const wfBaseStats = useMemo(
    () => (selectedWarframe ? calculateWarframeStats(selectedWarframe, []) : null),
    [selectedWarframe]
  )
  const wfModdedStats = useMemo(
    () =>
      selectedWarframe
        ? calculateWarframeStats(selectedWarframe, allStatsMods, {
            arcanes: equippedArcanes,
            maxStacks,
            archonShards,
          })
        : null,
    [selectedWarframe, allStatsMods, equippedArcanes, maxStacks, archonShards]
  )

  const activeIncarnonProfile = useMemo(
    () => (itemKind === 'weapon' && selectedWeapon ? getIncarnonProfile(selectedWeapon.id) : undefined),
    [itemKind, selectedWeapon]
  )

  const wpBaseStats = useMemo(
    () => (selectedWeapon ? calculateWeaponStats(selectedWeapon, []) : null),
    [selectedWeapon]
  )
  const wpModdedStats = useMemo(
    () =>
      selectedWeapon
        ? calculateWeaponStats(selectedWeapon, allStatsMods, {
            arcanes: equippedArcanes,
            maxStacks,
            riven,
            incarnonChoices: activeIncarnonProfile ? incarnonChoices : undefined,
          })
        : null,
    [selectedWeapon, allStatsMods, equippedArcanes, maxStacks, riven, activeIncarnonProfile, incarnonChoices]
  )

  const critTierMeta = useMemo(
    () => (wpModdedStats ? getCritTierMeta(wpModdedStats.critChance) : null),
    [wpModdedStats]
  )

  const targetDpsResult = useMemo(
    () =>
      wpModdedStats
        ? calculateTargetDps(wpModdedStats, combatTarget, { maxStacks, fullArmorStrip })
        : null,
    [wpModdedStats, combatTarget, maxStacks, fullArmorStrip]
  )

  const buildMarketCost = useMemo(
    () =>
      estimateBuildMarketCost({
        itemId,
        modIds: [auraOrStanceId, exilusId, ...slotModIds],
        arcaneIds,
        snapshot: marketSnapshot,
      }),
    [itemId, auraOrStanceId, exilusId, slotModIds, arcaneIds, marketSnapshot]
  )

  const applyImportedBuild = (parsed: ParsedCommunityBuild) => {
    if (parsed.itemId) {
      setItemKind(parsed.itemKind)
      setItemId(parsed.itemId)
      if (parsed.itemKind === 'warframe') {
        const wf = warframes.find((w) => w.id === parsed.itemId)
        setBuildName(`${wf ? (lang === 'zh' ? wf.nameZh : wf.nameEn) : parsed.itemId} (Imported)`)
        setAuraPolOverride(wf?.auraPolarity ?? null)
        setSlotPolarities(Array.from({ length: 8 }, (_, idx) => wf?.polarities[idx] ?? null))
        setIncarnonChoices({})
      } else {
        const wp = weapons.find((w) => w.id === parsed.itemId)
        setBuildName(`${wp ? (lang === 'zh' ? wp.nameZh : wp.nameEn) : parsed.itemId} (Imported)`)
        setAuraPolOverride(wp?.stancePolarity ?? null)
        setSlotPolarities(Array.from({ length: 8 }, (_, idx) => wp?.polarities[idx] ?? null))
        setIncarnonChoices(getIncarnonProfile(parsed.itemId)?.defaultSelections ?? {})
      }
    }
    setHasPotato(true)
    setAuraOrStanceId(parsed.auraOrStanceId)
    setExilusId(parsed.exilusId)
    setSlotModIds(parsed.slotModIds)
    setArcaneIds(parsed.arcaneIds)
    setRiven({ enabled: false, stats: [] })
    setArchonShards(Array(5).fill(null))
  }

  const handleSlotTap = (idx: number) => {
    if (!swapMode) {
      setModPickerTarget({ type: 'normal', index: idx })
      return
    }
    if (swapSourceIdx === null) {
      setSwapSourceIdx(idx)
      return
    }
    if (swapSourceIdx === idx) {
      setSwapSourceIdx(null)
      return
    }
    const src = swapSourceIdx
    setSlotModIds((prev) => {
      const next = [...prev]
      const tmp = next[src]
      next[src] = next[idx]
      next[idx] = tmp
      return next
    })
    setSwapSourceIdx(null)
  }

  const cyclePolarity = (index: number) => {
    setSlotPolarities((prev) =>
      prev.map((p, idx) => {
        if (idx !== index) return p
        const pos = CYCLABLE_POLARITIES.indexOf(p)
        return CYCLABLE_POLARITIES[(pos + 1) % CYCLABLE_POLARITIES.length]
      })
    )
  }

  const handleShareUrl = async () => {
    const param = encodeBuildToParam({
      name: buildName,
      itemId,
      itemKind,
      hasPotato,
      auraOrStanceId,
      auraPolarityOverride: auraPolOverride,
      exilusId,
      slotModIds,
      slotPolarities,
      arcaneIds,
      maxStacks,
      riven: riven.enabled ? riven : null,
      archonShards: itemKind === 'warframe' ? archonShards : undefined,
      incarnonChoices:
        itemKind === 'weapon' && activeIncarnonProfile ? incarnonChoices : undefined,
    })
    const url = `${window.location.origin}${window.location.pathname}?build=${param}`
    try {
      await navigator.clipboard.writeText(url)
    } catch {}
    setCopiedShare(true)
    window.setTimeout(() => setCopiedShare(false), 2000)
  }

  const handleSaveBuild = () => {
    saveCustomBuild({
      name: buildName || (selectedWarframe?.nameEn ?? selectedWeapon?.nameEn ?? 'Build'),
      itemId,
      itemKind,
      hasPotato,
      auraOrStanceId,
      auraPolarityOverride: auraPolOverride,
      exilusId,
      slotModIds,
      slotPolarities,
      arcaneIds,
      maxStacks,
      riven: riven.enabled ? riven : null,
      archonShards: itemKind === 'warframe' ? archonShards : undefined,
      incarnonChoices:
        itemKind === 'weapon' && activeIncarnonProfile ? incarnonChoices : undefined,
    })
    setSavedNotice(true)
    window.setTimeout(() => setSavedNotice(false), 2000)
  }

  const pickerItems = useMemo(() => {
    const q = itemPickerSearch.trim().toLowerCase()
    if (itemPickerFilter === 'warframe') {
      return warframes
        .filter((w) => !q || [w.nameZh, w.nameEn, ...w.aliases].join(' ').toLowerCase().includes(q))
        .slice(0, 60)
    }
    return weapons
      .filter((w) => w.category === itemPickerFilter)
      .filter((w) => !q || [w.nameZh, w.nameEn, ...w.aliases].join(' ').toLowerCase().includes(q))
      .slice(0, 60)
  }, [itemPickerFilter, itemPickerSearch, warframes, weapons])

  if (!catalogLoaded) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-ink-muted">
        {lang === 'zh' ? '正在載入 Warframe 全圖鑑模擬器資料庫...' : 'Loading full Warframe catalog...'}
      </div>
    )
  }

  const showAuraOrStance = itemKind === 'warframe' || selectedWeapon?.category === 'Melee'
  const activeItemNameZh = selectedWarframe?.nameZh ?? selectedWeapon?.nameZh ?? itemId
  const activeItemNameEn = selectedWarframe?.nameEn ?? selectedWeapon?.nameEn ?? itemId

  return (
    <div className="space-y-4">
      {/* Top Bar: Equipment Selector + Actions */}
      <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setItemPickerOpen(true)}
            className="inline-flex items-center gap-2.5 rounded-xl border border-orokin/50 bg-surface px-3.5 py-2 text-left hover:border-orokin"
          >
            <GearThumbnail
              imageName={itemKind === 'warframe' ? selectedWarframe?.imageName : selectedWeapon?.imageName}
              category={itemKind === 'warframe' ? 'warframe' : selectedWeapon?.category ?? 'Primary'}
              sizeClass="h-9 w-9"
            />
            <div>
              <div className="text-[11px] font-semibold uppercase text-orokin">
                {itemKind === 'warframe'
                  ? (lang === 'zh' ? '切換戰甲' : 'Change Warframe')
                  : `${selectedWeapon?.category ?? ''} · ${lang === 'zh' ? '切換武器' : 'Change Weapon'}`}
              </div>
              <div className="text-sm font-bold text-ink">
                {lang === 'zh' ? activeItemNameZh : activeItemNameEn}{' '}
                {activeItemNameZh !== activeItemNameEn && (
                  <span className="text-xs font-normal text-ink-muted">
                    ({lang === 'zh' ? activeItemNameEn : activeItemNameZh})
                  </span>
                )}
              </div>
            </div>
            <Search className="h-4 w-4 text-orokin" aria-hidden="true" />
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {/* Group 1: Loadout Multipliers */}
            <div className="inline-flex flex-wrap items-center gap-1.5 rounded-xl border border-border/70 bg-surface/60 p-1">
              <button
                type="button"
                onClick={() => setHasPotato((p) => !p)}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  hasPotato
                    ? 'bg-orokin/15 text-orokin-bright'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {itemKind === 'warframe'
                    ? (lang === 'zh' ? '反應爐 x2' : 'Reactor 2x')
                    : (lang === 'zh' ? '催化劑 x2' : 'Catalyst 2x')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setMaxStacks((m) => !m)}
                title={
                  lang === 'zh'
                    ? '開啟後計入鍍金卡、連擊卡與賦能滿層增益'
                    : 'Include Galvanized, Combo, and Arcane max-stack bonuses'
                }
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  maxStacks
                    ? 'bg-void/15 text-void'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{lang === 'zh' ? '實戰滿層' : 'Max Stacks'}</span>
              </button>
            </div>

            {/* Group 2: Slot Utilities */}
            <div className="inline-flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setSwapMode((s) => !s)
                  setSwapSourceIdx(null)
                }}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold ${
                  swapMode
                    ? 'border-orokin bg-orokin text-on-orokin'
                    : 'border-border bg-surface text-ink-muted hover:text-ink'
                }`}
              >
                <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {swapMode
                    ? (swapSourceIdx !== null
                        ? (lang === 'zh' ? `點第2張 (槽${swapSourceIdx + 1})` : `Tap 2nd (#${swapSourceIdx + 1})`)
                        : (lang === 'zh' ? '選2個槽位...' : 'Select 2 slots...'))
                    : (lang === 'zh' ? '交換槽位' : 'Swap')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setImportModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-orokin/50 bg-orokin/10 px-3 py-2 text-xs font-semibold text-orokin-bright hover:bg-orokin/20"
              >
                <ClipboardPaste className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{lang === 'zh' ? '匯入配卡' : 'Import'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuraOrStanceId(null)
                  setExilusId(null)
                  setSlotModIds(Array(8).fill(null))
                  setArcaneIds(itemKind === 'warframe' ? [null, null] : [null])
                  setRiven({ enabled: false, stats: [] })
                  setArchonShards(Array(5).fill(null))
                  setIncarnonChoices(
                    itemKind === 'weapon' ? (getIncarnonProfile(itemId)?.defaultSelections ?? {}) : {}
                  )
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-border bg-surface px-3 py-2 text-xs text-ink-muted hover:text-ink"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{lang === 'zh' ? '清空' : 'Clear'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Name + Capacity Bar */}
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <input
            type="text"
            value={buildName}
            onChange={(e) => setBuildName(e.target.value)}
            aria-label="Build Name"
            className="w-full sm:w-72 md:w-80 rounded-xl border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink focus:border-orokin focus:outline-none"
          />

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div>
              <span className="text-ink-muted">{lang === 'zh' ? '容量 ' : 'Capacity '}</span>
              <span
                className={`font-mono font-bold ${
                  capacity.isOverCapacity ? 'text-danger' : 'text-success'
                }`}
              >
                {capacity.remainingCapacity} / {capacity.maxCapacity}
              </span>
              <span className="ml-1 text-ink-muted">
                ({lang === 'zh' ? '已用' : 'used'} {capacity.usedCapacity})
              </span>
            </div>
            <div className="rounded-lg border border-border bg-surface px-2.5 py-1 font-mono text-orokin-bright">
              Forma: {capacity.formaUsed}
            </div>
          </div>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-surface">
          <div
            className={`h-full transition-all ${capacity.isOverCapacity ? 'bg-danger' : 'bg-orokin'}`}
            style={{
              width: `${Math.min(100, Math.round((capacity.usedCapacity / Math.max(1, capacity.maxCapacity)) * 100))}%`,
            }}
          />
        </div>
      </div>

      {/* Main Split: Mod Grid (Left) + Live Stats (Right) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Mod Slots */}
        <div className="lg:col-span-7 space-y-3">
          {/* Top Special Slots: Aura/Stance + Exilus */}
          <div className="grid grid-cols-2 gap-2.5">
            {showAuraOrStance && (
              <div className={`rounded-xl border border-border bg-card p-2.5 ${getModRarityAccentClass(auraOrStanceMod)}`}>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-orokin">
                    {itemKind === 'warframe' ? (lang === 'zh' ? '光環槽 Aura' : 'Aura') : (lang === 'zh' ? '架式槽 Stance' : 'Stance')}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-success">
                    <span>+{capacity.auraBonus}</span>
                    {auraPolOverride && <PolarityGlyph polarity={auraPolOverride} className="h-3 w-3" />}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setModPickerTarget({ type: itemKind === 'warframe' ? 'aura' : 'stance' })}
                  className="mt-1.5 flex w-full items-center justify-between rounded-lg border border-border/70 bg-surface px-2.5 py-2 text-left text-xs hover:border-orokin"
                >
                  <span className="truncate font-semibold text-ink">
                    {auraOrStanceMod
                      ? (lang === 'zh' ? auraOrStanceMod.nameZh : auraOrStanceMod.nameEn)
                      : (lang === 'zh' ? '點擊裝配...' : 'Tap to equip...')}
                  </span>
                  <Plus className="h-3.5 w-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
                </button>
              </div>
            )}

            <div className={`rounded-xl border border-border bg-card p-2.5 ${getModRarityAccentClass(exilusMod)}`}>
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-void">{lang === 'zh' ? '特殊功能槽 Exilus' : 'Exilus Slot'}</span>
                <span className="font-mono text-ink-muted">-{capacity.exilusDrain}</span>
              </div>
              <button
                type="button"
                onClick={() => setModPickerTarget({ type: 'exilus' })}
                className="mt-1.5 flex w-full items-center justify-between rounded-lg border border-border/70 bg-surface px-2.5 py-2 text-left text-xs hover:border-orokin"
              >
                <span className="truncate font-semibold text-ink">
                  {exilusMod
                    ? (lang === 'zh' ? exilusMod.nameZh : exilusMod.nameEn)
                    : (lang === 'zh' ? '點擊裝配...' : 'Tap to equip...')}
                </span>
                <Plus className="h-3.5 w-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* 8 Main Mod Slots */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {slotModIds.map((mId, idx) => {
              const mod = mId ? modMap.get(mId) : null
              const slotPol = slotPolarities[idx]
              const drain = capacity.slotDrains[idx]
              const isMatch = Boolean(mod && slotPol && (slotPol === 'universal' || mod.polarity === slotPol))
              const isMismatch = Boolean(mod && slotPol && slotPol !== 'universal' && mod.polarity !== slotPol)

              const isSwapSelected = swapMode && swapSourceIdx === idx

              return (
                <div
                  key={idx}
                  className={`flex flex-col justify-between rounded-xl border p-2.5 transition-colors ${getModRarityAccentClass(mod)} ${
                    isSwapSelected
                      ? 'border-void ring-2 ring-void bg-void/10'
                      : mod
                        ? 'border-orokin/50 bg-card'
                        : 'border-border/70 bg-card/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <button
                      type="button"
                      onClick={() => cyclePolarity(idx)}
                      title={lang === 'zh' ? '點擊切換槽位極化 (Forma)' : 'Cycle slot polarity (Forma)'}
                      className="inline-flex items-center justify-center rounded border border-border bg-surface px-1.5 py-0.5 text-ink hover:border-orokin"
                    >
                      <PolarityGlyph polarity={slotPol} className="h-3.5 w-3.5" />
                    </button>
                    <span
                      className={`font-mono text-xs font-bold ${
                        isMatch ? 'text-success' : isMismatch ? 'text-danger' : 'text-ink-muted'
                      }`}
                    >
                      {mod ? `-${drain}` : '—'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSlotTap(idx)}
                    className="mt-2 flex min-h-[48px] w-full flex-col justify-center rounded-lg border border-border/60 bg-surface/80 px-2 py-1.5 text-left hover:border-orokin"
                  >
                    {mod ? (
                      <>
                        <span className="truncate text-xs font-bold text-ink">
                          {lang === 'zh' ? mod.nameZh : mod.nameEn}
                        </span>
                        <span className="truncate text-[10px] text-ink-muted">
                          {mod.nameZh !== mod.nameEn ? (lang === 'zh' ? mod.nameEn : mod.nameZh) : (mod.statsTextEn[0] ?? '')}
                        </span>
                      </>
                    ) : (
                      <span className="flex items-center justify-center gap-1 text-[11px] text-ink-muted">
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{lang === 'zh' ? `槽位 ${idx + 1}` : `Slot ${idx + 1}`}</span>
                      </span>
                    )}
                  </button>
                </div>
              )
            })}
          </div>
          <p className="text-[11px] text-ink-muted">
            {lang === 'zh'
              ? '操作提示：點擊卡片開啟底部 Mod 選擇器；點擊左上角極性符號（○ / V / D / —）可進行 Forma 極化試算。系統將依槽位順序自動合成複合元素。'
              : 'Tip: Tap any card slot to pick a Mod; tap polarity symbol (○ / V / D / —) for Forma. Elements auto-combine in slot order.'}
          </p>

          {/* Arcane Slots + Custom Riven (for Weapons) */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {(itemKind === 'warframe' ? [0, 1] : [0]).map((slotIdx) => {
              const arcId = arcaneIds[slotIdx] ?? null
              const arc = arcId ? CATALOG_ARCANES.find((a) => a.id === arcId) : null
              return (
                <div key={slotIdx} className="rounded-xl border border-border bg-card p-2.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-void">
                      {lang === 'zh' ? `賦能槽 ${slotIdx + 1} (Arcane)` : `Arcane Slot ${slotIdx + 1}`}
                    </span>
                    {arc && (
                      <button
                        type="button"
                        onClick={() =>
                          setArcaneIds((prev) => prev.map((a, i) => (i === slotIdx ? null : a)))
                        }
                        aria-label="Remove Arcane"
                        className="text-ink-muted hover:text-danger"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setArcanePickerSlot(slotIdx)}
                    className="mt-1.5 flex w-full items-center justify-between rounded-lg border border-border/70 bg-surface px-2.5 py-2 text-left text-xs hover:border-orokin"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-ink">
                        {arc
                          ? pickText(arc.name, lang)
                          : (lang === 'zh' ? '點擊裝配賦能...' : 'Tap to equip Arcane...')}
                      </div>
                      {arc && (
                        <div className="truncate text-[10px] text-ink-muted">
                          {pickText(arc.maxRankDesc, lang)}
                        </div>
                      )}
                    </div>
                    <Plus className="ml-2 h-3.5 w-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
                  </button>
                </div>
              )
            })}

            {itemKind === 'weapon' && (
              <div className="rounded-xl border border-border bg-card p-2.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-purple-700 dark:text-purple-300">
                    {lang === 'zh' ? '自訂裂罅紫卡 (Custom Riven)' : 'Custom Riven Mod'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setRiven((prev) => ({ ...prev, enabled: !prev.enabled }))}
                    className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                      riven.enabled
                        ? 'bg-purple-500/20 text-purple-700 dark:text-purple-300'
                        : 'bg-surface text-ink-muted'
                    }`}
                  >
                    {riven.enabled ? 'ON' : 'OFF'}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setRivenEditorOpen(true)}
                  className="mt-1.5 flex w-full items-center justify-between rounded-lg border border-border/70 bg-surface px-2.5 py-2 text-left text-xs hover:border-orokin"
                >
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-ink">
                      {riven.enabled && riven.stats.length > 0
                        ? riven.stats.map((s) => `${s.percent > 0 ? '+' : ''}${s.percent}% ${s.key}`).join(' · ')
                        : (lang === 'zh' ? '點擊設定紫卡詞條...' : 'Tap to set Riven stats...')}
                    </div>
                  </div>
                  <SlidersHorizontal className="ml-2 h-3.5 w-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          {/* Incarnon Evolutions Panel (when supported weapon selected) */}
          {itemKind === 'weapon' && activeIncarnonProfile && (
            <div className="rounded-xl border border-orokin/40 bg-card p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="flex items-center gap-1.5 font-bold text-orokin-bright">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{lang === 'zh' ? '靈化進化階梯 (Incarnon Evolutions)' : 'Incarnon Evolutions'}</span>
                </span>
                <span className="text-[11px] text-ink-muted">
                  {lang === 'zh' ? '基礎數值優先加成（Mod 前計算）' : 'Applied to base stats before Mods'}
                </span>
              </div>
              <div className="space-y-2">
                {activeIncarnonProfile.tiers.map((tier) => {
                  const selectedOptId =
                    incarnonChoices[String(tier.tier)] ??
                    activeIncarnonProfile.defaultSelections[String(tier.tier)]
                  const activeOpt = tier.options.find((o) => o.id === selectedOptId) ?? tier.options[0]
                  return (
                    <div key={tier.tier} className="rounded-lg border border-border/60 bg-surface/60 p-2 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="text-[11px] font-bold text-void">
                          {pickText(tier.label, lang)}
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {tier.options.map((opt) => {
                            const isSelected = opt.id === selectedOptId
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() =>
                                  setIncarnonChoices((prev) => ({
                                    ...prev,
                                    [String(tier.tier)]: opt.id,
                                  }))
                                }
                                className={`rounded-lg border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                                  isSelected
                                    ? 'border-orokin bg-orokin text-on-orokin font-semibold'
                                    : 'border-border bg-card text-ink-muted hover:text-ink'
                                }`}
                              >
                                {pickText(opt.name, lang)}
                              </button>
                            )
                          })}
                        </div>
                      </div>
                      {activeOpt && (
                        <p className="text-[11px] text-ink-muted">{pickText(activeOpt.desc, lang)}</p>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* 5-Slot Archon Shards Bar (Warframe only) */}
          {itemKind === 'warframe' && (
            <div className="rounded-xl border border-border bg-card p-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-orokin-bright">
                  {lang === 'zh'
                    ? `執政官源力石 (${archonShards.filter(Boolean).length}/5)`
                    : `Archon Shards (${archonShards.filter(Boolean).length}/5)`}
                </span>
                <span className="text-[11px] text-ink-muted">
                  {lang === 'zh' ? '點擊槽位選色與 Tau 鑄造' : 'Tap any slot to equip'}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {archonShards.map((shard, sIdx) => {
                  const meta = shard ? getShardColorMeta(shard.color) : null
                  const bonus = meta?.bonuses.find((b) => b.id === shard?.bonusId)
                  const val = shard && bonus ? (shard.tauforged ? bonus.tauVal : bonus.normalVal) : null
                  return (
                    <button
                      key={sIdx}
                      type="button"
                      onClick={() => setShardPickerSlot(sIdx)}
                      className={`flex flex-col items-center justify-center rounded-xl border p-2 text-center transition-colors ${
                        meta ? `${meta.borderClass} bg-surface` : 'border-dashed border-border bg-surface/50 text-ink-muted hover:border-orokin'
                      }`}
                    >
                      <span
                        className={`h-3.5 w-3.5 rounded-full ${
                          meta ? meta.dotClass : 'border border-border/80 bg-transparent'
                        }`}
                      />
                      <span className="mt-1 truncate max-w-full text-[10px] font-semibold">
                        {shard && bonus ? `${shard.tauforged ? '★' : ''}+${val}${bonus.unit}` : `#${sIdx + 1}`}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        {/* Live Stats Comparison Panel */}
        <div className="lg:col-span-5 space-y-3">
          <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-orokin-bright">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>{lang === 'zh' ? '即時配卡數值試算' : 'Live Calculated Stats'}</span>
              </h3>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setPinnedBaseline({
                      itemId,
                      warframeStats: wfModdedStats ?? undefined,
                      weaponStats: wpModdedStats ?? undefined,
                      targetDps: targetDpsResult ?? undefined,
                    })
                  }
                  className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors ${
                    pinnedBaseline && pinnedBaseline.itemId === itemId
                      ? 'border-void bg-void/15 text-void'
                      : 'border-border bg-surface text-ink-muted hover:border-orokin hover:text-ink'
                  }`}
                >
                  <Pin className="h-3 w-3" aria-hidden="true" />
                  <span>
                    {pinnedBaseline && pinnedBaseline.itemId === itemId
                      ? (lang === 'zh' ? '更新基準 A' : 'Update Pin A')
                      : (lang === 'zh' ? '釘選基準 A' : 'Pin Baseline A')}
                  </span>
                </button>
                {pinnedBaseline && pinnedBaseline.itemId === itemId && (
                  <button
                    type="button"
                    onClick={() => setPinnedBaseline(null)}
                    aria-label="Clear Baseline A"
                    className="rounded-lg border border-border bg-surface p-1 text-ink-muted hover:text-danger"
                  >
                    <PinOff className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            {pinnedBaseline && pinnedBaseline.itemId === itemId && (
              <div className="rounded-xl border border-void/40 bg-void/10 px-3 py-2 text-[11px]">
                <div className="font-bold text-void mb-1">
                  {lang === 'zh' ? 'A/B 配卡即時對比 (目前 B vs 基準 A)' : 'A/B Comparison (Current B vs Pin A)'}
                </div>
                {itemKind === 'weapon' && wpModdedStats && pinnedBaseline.weaponStats && (
                  <div className="flex flex-wrap gap-2 font-mono">
                    {(() => {
                      const bBurst = pinnedBaseline.weaponStats!.burstDps
                      const dBurst = bBurst > 0 ? ((wpModdedStats.burstDps - bBurst) / bBurst) * 100 : 0
                      const bSust = pinnedBaseline.weaponStats!.sustainedDps
                      const dSust = bSust > 0 ? ((wpModdedStats.sustainedDps - bSust) / bSust) * 100 : 0
                      const bTgt = pinnedBaseline.targetDps?.effectiveBurstDps ?? bBurst
                      const curTgt = targetDpsResult?.effectiveBurstDps ?? wpModdedStats.burstDps
                      const dTgt = bTgt > 0 ? ((curTgt - bTgt) / bTgt) * 100 : 0
                      return (
                        <>
                          <span className={dBurst > 0.05 ? 'text-success font-bold' : dBurst < -0.05 ? 'text-danger font-bold' : 'text-ink-muted'}>
                            Burst: {dBurst > 0 ? '+' : ''}{dBurst.toFixed(1)}%
                          </span>
                          <span className={dSust > 0.05 ? 'text-success font-bold' : dSust < -0.05 ? 'text-danger font-bold' : 'text-ink-muted'}>
                            Sust: {dSust > 0 ? '+' : ''}{dSust.toFixed(1)}%
                          </span>
                          <span className={dTgt > 0.05 ? 'text-success font-bold' : dTgt < -0.05 ? 'text-danger font-bold' : 'text-ink-muted'}>
                            Target: {dTgt > 0 ? '+' : ''}{dTgt.toFixed(1)}%
                          </span>
                        </>
                      )
                    })()}
                  </div>
                )}
                {itemKind === 'warframe' && wfModdedStats && pinnedBaseline.warframeStats && (
                  <div className="flex flex-wrap gap-2 font-mono">
                    {(() => {
                      const bEhp = pinnedBaseline.warframeStats!.effectiveHp
                      const dEhp = bEhp > 0 ? ((wfModdedStats.effectiveHp - bEhp) / bEhp) * 100 : 0
                      const dStr = wfModdedStats.abilityStrength - pinnedBaseline.warframeStats!.abilityStrength
                      const dDur = wfModdedStats.abilityDuration - pinnedBaseline.warframeStats!.abilityDuration
                      return (
                        <>
                          <span className={dEhp > 0.05 ? 'text-success font-bold' : dEhp < -0.05 ? 'text-danger font-bold' : 'text-ink-muted'}>
                            EHP: {dEhp > 0 ? '+' : ''}{dEhp.toFixed(1)}%
                          </span>
                          <span className={dStr > 0 ? 'text-success font-bold' : dStr < 0 ? 'text-danger font-bold' : 'text-ink-muted'}>
                            STR: {dStr > 0 ? '+' : ''}{dStr}%
                          </span>
                          <span className={dDur > 0 ? 'text-success font-bold' : dDur < 0 ? 'text-danger font-bold' : 'text-ink-muted'}>
                            DUR: {dDur > 0 ? '+' : ''}{dDur}%
                          </span>
                        </>
                      )
                    })()}
                  </div>
                )}
              </div>
            )}

            {selectedWarframe && wfBaseStats && wfModdedStats && (
              <div className="space-y-2 text-xs">
                {[
                  { label: lang === 'zh' ? '生命值 Health' : 'Health', base: wfBaseStats.health, mod: wfModdedStats.health },
                  { label: lang === 'zh' ? '護盾 Shield' : 'Shield', base: wfBaseStats.shield, mod: wfModdedStats.shield },
                  { label: lang === 'zh' ? '護甲 Armor' : 'Armor', base: wfBaseStats.armor, mod: wfModdedStats.armor, suffix: ` (${wfModdedStats.armorDrPercent}% DR)` },
                  { label: lang === 'zh' ? '有效生命 EHP' : 'Effective HP', base: wfBaseStats.effectiveHp, mod: wfModdedStats.effectiveHp },
                  { label: lang === 'zh' ? '能量上限 Energy' : 'Energy', base: wfBaseStats.energy, mod: wfModdedStats.energy },
                  { label: lang === 'zh' ? '技能強度 Strength' : 'Strength', base: wfBaseStats.abilityStrength, mod: wfModdedStats.abilityStrength, unit: '%' },
                  { label: lang === 'zh' ? '技能持續 Duration' : 'Duration', base: wfBaseStats.abilityDuration, mod: wfModdedStats.abilityDuration, unit: '%' },
                  { label: lang === 'zh' ? '技能效率 Efficiency' : 'Efficiency', base: wfBaseStats.abilityEfficiency, mod: wfModdedStats.abilityEfficiency, unit: '%' },
                  { label: lang === 'zh' ? '技能範圍 Range' : 'Range', base: wfBaseStats.abilityRange, mod: wfModdedStats.abilityRange, unit: '%' },
                ].map((row) => {
                  const diff = row.mod - row.base
                  return (
                    <div key={row.label} className="flex items-center justify-between border-b border-border/40 pb-1.5">
                      <span className="text-ink-muted">{row.label}</span>
                      <div className="font-mono font-semibold text-ink">
                        <span>{row.mod}{row.unit ?? ''}{row.suffix ?? ''}</span>
                        {diff !== 0 && (
                          <span className={`ml-2 text-[11px] ${diff > 0 ? 'text-success' : 'text-danger'}`}>
                            ({diff > 0 ? '+' : ''}{diff}{row.unit ?? ''})
                          </span>
                        )}
                      </div>
                    </div>
                  )
                })}
                {wfModdedStats.utilityNotes.length > 0 && (
                  <div className="pt-2 flex flex-wrap gap-1.5">
                    {wfModdedStats.utilityNotes.map((note) => (
                      <span
                        key={note.en}
                        className="rounded-md border border-orokin/40 bg-orokin/10 px-2 py-0.5 text-[11px] font-medium text-orokin-bright"
                      >
                        {pickText(note, lang)}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {selectedWeapon && wpBaseStats && wpModdedStats && (
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between border-b border-border/40 pb-1.5">
                  <span className="text-ink-muted">{lang === 'zh' ? '單發總傷害 Total DMG' : 'Total Damage'}</span>
                  <div className="font-mono font-semibold text-ink">
                    <span>{wpModdedStats.totalDamagePerShot.toLocaleString()}</span>
                    {wpModdedStats.totalDamagePerShot !== wpBaseStats.totalDamagePerShot && (
                      <span className={`ml-2 text-[11px] ${wpModdedStats.totalDamagePerShot > wpBaseStats.totalDamagePerShot ? 'text-success' : 'text-danger'}`}>
                        ({wpModdedStats.totalDamagePerShot > wpBaseStats.totalDamagePerShot ? '+' : ''}
                        {(Math.round((wpModdedStats.totalDamagePerShot - wpBaseStats.totalDamagePerShot) * 10) / 10).toLocaleString()})
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between border-b border-border/40 pb-1.5">
                  <span className="text-ink-muted">{lang === 'zh' ? '多重射擊 Multishot' : 'Multishot'}</span>
                  <div className="font-mono font-semibold text-ink">
                    <span>{wpModdedStats.multishot.toLocaleString()}</span>
                    {wpModdedStats.multishot !== wpBaseStats.multishot && (
                      <span className={`ml-2 text-[11px] ${wpModdedStats.multishot > wpBaseStats.multishot ? 'text-success' : 'text-danger'}`}>
                        ({wpModdedStats.multishot > wpBaseStats.multishot ? '+' : ''}
                        {(Math.round((wpModdedStats.multishot - wpBaseStats.multishot) * 10) / 10).toLocaleString()})
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between border-b border-border/40 pb-1.5">
                  <span className="text-ink-muted">{lang === 'zh' ? '暴擊率 Crit Chance' : 'Crit Chance'}</span>
                  <div className="flex items-center gap-1.5 font-mono font-semibold">
                    {critTierMeta && (
                      <span className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${critTierMeta.badgeClass}`}>
                        {lang === 'zh' ? critTierMeta.labelZh : critTierMeta.labelEn}
                      </span>
                    )}
                    <span className={critTierMeta?.colorClass ?? 'text-ink'}>
                      {(Math.round(wpModdedStats.critChance * 1000) / 10).toLocaleString()}%
                    </span>
                    {Math.round((wpModdedStats.critChance - wpBaseStats.critChance) * 1000) !== 0 && (
                      <span className={`text-[11px] ${wpModdedStats.critChance > wpBaseStats.critChance ? 'text-success' : 'text-danger'}`}>
                        ({wpModdedStats.critChance > wpBaseStats.critChance ? '+' : ''}
                        {(Math.round((wpModdedStats.critChance - wpBaseStats.critChance) * 1000) / 10).toLocaleString()}%)
                      </span>
                    )}
                  </div>
                </div>

                {[
                  { label: lang === 'zh' ? '暴擊倍率 Crit Mult' : 'Crit Multiplier', base: wpBaseStats.critMultiplier, mod: wpModdedStats.critMultiplier, unit: 'x' },
                  { label: lang === 'zh' ? '觸發機率 Status' : 'Status Chance', base: Math.round(wpBaseStats.statusChance * 1000) / 10, mod: Math.round(wpModdedStats.statusChance * 1000) / 10, unit: '%' },
                  { label: lang === 'zh' ? '射速 / 攻速 Rate' : 'Fire Rate', base: wpBaseStats.fireRate, mod: wpModdedStats.fireRate },
                  { label: lang === 'zh' ? '爆發秒傷 Burst DPS' : 'Burst DPS', base: wpBaseStats.burstDps, mod: wpModdedStats.burstDps, highlight: true },
                  { label: lang === 'zh' ? '持續秒傷 Sustained DPS' : 'Sustained DPS', base: wpBaseStats.sustainedDps, mod: wpModdedStats.sustainedDps, highlight: true },
                ].map((row) => {
                  const diff = Math.round((row.mod - row.base) * 10) / 10
                  return (
                    <div key={row.label} className="flex items-center justify-between border-b border-border/40 pb-1.5">
                      <span className={row.highlight ? 'font-bold text-ink' : 'text-ink-muted'}>{row.label}</span>
                      <div className={`font-mono font-semibold ${row.highlight ? 'text-orokin-bright' : 'text-ink'}`}>
                        <span>{row.mod.toLocaleString()}{row.unit ?? ''}</span>
                        {diff !== 0 && (
                          <span className={`ml-2 text-[11px] ${diff > 0 ? 'text-success' : 'text-danger'}`}>
                            ({diff > 0 ? '+' : ''}{diff.toLocaleString()}{row.unit ?? ''})
                          </span>
                        )}
                      </div>
                    </div>
                  )
                })}

                {/* Target Simulation DPS Box */}
                {targetDpsResult && (
                  <div className="mt-2 rounded-xl border border-orokin/40 bg-surface/80 p-3 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-xs font-bold text-orokin-bright">
                        <Target className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{lang === 'zh' ? '實戰目標 DPS 模擬 (Target Sim)' : 'Target Combat DPS Sim'}</span>
                      </span>
                      {(combatTarget === 'sp_grineer' || combatTarget === 'scaldra_1999') && (
                        <button
                          type="button"
                          onClick={() => setFullArmorStrip((s) => !s)}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[10px] font-bold ${
                            fullArmorStrip
                              ? 'border-success bg-success/15 text-success'
                              : 'border-border bg-card text-ink-muted hover:text-ink'
                          }`}
                        >
                          <ShieldOff className="h-3 w-3" aria-hidden="true" />
                          <span>{lang === 'zh' ? '全剝甲 100%' : 'Full Strip 100%'}</span>
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                      {([
                        { id: 'dummy', zh: '無甲木樁', en: 'Dummy' },
                        { id: 'sp_grineer', zh: 'SP Grineer', en: 'SP Grineer' },
                        { id: 'sp_corpus', zh: 'SP Corpus', en: 'SP Corpus' },
                        { id: 'scaldra_1999', zh: '1999 熾蛇軍', en: '1999 Scaldra' },
                      ] as const).map((tgt) => (
                        <button
                          key={tgt.id}
                          type="button"
                          onClick={() => setCombatTarget(tgt.id)}
                          className={`rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors ${
                            combatTarget === tgt.id
                              ? 'border-orokin bg-orokin text-on-orokin'
                              : 'border-border bg-card text-ink-muted hover:text-ink'
                          }`}
                        >
                          {lang === 'zh' ? tgt.zh : tgt.en}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="rounded-lg border border-border/60 bg-card px-2.5 py-1.5">
                        <div className="text-[10px] text-ink-muted">{lang === 'zh' ? '實戰有效爆發 DPS' : 'Effective Burst'}</div>
                        <div className="font-mono text-sm font-bold text-orokin-bright">
                          {targetDpsResult.effectiveBurstDps.toLocaleString()}
                        </div>
                      </div>
                      <div className="rounded-lg border border-border/60 bg-card px-2.5 py-1.5">
                        <div className="text-[10px] text-ink-muted">{lang === 'zh' ? '實戰有效持續 DPS' : 'Effective Sustained'}</div>
                        <div className="font-mono text-sm font-bold text-ink">
                          {targetDpsResult.effectiveSustainedDps.toLocaleString()}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                      {targetDpsResult.armorDrPercent > 0 && (
                        <span className="rounded border border-danger/40 bg-danger/10 px-1.5 py-0.5 font-mono text-danger">
                          {lang === 'zh' ? `剩餘護甲減傷 -${targetDpsResult.armorDrPercent}%` : `Armor DR -${targetDpsResult.armorDrPercent}%`}
                        </span>
                      )}
                      {targetDpsResult.activeModifiers.map((m) => (
                        <span key={m.en} className="rounded border border-void/40 bg-void/10 px-1.5 py-0.5 font-medium text-void">
                          {pickText(m, lang)}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Auto-Combined Elemental Breakdown */}
                <div className="pt-2 border-t border-border/40 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] text-ink-muted">
                    <span>{lang === 'zh' ? '自動合成傷害分布 (依槽位順序)' : 'Auto-Combined Damage (Slot Order)'}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {wpModdedStats.combinedElements.map((el) => (
                      <span
                        key={el.id}
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold ${
                          el.isCombined
                            ? 'border-orokin/50 bg-orokin/10 text-orokin-bright'
                            : 'border-border bg-surface text-void'
                        }`}
                      >
                        <ElementIcon element={el.id} className="h-3.5 w-3.5" />
                        <span>{lang === 'zh' ? el.zh : el.en}: {el.amount}</span>
                      </span>
                    ))}
                  </div>
                </div>

                {wpModdedStats.incarnonNotes.length > 0 && (
                  <div className="pt-1.5 flex flex-wrap gap-1.5">
                    {wpModdedStats.incarnonNotes.map((note) => (
                      <span
                        key={note.en}
                        className="rounded-md border border-void/40 bg-void/10 px-2 py-0.5 text-[11px] font-medium text-void"
                      >
                        {pickText(note, lang)}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {buildMarketCost.totalPlat > 0 && (
              <div className="rounded-xl border border-orokin/35 bg-surface/70 p-2.5 space-y-1.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-bold text-orokin-bright">
                    <Coins className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {lang === 'zh'
                        ? `配卡市場參考估價 (~${buildMarketCost.totalPlat}p)`
                        : `Market Reference Cost (~${buildMarketCost.totalPlat}p)`}
                    </span>
                  </span>
                  <span className="text-[10px] text-ink-muted">
                    {lang === 'zh' ? '(未升滿單張均價)' : '(Unranked snapshot)'}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {buildMarketCost.pricedItems.map((pi) => (
                    <a
                      key={`${pi.kind}-${pi.id}`}
                      href={`https://warframe.market/items/${pi.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded border border-border bg-card px-1.5 py-0.5 font-mono text-[10px] text-ink hover:border-orokin"
                    >
                      {pi.id} ~{pi.avgPlat}p
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Save & Share Actions */}
            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={handleSaveBuild}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-orokin px-3 py-2 text-xs font-semibold text-on-orokin hover:bg-orokin-bright"
              >
                {savedNotice ? <Check className="h-4 w-4" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />}
                <span>
                  {savedNotice
                    ? (lang === 'zh' ? '已存至我的配卡!' : 'Saved!')
                    : pickText(UI_STRINGS.actions.saveBuild, lang)}
                </span>
              </button>

              <button
                type="button"
                onClick={handleShareUrl}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-2 text-xs font-semibold text-ink hover:border-orokin"
              >
                {copiedShare ? <Check className="h-4 w-4 text-success" aria-hidden="true" /> : <Share2 className="h-4 w-4 text-void" aria-hidden="true" />}
                <span>
                  {copiedShare
                    ? (lang === 'zh' ? '已複製網址!' : 'Link Copied!')
                    : pickText(UI_STRINGS.actions.shareLink, lang)}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Item Picker Dialog */}
      <ModalDialog
        open={itemPickerOpen}
        onClose={() => setItemPickerOpen(false)}
        title={lang === 'zh' ? '選擇戰甲或武器圖鑑' : 'Select Warframe or Weapon'}
        variant="sheet"
        maxWidthClass="max-w-2xl"
      >
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {(['warframe', 'Primary', 'Secondary', 'Melee'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setItemPickerFilter(cat)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                  itemPickerFilter === cat
                    ? 'border-orokin bg-orokin text-on-orokin'
                    : 'border-border bg-card text-ink-muted'
                }`}
              >
                {cat === 'warframe' ? (lang === 'zh' ? '戰甲' : 'Warframes') : cat}
              </button>
            ))}
          </div>

          <input
            type="search"
            autoFocus
            value={itemPickerSearch}
            onChange={(e) => setItemPickerSearch(e.target.value)}
            placeholder={lang === 'zh' ? '搜尋中英文名稱或俗稱（如：Wisp / 花甲 / Torid / 托里德）' : 'Search name or alias...'}
            className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm text-ink focus:border-orokin focus:outline-none"
          />

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {pickerItems.map((it) => (
              <button
                key={it.id}
                type="button"
                onClick={() =>
                  selectNewItem(itemPickerFilter === 'warframe' ? 'warframe' : 'weapon', it.id)
                }
                className="flex items-center justify-between gap-2.5 rounded-xl border border-border bg-card px-3 py-2 text-left hover:border-orokin hover:bg-card-hover"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <GearThumbnail
                    imageName={it.imageName}
                    category={'health' in it ? 'warframe' : it.category}
                    sizeClass="h-8 w-8"
                  />
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold text-ink">
                      {lang === 'zh' ? it.nameZh : it.nameEn}
                    </div>
                    {it.nameZh !== it.nameEn && (
                      <div className="truncate text-xs text-ink-muted">
                        {lang === 'zh' ? it.nameEn : it.nameZh}
                      </div>
                    )}
                  </div>
                </div>
                <span className="shrink-0 font-mono text-[11px] text-orokin">
                  {'health' in it ? `HP ${it.health}` : `DMG ${it.baseDamage}`}
                </span>
              </button>
            ))}
          </div>
        </div>
      </ModalDialog>

      {/* Mod Picker Sheet */}
      {modPickerTarget && (
        <ModPickerDialog
          open={Boolean(modPickerTarget)}
          onClose={() => setModPickerTarget(null)}
          itemKind={itemKind}
          weaponCategory={selectedWeapon?.category}
          weaponClass={selectedWeapon?.weaponClass}
          slotMode={modPickerTarget.type}
          allMods={mods}
          equippedModIds={slotModIds}
          currentModId={
            modPickerTarget.type === 'normal'
              ? slotModIds[modPickerTarget.index]
              : modPickerTarget.type === 'exilus'
                ? exilusId
                : auraOrStanceId
          }
          onSelectMod={(newModId) => {
            if (modPickerTarget.type === 'normal') {
              const targetIdx = modPickerTarget.index
              setSlotModIds((prev) => prev.map((m, i) => (i === targetIdx ? newModId : m)))
            } else if (modPickerTarget.type === 'exilus') {
              setExilusId(newModId)
            } else {
              setAuraOrStanceId(newModId)
            }
          }}
        />
      )}

      {/* Arcane Picker Sheet */}
      {arcanePickerSlot !== null && (
        <ModalDialog
          open={arcanePickerSlot !== null}
          onClose={() => setArcanePickerSlot(null)}
          title={lang === 'zh' ? '選擇賦能 (Arcane)' : 'Select Arcane'}
          subtitle={
            lang === 'zh'
              ? '搭配「實戰滿層」開關可試算滿層增益效果'
              : 'Toggle "Max Stacks" above to preview full stack bonuses'
          }
          variant="sheet"
          maxWidthClass="max-w-xl"
        >
          <div className="space-y-2">
            {CATALOG_ARCANES.filter((a) =>
              itemKind === 'warframe' ? a.kind === 'warframe' : a.kind === selectedWeapon?.category
            ).map((arc) => {
              const alreadyEquipped = arcaneIds.some((id, idx) => idx !== arcanePickerSlot && id === arc.id)
              const selected = arcaneIds[arcanePickerSlot] === arc.id
              return (
                <button
                  key={arc.id}
                  type="button"
                  disabled={alreadyEquipped}
                  onClick={() => {
                    const target = arcanePickerSlot
                    setArcaneIds((prev) => prev.map((a, i) => (i === target ? arc.id : a)))
                    setArcanePickerSlot(null)
                  }}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left transition-colors ${
                    alreadyEquipped
                      ? 'cursor-not-allowed border-border/40 bg-surface/40 opacity-50'
                      : selected
                        ? 'border-orokin bg-orokin/10'
                        : 'border-border bg-card hover:border-orokin'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-ink">
                      {pickText(arc.name, lang)}{' '}
                      <span className="text-xs font-normal text-ink-muted">
                        · {lang === 'zh' ? arc.name.en : arc.name.zh}
                      </span>
                    </div>
                    <div className="mt-0.5 text-xs text-ink-muted">{pickText(arc.maxRankDesc, lang)}</div>
                  </div>
                  <span className="shrink-0 rounded-lg border border-border bg-surface px-2 py-0.5 text-[11px] font-semibold text-void">
                    R5
                  </span>
                </button>
              )
            })}
          </div>
        </ModalDialog>
      )}

      {/* Custom Riven Editor Sheet */}
      <RivenEditorModal
        open={rivenEditorOpen}
        onClose={() => setRivenEditorOpen(false)}
        riven={riven}
        onChange={setRiven}
      />

      {/* Archon Shard Picker Sheet */}
      {shardPickerSlot !== null && (
        <ArchonShardModal
          open={shardPickerSlot !== null}
          onClose={() => setShardPickerSlot(null)}
          current={archonShards[shardPickerSlot] ?? null}
          onSelect={(nextShard) => {
            const idx = shardPickerSlot
            setArchonShards((prev) => prev.map((s, i) => (i === idx ? nextShard : s)))
          }}
        />
      )}

      {/* Community Build Importer Sheet */}
      <BuildImportModal
        open={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        warframes={warframes}
        weapons={weapons}
        mods={mods}
        onApply={applyImportedBuild}
      />
    </div>
  )
}
