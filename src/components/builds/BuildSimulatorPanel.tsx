import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowLeftRight,
  ClipboardPaste,
  Flame,
  RotateCcw,
  Search,
  Wand2,
  Zap,
} from 'lucide-react'
import { CATALOG_ARCANES } from '../../data/curated/arcanes'
import { getIncarnonProfile } from '../../data/curated/incarnons'
import { useAppStore } from '../../hooks/useAppStore'
import { useMarketPrices } from '../../hooks/useMarketPrices'
import { pickText } from '../../i18n/translations'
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
  PRIMARY_ELEMENTS,
  applyModRank,
  calculateCapacity,
  calculateTargetDps,
  calculateWarframeStats,
  calculateWeaponStats,
  getCritTierMeta,
  suggestMinimumForma,
} from '../../utils/simulator'
import { ModalDialog } from '../common/ModalDialog'
import { GearThumbnail } from '../common/WarframeIcons'
import { BuildImportModal } from './BuildImportModal'
import { ModPickerDialog } from './ModPickerDialog'
import { ArchonShardModal, RivenEditorModal } from './RivenAndShardModals'
import { SimulatorModGrid } from './SimulatorModGrid'
import { SimulatorStatsCard, type PinnedBaselineState } from './SimulatorStatsCard'

const SIM_DRAFT_STORAGE_KEY = 'tenno_hub_sim_draft_v1'

