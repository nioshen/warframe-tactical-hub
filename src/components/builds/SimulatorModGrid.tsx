import { useMemo, useState } from 'react'
import { Minus, Plus, SlidersHorizontal, Sparkles, Trash2 } from 'lucide-react'
import { CATALOG_ARCANES } from '../../data/curated/arcanes'
import { getShardColorMeta } from '../../data/curated/shards'
import { pickText } from '../../i18n/translations'
import type {
  CatalogMod,
  CustomRivenConfig,
  EquippedArchonShard,
  IncarnonWeaponProfile,
  Language,
  Polarity,
} from '../../types/warframe'
import {
  getModPrimaryElements,
  inferModMaxRank,
  type CapacitySummary,
  type PrimaryElement,
} from '../../utils/simulator'
import { ElementIcon, PolarityGlyph, getModRarityAccentClass } from '../common/WarframeIcons'

interface SimulatorModGridProps {
  lang: Language
  itemKind: 'warframe' | 'weapon'
  showAuraOrStance: boolean
  auraOrStanceMod: CatalogMod | null
  auraPolOverride: Polarity | null
  exilusMod: CatalogMod | null
  slotModIds: (string | null)[]
  slotPolarities: (Polarity | null)[]
  slotModRanks: Record<number, number>
  weaponInnateElements?: PrimaryElement[]
  modMap: Map<string, CatalogMod>
  capacity: CapacitySummary
  swapMode: boolean
  swapSourceIdx: number | null
  arcaneIds: (string | null)[]
  riven: CustomRivenConfig
  activeIncarnonProfile?: IncarnonWeaponProfile
  incarnonChoices: Record<string, string>
  archonShards: (EquippedArchonShard | null)[]
  onOpenModPicker: (target: { type: 'aura' | 'stance' | 'exilus' } | { type: 'normal'; index: number }) => void
  onSlotTap: (index: number) => void
  onCyclePolarity: (index: number) => void
  onChangeModRank: (slotIdx: number, rank: number) => void
  onDragSwapSlots: (srcIdx: number, dstIdx: number) => void
  onOpenArcanePicker: (slotIndex: number) => void
  onRemoveArcane: (slotIndex: number) => void
  onToggleRiven: () => void
  onOpenRivenEditor: () => void
  onSelectIncarnon: (tier: number, optionId: string) => void
  onOpenShardPicker: (slotIndex: number) => void
}

