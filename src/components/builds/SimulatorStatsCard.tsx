import {
  Check,
  Coins,
  Pin,
  PinOff,
  Save,
  Share2,
  ShieldOff,
  Sparkles,
  Target,
} from 'lucide-react'
import { UI_STRINGS, pickText } from '../../i18n/translations'
import type { CombatTargetId, Language } from '../../types/warframe'
import type { BuildMarketCostEstimate } from '../../utils/marketCost'
import type {
  CritTierMeta,
  ModdedWarframeStats,
  ModdedWeaponStats,
  TargetDpsResult,
} from '../../utils/simulator'
import { ElementIcon } from '../common/WarframeIcons'

export interface PinnedBaselineState {
  itemId: string
  warframeStats?: ModdedWarframeStats
  weaponStats?: ModdedWeaponStats
  targetDps?: TargetDpsResult
}

interface SimulatorStatsCardProps {
  lang: Language
  itemId: string
  itemKind: 'warframe' | 'weapon'
  hasWarframe: boolean
  wfBaseStats: ModdedWarframeStats | null
  wfModdedStats: ModdedWarframeStats | null
  hasWeapon: boolean
  wpBaseStats: ModdedWeaponStats | null
  wpModdedStats: ModdedWeaponStats | null
  critTierMeta: CritTierMeta | null
  combatTarget: CombatTargetId
  onSelectTarget: (target: CombatTargetId) => void
  fullArmorStrip: boolean
  onToggleArmorStrip: () => void
  targetDpsResult: TargetDpsResult | null
  pinnedBaseline: PinnedBaselineState | null
  onPinBaseline: () => void
  onClearBaseline: () => void
  buildMarketCost: BuildMarketCostEstimate
  savedNotice: boolean
  copiedShare: boolean
  onSaveBuild: () => void
  onShareUrl: () => void
}

const ELEMENT_BAR_COLORS: Record<string, string> = {
  impact: 'bg-slate-400',
  puncture: 'bg-amber-300',
  slash: 'bg-rose-400',
  heat: 'bg-orange-500',
  cold: 'bg-sky-400',
  electricity: 'bg-violet-400',
  toxin: 'bg-emerald-500',
  blast: 'bg-amber-500',
  radiation: 'bg-yellow-400',
  gas: 'bg-lime-500',
  magnetic: 'bg-indigo-400',
  viral: 'bg-pink-500',
  corrosive: 'bg-green-500',
  void: 'bg-cyan-400',
}

function DeltaMiniBar({ pct }: { pct: number }) {
  const clamped = Math.min(100, Math.abs(pct))
  if (Math.abs(pct) < 0.05) return null
  return (
    <span className="inline-block h-1.5 w-10 overflow-hidden rounded-full bg-card align-middle">
      <span
        className={`block h-full ${pct > 0 ? 'bg-success' : 'bg-danger'}`}
        style={{ width: `${Math.max(8, clamped)}%` }}
      />
    </span>
  )
}