export function BuildSimulatorPanel() {
  const { lang, simulatorDraft, setSimulatorDraft, saveCustomBuild, showToast } = useAppStore()
  const { snapshot: marketSnapshot } = useMarketPrices()
  const draftHydratedRef = useRef(false)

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
  const [slotModRanks, setSlotModRanks] = useState<Record<number, number>>({})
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
  const [pinnedBaseline, setPinnedBaseline] = useState<PinnedBaselineState | null>(null)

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

  // Restore auto-saved local draft once on catalog load when no incoming draft overrides it
  useEffect(() => {
    if (!catalogLoaded || draftHydratedRef.current) return
    draftHydratedRef.current = true
    if (simulatorDraft) return
    try {
      const raw = localStorage.getItem(SIM_DRAFT_STORAGE_KEY)
      if (!raw) return
      const saved = JSON.parse(raw) as Record<string, any>
      if (!saved || (saved.itemKind !== 'warframe' && saved.itemKind !== 'weapon')) return
      const validItem =
        saved.itemKind === 'warframe'
          ? warframes.some((w) => w.id === saved.itemId)
          : weapons.some((w) => w.id === saved.itemId)
      if (!validItem) return
      setItemKind(saved.itemKind)
      setItemId(saved.itemId)
      if (typeof saved.buildName === 'string') setBuildName(saved.buildName)
      if (typeof saved.hasPotato === 'boolean') setHasPotato(saved.hasPotato)
      setAuraOrStanceId(saved.auraOrStanceId ?? null)
      setAuraPolOverride(saved.auraPolOverride ?? null)
      setExilusId(saved.exilusId ?? null)
      if (Array.isArray(saved.slotModIds) && saved.slotModIds.length === 8) setSlotModIds(saved.slotModIds)
      if (Array.isArray(saved.slotPolarities) && saved.slotPolarities.length === 8) setSlotPolarities(saved.slotPolarities)
      if (saved.slotModRanks && typeof saved.slotModRanks === 'object') setSlotModRanks(saved.slotModRanks)
      if (Array.isArray(saved.arcaneIds)) setArcaneIds(saved.arcaneIds)
      if (typeof saved.maxStacks === 'boolean') setMaxStacks(saved.maxStacks)
      if (saved.riven) setRiven(saved.riven)
      if (Array.isArray(saved.archonShards)) setArchonShards(saved.archonShards)
      if (saved.incarnonChoices) setIncarnonChoices(saved.incarnonChoices)
    } catch {}
  }, [catalogLoaded, simulatorDraft, warframes, weapons])

  // Apply incoming preset/shared draft once catalog is loaded
  useEffect(() => {
    if (!catalogLoaded || !simulatorDraft) return
    setSlotModRanks({})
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
    setSlotModRanks({})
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
    () =>
      slotModIds.map((id, idx) => {
        const mod = id ? modMap.get(id) ?? null : null
        return mod ? applyModRank(mod, slotModRanks[idx]) : null
      }),
    [slotModIds, slotModRanks, modMap]
  )
  const auraOrStanceMod = auraOrStanceId ? modMap.get(auraOrStanceId) ?? null : null
  const exilusMod = exilusId ? modMap.get(exilusId) ?? null : null

  const capacityParams = useMemo(() => {
    const maxRank = selectedWeapon ? selectedWeapon.maxRank : 30
    const innatePols = selectedWarframe?.polarities ?? selectedWeapon?.polarities ?? []
    const innateAuraPol =
      itemKind === 'warframe'
        ? selectedWarframe?.auraPolarity ?? null
        : selectedWeapon?.stancePolarity ?? null

    return {
      maxRank,
      hasPotato,
      innatePolarities: innatePols,
      innateAuraPolarity: innateAuraPol,
      auraPolarity: auraPolOverride,
      auraMod: auraOrStanceMod,
      exilusMod,
      slotPolarities,
      slotMods: equippedMods,
    }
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

  const capacity = useMemo(() => calculateCapacity(capacityParams), [capacityParams])

  const formaSuggestion = useMemo(
    () => (capacity.isOverCapacity ? suggestMinimumForma(capacityParams) : null),
    [capacity.isOverCapacity, capacityParams]
  )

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

  // Auto-save working draft to localStorage after hydration
  useEffect(() => {
    if (!catalogLoaded || !draftHydratedRef.current) return
    try {
      localStorage.setItem(
        SIM_DRAFT_STORAGE_KEY,
        JSON.stringify({
          itemKind,
          itemId,
          buildName,
          hasPotato,
          auraOrStanceId,
          auraPolOverride,
          exilusId,
          slotModIds,
          slotPolarities,
          slotModRanks,
          arcaneIds,
          maxStacks,
          riven,
          archonShards,
          incarnonChoices,
        })
      )
    } catch {}
  }, [
    catalogLoaded,
    itemKind,
    itemId,
    buildName,
    hasPotato,
    auraOrStanceId,
    auraPolOverride,
    exilusId,
    slotModIds,
    slotPolarities,
    slotModRanks,
    arcaneIds,
    maxStacks,
    riven,
    archonShards,
    incarnonChoices,
  ])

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
    setSlotModRanks({})
    setArcaneIds(parsed.arcaneIds)
    setRiven({ enabled: false, stats: [] })
    setArchonShards(Array(5).fill(null))
  }

  const swapSlots = (srcIdx: number, dstIdx: number) => {
    if (srcIdx === dstIdx) return
    setSlotModIds((prev) => {
      const next = [...prev]
      const tmp = next[srcIdx]
      next[srcIdx] = next[dstIdx]
      next[dstIdx] = tmp
      return next
    })
    setSlotModRanks((prev) => {
      const next = { ...prev }
      const rSrc = next[srcIdx]
      const rDst = next[dstIdx]
      if (rDst !== undefined) next[srcIdx] = rDst
      else delete next[srcIdx]
      if (rSrc !== undefined) next[dstIdx] = rSrc
      else delete next[dstIdx]
      return next
    })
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
    swapSlots(swapSourceIdx, idx)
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
                  setSlotModRanks({})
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
            {capacity.isOverCapacity && formaSuggestion && formaSuggestion.extraFormaNeeded > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSlotPolarities(formaSuggestion.recommendedPolarities)
                  showToast(
                    lang === 'zh'
                      ? `已自動配置 +${formaSuggestion.extraFormaNeeded} 顆 Forma（剩餘容量 ${formaSuggestion.projectedRemaining}）`
                      : `Applied +${formaSuggestion.extraFormaNeeded} Forma (${formaSuggestion.projectedRemaining} cap left)`
                  )
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-danger/50 bg-danger/10 px-2.5 py-1 text-xs font-bold text-danger hover:bg-danger/20"
              >
                <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {lang === 'zh'
                    ? `建議極化 (+${formaSuggestion.extraFormaNeeded} Forma)`
                    : `Auto-Forma (+${formaSuggestion.extraFormaNeeded})`}
                </span>
              </button>
            )}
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
        <SimulatorModGrid
          lang={lang}
          itemKind={itemKind}
          showAuraOrStance={showAuraOrStance}
          auraOrStanceMod={auraOrStanceMod}
          auraPolOverride={auraPolOverride}
          exilusMod={exilusMod}
          slotModIds={slotModIds}
          slotPolarities={slotPolarities}
          slotModRanks={slotModRanks}
          weaponInnateElements={
            selectedWeapon
              ? PRIMARY_ELEMENTS.filter((el) => (selectedWeapon.damageBreakdown[el] ?? 0) > 0)
              : undefined
          }
          modMap={modMap}
          capacity={capacity}
          swapMode={swapMode}
          swapSourceIdx={swapSourceIdx}
          arcaneIds={arcaneIds}
          riven={riven}
          activeIncarnonProfile={activeIncarnonProfile}
          incarnonChoices={incarnonChoices}
          archonShards={archonShards}
          onOpenModPicker={setModPickerTarget}
          onSlotTap={handleSlotTap}
          onCyclePolarity={cyclePolarity}
          onChangeModRank={(slotIdx, rank) =>
            setSlotModRanks((prev) => ({ ...prev, [slotIdx]: rank }))
          }
          onDragSwapSlots={swapSlots}
          onOpenArcanePicker={setArcanePickerSlot}
          onRemoveArcane={(slotIdx) =>
            setArcaneIds((prev) => prev.map((a, i) => (i === slotIdx ? null : a)))
          }
          onToggleRiven={() => setRiven((prev) => ({ ...prev, enabled: !prev.enabled }))}
          onOpenRivenEditor={() => setRivenEditorOpen(true)}
          onSelectIncarnon={(tier, optionId) =>
            setIncarnonChoices((prev) => ({ ...prev, [String(tier)]: optionId }))
          }
          onOpenShardPicker={setShardPickerSlot}
        />

        <SimulatorStatsCard
          lang={lang}
          itemId={itemId}
          itemKind={itemKind}
          hasWarframe={Boolean(selectedWarframe)}
          wfBaseStats={wfBaseStats}
          wfModdedStats={wfModdedStats}
          hasWeapon={Boolean(selectedWeapon)}
          wpBaseStats={wpBaseStats}
          wpModdedStats={wpModdedStats}
          critTierMeta={critTierMeta}
          combatTarget={combatTarget}
          onSelectTarget={setCombatTarget}
          fullArmorStrip={fullArmorStrip}
          onToggleArmorStrip={() => setFullArmorStrip((s) => !s)}
          targetDpsResult={targetDpsResult}
          pinnedBaseline={pinnedBaseline}
          onPinBaseline={() =>
            setPinnedBaseline({
              itemId,
              warframeStats: wfModdedStats ?? undefined,
              weaponStats: wpModdedStats ?? undefined,
              targetDps: targetDpsResult ?? undefined,
            })
          }
          onClearBaseline={() => setPinnedBaseline(null)}
          buildMarketCost={buildMarketCost}
          savedNotice={savedNotice}
          copiedShare={copiedShare}
          onSaveBuild={handleSaveBuild}
          onShareUrl={handleShareUrl}
        />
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
              setSlotModRanks((prev) => {
                const next = { ...prev }
                delete next[targetIdx]
                return next
              })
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

      {/* Mobile Sticky Live HUD Bar (keeps right clearance for Quick Search FAB) */}
      <div className="lg:hidden fixed left-3 right-[4.25rem] bottom-[4.75rem] z-20 flex items-center justify-between gap-2 rounded-xl border border-orokin/40 bg-surface-elevated/95 px-3 py-2 text-xs shadow-xl backdrop-blur-md">
        <div className="flex min-w-0 items-center gap-2.5 font-mono">
          <span className={capacity.isOverCapacity ? 'font-bold text-danger' : 'font-bold text-success'}>
            {capacity.remainingCapacity}/{capacity.maxCapacity}
          </span>
          {itemKind === 'weapon' && (targetDpsResult || wpModdedStats) ? (
            <span className="truncate font-bold text-orokin-bright">
              DPS {(targetDpsResult?.effectiveBurstDps ?? wpModdedStats?.burstDps ?? 0).toLocaleString()}
            </span>
          ) : wfModdedStats ? (
            <span className="truncate font-bold text-void">
              EHP {wfModdedStats.effectiveHp.toLocaleString()} · STR {wfModdedStats.abilityStrength}%
            </span>
          ) : null}
        </div>
        <button
          type="button"
          onClick={() => document.getElementById('sim-stats-card')?.scrollIntoView({ behavior: 'smooth' })}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-orokin/15 px-2.5 py-1 text-[11px] font-bold text-orokin-bright"
        >
          <span>{lang === 'zh' ? '數值' : 'Stats'}</span>
          <ArrowDown className="h-3 w-3" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
