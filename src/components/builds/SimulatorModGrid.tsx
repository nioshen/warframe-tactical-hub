import { Plus, SlidersHorizontal, Sparkles, Trash2 } from 'lucide-react'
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
import type { CapacitySummary } from '../../utils/simulator'
import { PolarityGlyph, getModRarityAccentClass } from '../common/WarframeIcons'

interface SimulatorModGridProps {
  lang: Language
  itemKind: 'warframe' | 'weapon'
  showAuraOrStance: boolean
  auraOrStanceMod: CatalogMod | null
  auraPolOverride: Polarity | null
  exilusMod: CatalogMod | null
  slotModIds: (string | null)[]
  slotPolarities: (Polarity | null)[]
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
  onOpenArcanePicker,
  onRemoveArcane,
  onToggleRiven,
  onOpenRivenEditor,
  onSelectIncarnon,
  onOpenShardPicker,
}: SimulatorModGridProps) {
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
                  onClick={() => onCyclePolarity(idx)}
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
            </div>
          )
        })}
      </div>

      <p className="text-[11px] text-ink-muted">
        {lang === 'zh'
          ? '操作提示：點擊卡片開啟底部 Mod 選擇器；點擊左上角極性符號（○ / V / D / —）可進行 Forma 極化試算。系統將依槽位順序自動合成複合元素。'
          : 'Tip: Tap any card slot to pick a Mod; tap polarity symbol (○ / V / D / —) for Forma. Elements auto-combine in slot order.'}
      </p>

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