export function SimulatorModGrid({
  lang,
  itemKind,
  showAuraOrStance,
  auraOrStanceMod,
  auraPolOverride,
  exilusMod,
  slotModIds,
  slotPolarities,
  slotModRanks,
  weaponInnateElements,
  modMap,
  capacity,
  swapMode,
  swapSourceIdx,
  arcaneIds,
  riven,
  activeIncarnonProfile,
  incarnonChoices,
  archonShards,
  onOpenModPicker,
  onSlotTap,
  onCyclePolarity,
  onChangeModRank,
  onDragSwapSlots,
  onOpenArcanePicker,
  onRemoveArcane,
  onToggleRiven,
  onOpenRivenEditor,
  onSelectIncarnon,
  onOpenShardPicker,
}: SimulatorModGridProps) {
  const [dragSrcIdx, setDragSrcIdx] = useState<number | null>(null)
  const [dragOverIdx, setDragOverIdx] = useState<number | null>(null)

  const slotElementOrder = useMemo(() => {
    const seen = new Set<PrimaryElement>()
    const badges: { order: number; elements: PrimaryElement[] }[] = Array.from(
      { length: 8 },
      () => ({ order: 0, elements: [] })
    )
    if (itemKind !== 'weapon') return badges
    let orderNum = 0
    slotModIds.forEach((mId, idx) => {
      const mod = mId ? modMap.get(mId) ?? null : null
      const els = getModPrimaryElements(mod)
      if (els.length === 0) return
      const newEls = els.filter((e) => !seen.has(e))
      els.forEach((e) => seen.add(e))
      if (newEls.length > 0) {
        orderNum += 1
        badges[idx] = { order: orderNum, elements: newEls }
      }
    })
    return badges
  }, [itemKind, slotModIds, modMap])
  return (
    <div className="lg:col-span-7 space-y-3">
      {/* Top Special Slots: Aura/Stance + Exilus */}
      <div className="grid grid-cols-2 gap-2.5">
        {showAuraOrStance && (
          <div className={`rounded-xl border border-border bg-card p-2.5 ${getModRarityAccentClass(auraOrStanceMod)}`}>
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-bold text-orokin">
                {itemKind === 'warframe'
                  ? (lang === 'zh' ? '光環槽 Aura' : 'Aura')
                  : (lang === 'zh' ? '架式槽 Stance' : 'Stance')}
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-success">
                <span>+{capacity.auraBonus}</span>
                {auraPolOverride && <PolarityGlyph polarity={auraPolOverride} className="h-3 w-3" />}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onOpenModPicker({ type: itemKind === 'warframe' ? 'aura' : 'stance' })}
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
            onClick={() => onOpenModPicker({ type: 'exilus' })}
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
          const isDragOver = dragOverIdx === idx && dragSrcIdx !== null && dragSrcIdx !== idx
          const maxRank = mod ? inferModMaxRank(mod) : 0
          const curRank = mod ? (slotModRanks[idx] ?? maxRank) : 0
          const elemBadge = slotElementOrder[idx]

          return (
            <div
              key={idx}
              draggable={Boolean(mod)}
              onDragStart={(e) => {
                setDragSrcIdx(idx)
                e.dataTransfer.effectAllowed = 'move'
              }}
              onDragOver={(e) => {
                if (dragSrcIdx === null) return
                e.preventDefault()
                if (dragOverIdx !== idx) setDragOverIdx(idx)
              }}
              onDragLeave={() => {
                if (dragOverIdx === idx) setDragOverIdx(null)
              }}
              onDrop={(e) => {
                e.preventDefault()
                if (dragSrcIdx !== null && dragSrcIdx !== idx) {
                  onDragSwapSlots(dragSrcIdx, idx)
                }
                setDragSrcIdx(null)
                setDragOverIdx(null)
              }}
              onDragEnd={() => {
                setDragSrcIdx(null)
                setDragOverIdx(null)
              }}
              className={`flex flex-col justify-between rounded-xl border p-2.5 transition-colors ${getModRarityAccentClass(mod)} ${
                isSwapSelected || isDragOver
                  ? 'border-void ring-2 ring-void bg-void/10'
                  : mod
                    ? 'border-orokin/50 bg-card'
                    : 'border-border/70 bg-card/60'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onCyclePolarity(idx)}
                    title={lang === 'zh' ? '點擊切換槽位極化 (Forma)' : 'Cycle slot polarity (Forma)'}
                    className="inline-flex items-center justify-center rounded border border-border bg-surface px-1.5 py-0.5 text-ink hover:border-orokin"
                  >
                    <PolarityGlyph polarity={slotPol} className="h-3.5 w-3.5" />
                  </button>
                  {elemBadge.order > 0 && (
                    <span
                      title={lang === 'zh' ? `元素合成第 ${elemBadge.order} 順位` : `Element order #${elemBadge.order}`}
                      className="inline-flex items-center gap-0.5 rounded border border-orokin/40 bg-orokin/10 px-1 py-0.5 font-mono text-[10px] font-bold text-orokin-bright"
                    >
                      <span>#{elemBadge.order}</span>
                      {elemBadge.elements.map((el) => (
                        <ElementIcon key={el} element={el} className="h-2.5 w-2.5" />
                      ))}
                    </span>
                  )}
                </div>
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
                onClick={() => onSlotTap(idx)}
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

              {mod && maxRank > 0 && (
                <div className="mt-1.5 flex items-center justify-between gap-1 text-[10px]">
                  <span className="text-ink-muted">Rank</span>
                  <div className="inline-flex items-center gap-0.5 rounded border border-border bg-surface px-1">
                    <button
                      type="button"
                      disabled={curRank <= 0}
                      onClick={() => onChangeModRank(idx, curRank - 1)}
                      aria-label="Decrease mod rank"
                      className="p-0.5 text-ink-muted hover:text-orokin disabled:opacity-40"
                    >
                      <Minus className="h-2.5 w-2.5" aria-hidden="true" />
                    </button>
                    <span className={`px-1 font-mono font-bold ${curRank < maxRank ? 'text-void' : 'text-ink'}`}>
                      R{curRank}
                    </span>
                    <button
                      type="button"
                      disabled={curRank >= maxRank}
                      onClick={() => onChangeModRank(idx, curRank + 1)}
                      aria-label="Increase mod rank"
                      className="p-0.5 text-ink-muted hover:text-orokin disabled:opacity-40"
                    >
                      <Plus className="h-2.5 w-2.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted">
        <p>
          {lang === 'zh'
            ? '操作提示：點擊卡片選 Mod；桌面可拖拉槽位調換順序；點擊左上角極性可極化 (Forma)。'
            : 'Tip: Tap slot to equip; drag cards on desktop to reorder; tap polarity to Forma.'}
        </p>
        {itemKind === 'weapon' && weaponInnateElements && weaponInnateElements.length > 0 && (
          <span className="inline-flex items-center gap-1 rounded-md border border-void/40 bg-void/10 px-2 py-0.5 font-semibold text-void">
            <span>{lang === 'zh' ? '第 9 順位（武器原生）：' : 'Innate Last (#9):'}</span>
            {weaponInnateElements.map((el) => (
              <ElementIcon key={el} element={el} className="h-3 w-3" />
            ))}
          </span>
        )}
      </div>

      {/* Arcane Slots + Custom Riven */}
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
                    onClick={() => onRemoveArcane(slotIdx)}
                    aria-label="Remove Arcane"
                    className="text-ink-muted hover:text-danger"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={() => onOpenArcanePicker(slotIdx)}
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
                onClick={onToggleRiven}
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
              onClick={onOpenRivenEditor}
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

      {/* Incarnon Evolutions Panel */}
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
                            onClick={() => onSelectIncarnon(tier.tier, opt.id)}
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

      {/* 5-Slot Archon Shards Bar */}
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
                  onClick={() => onOpenShardPicker(sIdx)}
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
  )
}