export function SimulatorStatsCard({
  lang,
  itemId,
  itemKind,
  hasWarframe,
  wfBaseStats,
  wfModdedStats,
  hasWeapon,
  wpBaseStats,
  wpModdedStats,
  critTierMeta,
  combatTarget,
  onSelectTarget,
  fullArmorStrip,
  onToggleArmorStrip,
  targetDpsResult,
  pinnedBaseline,
  onPinBaseline,
  onClearBaseline,
  buildMarketCost,
  savedNotice,
  copiedShare,
  onSaveBuild,
  onShareUrl,
}: SimulatorStatsCardProps) {
  const isPinnedForCurrent = Boolean(pinnedBaseline && pinnedBaseline.itemId === itemId)

  return (
    <div id="sim-stats-card" className="lg:col-span-5 space-y-3 scroll-mt-20">
      <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-1.5 text-sm font-bold text-orokin-bright">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>{lang === 'zh' ? '即時配卡數值試算' : 'Live Calculated Stats'}</span>
          </h3>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onPinBaseline}
              className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors ${
                isPinnedForCurrent
                  ? 'border-void bg-void/15 text-void'
                  : 'border-border bg-surface text-ink-muted hover:border-orokin hover:text-ink'
              }`}
            >
              <Pin className="h-3 w-3" aria-hidden="true" />
              <span>
                {isPinnedForCurrent
                  ? (lang === 'zh' ? '更新基準 A' : 'Update Pin A')
                  : (lang === 'zh' ? '釘選基準 A' : 'Pin Baseline A')}
              </span>
            </button>
            {isPinnedForCurrent && (
              <button
                type="button"
                onClick={onClearBaseline}
                aria-label="Clear Baseline A"
                className="rounded-lg border border-border bg-surface p-1 text-ink-muted hover:text-danger"
              >
                <PinOff className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {/* A/B Build Comparison Strip */}
        {isPinnedForCurrent && pinnedBaseline && (
          <div className="rounded-xl border border-void/40 bg-void/10 px-3 py-2 text-[11px]">
            <div className="font-bold text-void mb-1">
              {lang === 'zh' ? 'A/B 配卡即時對比 (目前 B vs 基準 A)' : 'A/B Comparison (Current B vs Pin A)'}
            </div>
            {itemKind === 'weapon' && wpModdedStats && pinnedBaseline.weaponStats && (
              <div className="flex flex-wrap gap-2 font-mono">
                {(() => {
                  const bBurst = pinnedBaseline.weaponStats.burstDps
                  const dBurst = bBurst > 0 ? ((wpModdedStats.burstDps - bBurst) / bBurst) * 100 : 0
                  const bSust = pinnedBaseline.weaponStats.sustainedDps
                  const dSust = bSust > 0 ? ((wpModdedStats.sustainedDps - bSust) / bSust) * 100 : 0
                  const bTgt = pinnedBaseline.targetDps?.effectiveBurstDps ?? bBurst
                  const curTgt = targetDpsResult?.effectiveBurstDps ?? wpModdedStats.burstDps
                  const dTgt = bTgt > 0 ? ((curTgt - bTgt) / bTgt) * 100 : 0
                  return (
                    <>
                      <span className={`inline-flex items-center gap-1 ${dBurst > 0.05 ? 'text-success font-bold' : dBurst < -0.05 ? 'text-danger font-bold' : 'text-ink-muted'}`}>
                        <span>Burst: {dBurst > 0 ? '+' : ''}{dBurst.toFixed(1)}%</span>
                        <DeltaMiniBar pct={dBurst} />
                      </span>
                      <span className={`inline-flex items-center gap-1 ${dSust > 0.05 ? 'text-success font-bold' : dSust < -0.05 ? 'text-danger font-bold' : 'text-ink-muted'}`}>
                        <span>Sust: {dSust > 0 ? '+' : ''}{dSust.toFixed(1)}%</span>
                        <DeltaMiniBar pct={dSust} />
                      </span>
                      <span className={`inline-flex items-center gap-1 ${dTgt > 0.05 ? 'text-success font-bold' : dTgt < -0.05 ? 'text-danger font-bold' : 'text-ink-muted'}`}>
                        <span>Target: {dTgt > 0 ? '+' : ''}{dTgt.toFixed(1)}%</span>
                        <DeltaMiniBar pct={dTgt} />
                      </span>
                    </>
                  )
                })()}
              </div>
            )}
            {itemKind === 'warframe' && wfModdedStats && pinnedBaseline.warframeStats && (
              <div className="flex flex-wrap gap-2 font-mono">
                {(() => {
                  const bEhp = pinnedBaseline.warframeStats.effectiveHp
                  const dEhp = bEhp > 0 ? ((wfModdedStats.effectiveHp - bEhp) / bEhp) * 100 : 0
                  const dStr = wfModdedStats.abilityStrength - pinnedBaseline.warframeStats.abilityStrength
                  const dDur = wfModdedStats.abilityDuration - pinnedBaseline.warframeStats.abilityDuration
                  return (
                    <>
                      <span className={`inline-flex items-center gap-1 ${dEhp > 0.05 ? 'text-success font-bold' : dEhp < -0.05 ? 'text-danger font-bold' : 'text-ink-muted'}`}>
                        <span>EHP: {dEhp > 0 ? '+' : ''}{dEhp.toFixed(1)}%</span>
                        <DeltaMiniBar pct={dEhp} />
                      </span>
                      <span className={`inline-flex items-center gap-1 ${dStr > 0 ? 'text-success font-bold' : dStr < 0 ? 'text-danger font-bold' : 'text-ink-muted'}`}>
                        <span>STR: {dStr > 0 ? '+' : ''}{dStr}%</span>
                        <DeltaMiniBar pct={dStr} />
                      </span>
                      <span className={`inline-flex items-center gap-1 ${dDur > 0 ? 'text-success font-bold' : dDur < 0 ? 'text-danger font-bold' : 'text-ink-muted'}`}>
                        <span>DUR: {dDur > 0 ? '+' : ''}{dDur}%</span>
                        <DeltaMiniBar pct={dDur} />
                      </span>
                    </>
                  )
                })()}
              </div>
            )}
          </div>
        )}

        {/* Warframe Stats */}
        {hasWarframe && wfBaseStats && wfModdedStats && (
          <div className="space-y-2 text-xs">
            {[
              { label: lang === 'zh' ? '生命值 Health' : 'Health', base: wfBaseStats.health, mod: wfModdedStats.health },
              { label: lang === 'zh' ? '護盾 Shield' : 'Shield', base: wfBaseStats.shield, mod: wfModdedStats.shield },
              { label: lang === 'zh' ? '護甲 Armor' : 'Armor', base: wfBaseStats.armor, mod: wfModdedStats.armor, suffix: ` (${wfModdedStats.armorDrPercent}% DR)` },
              { label: lang === 'zh' ? '有效生命 EHP' : 'Effective HP', base: wfBaseStats.effectiveHp, mod: wfModdedStats.effectiveHp },
              { label: lang === 'zh' ? '能量上限 Energy' : 'Energy', base: wfBaseStats.energy, mod: wfModdedStats.energy },
              { label: lang === 'zh' ? '技能強度 Strength' : 'Strength', base: wfBaseStats.abilityStrength, mod: wfModdedStats.abilityStrength, unit: '%', isAbilityStat: true },
              { label: lang === 'zh' ? '技能持續 Duration' : 'Duration', base: wfBaseStats.abilityDuration, mod: wfModdedStats.abilityDuration, unit: '%', isAbilityStat: true },
              { label: lang === 'zh' ? '技能效率 Efficiency' : 'Efficiency', base: wfBaseStats.abilityEfficiency, mod: wfModdedStats.abilityEfficiency, unit: '%', isAbilityStat: true },
              { label: lang === 'zh' ? '技能範圍 Range' : 'Range', base: wfBaseStats.abilityRange, mod: wfModdedStats.abilityRange, unit: '%', isAbilityStat: true },
            ].map((row) => {
              const diff = row.mod - row.base
              const barPct = Math.min(100, Math.round((row.mod / 300) * 100))
              return (
                <div key={row.label} className="border-b border-border/40 pb-1.5 space-y-1">
                  <div className="flex items-center justify-between">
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
                  {row.isAbilityStat && (
                    <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-surface">
                      <span
                        className="absolute inset-y-0 w-0.5 bg-ink-muted/50"
                        style={{ left: '33.3%' }}
                        title="100% baseline"
                      />
                      <div
                        className={`h-full transition-all ${
                          row.mod > 100 ? 'bg-success' : row.mod < 100 ? 'bg-danger' : 'bg-orokin'
                        }`}
                        style={{ width: `${Math.max(4, barPct)}%` }}
                      />
                    </div>
                  )}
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

        {/* Weapon Stats */}
        {hasWeapon && wpBaseStats && wpModdedStats && (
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

            <div className="border-b border-border/40 pb-2 space-y-1.5">
              <div className="flex items-center justify-between">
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
              {/* 3-Tier Crit Progress Gauge (0-100-200-300%+) */}
              <div className="grid grid-cols-3 gap-1">
                {[0, 1, 2].map((segIdx) => {
                  const fill = Math.max(0, Math.min(1, wpModdedStats.critChance - segIdx))
                  const barColor =
                    segIdx === 0 ? 'bg-amber-400' : segIdx === 1 ? 'bg-orange-500' : 'bg-rose-500'
                  return (
                    <div key={segIdx} className="h-1.5 overflow-hidden rounded-full bg-surface">
                      <div
                        className={`h-full transition-all ${barColor}`}
                        style={{ width: `${Math.round(fill * 100)}%` }}
                      />
                    </div>
                  )
                })}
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
                      onClick={onToggleArmorStrip}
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
                      onClick={() => onSelectTarget(tgt.id)}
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

            {/* Auto-Combined Elemental Breakdown + Status Weighting Bar */}
            <div className="pt-2 border-t border-border/40 space-y-2">
              <div className="flex items-center justify-between text-[11px] text-ink-muted">
                <span>{lang === 'zh' ? '傷害與異常權重分布 (依槽位順序)' : 'Damage & Status Weighting (Slot Order)'}</span>
              </div>
              {(() => {
                const totalDmg = wpModdedStats.combinedElements.reduce((s, e) => s + e.amount, 0)
                return (
                  <>
                    {totalDmg > 0 && (
                      <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-surface">
                        {wpModdedStats.combinedElements.map((el) => {
                          const sharePct = (el.amount / totalDmg) * 100
                          return (
                            <div
                              key={el.id}
                              title={`${lang === 'zh' ? el.zh : el.en} ${Math.round(sharePct)}%`}
                              className={`h-full transition-all ${ELEMENT_BAR_COLORS[el.id] ?? 'bg-orokin'}`}
                              style={{ width: `${Math.max(2, sharePct)}%` }}
                            />
                          )
                        })}
                      </div>
                    )}
                    <div className="flex flex-wrap gap-1.5">
                      {wpModdedStats.combinedElements.map((el) => {
                        const sharePct = totalDmg > 0 ? Math.round((el.amount / totalDmg) * 100) : 0
                        return (
                          <span
                            key={el.id}
                            className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold ${
                              el.isCombined
                                ? 'border-orokin/50 bg-orokin/10 text-orokin-bright'
                                : 'border-border bg-surface text-void'
                            }`}
                          >
                            <ElementIcon element={el.id} className="h-3.5 w-3.5" />
                            <span>
                              {lang === 'zh' ? el.zh : el.en}: {el.amount} ({sharePct}%)
                            </span>
                          </span>
                        )
                      })}
                    </div>
                  </>
                )
              })()}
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

        {/* Market Reference Cost */}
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
            onClick={onSaveBuild}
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
            onClick={onShareUrl}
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
  )
}
