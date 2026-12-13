import { Trash2 } from 'lucide-react'
import { ARCHON_SHARD_CATALOG, getShardColorMeta } from '../../data/curated/shards'
import { useAppStore } from '../../hooks/useAppStore'
import { pickText } from '../../i18n/translations'
import type {
  ArchonShardColor,
  CustomRivenConfig,
  EquippedArchonShard,
  RivenStatKey,
} from '../../types/warframe'
import { ModalDialog } from '../common/ModalDialog'

const RIVEN_STAT_OPTIONS: { key: RivenStatKey; zh: string; en: string }[] = [
  { key: 'critChance', zh: '暴擊率 Crit Chance', en: 'Crit Chance' },
  { key: 'critMultiplier', zh: '暴擊傷害 Crit Damage', en: 'Crit Damage' },
  { key: 'multishot', zh: '多重射擊 Multishot', en: 'Multishot' },
  { key: 'baseDamage', zh: '基礎傷害 Damage', en: 'Base Damage' },
  { key: 'statusChance', zh: '觸發機率 Status Chance', en: 'Status Chance' },
  { key: 'fireRate', zh: '射速 / 攻速 Fire Rate', en: 'Fire Rate / Attack Speed' },
  { key: 'toxin', zh: '毒素傷害 Toxin', en: 'Toxin' },
  { key: 'cold', zh: '冰凍傷害 Cold', en: 'Cold' },
  { key: 'heat', zh: '火焰傷害 Heat', en: 'Heat' },
  { key: 'electricity', zh: '電擊傷害 Electricity', en: 'Electricity' },
  { key: 'slash', zh: '切割傷害 Slash', en: 'Slash' },
  { key: 'puncture', zh: '穿刺傷害 Puncture', en: 'Puncture' },
  { key: 'impact', zh: '衝擊傷害 Impact', en: 'Impact' },
]

export function RivenEditorModal({
  open,
  onClose,
  riven,
  onChange,
}: {
  open: boolean
  onClose: () => void
  riven: CustomRivenConfig
  onChange: (next: CustomRivenConfig) => void
}) {
  const { lang } = useAppStore()

  const paddedStats = Array.from({ length: 4 }, (_, i) => riven.stats[i] ?? null)

  const updateStat = (idx: number, nextKey: RivenStatKey, nextPercent: number) => {
    const next = [...paddedStats]
    next[idx] = { key: nextKey, percent: nextPercent }
    onChange({
      ...riven,
      enabled: true,
      stats: next.filter((s): s is { key: RivenStatKey; percent: number } => Boolean(s && s.percent !== 0)),
    })
  }

  const removeStat = (idx: number) => {
    const next = paddedStats.filter((_, i) => i !== idx).filter((s): s is { key: RivenStatKey; percent: number } => Boolean(s))
    onChange({ ...riven, stats: next })
  }

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={lang === 'zh' ? '自訂裂罅 Mod（紫卡）詞條模擬' : 'Custom Riven Mod Stat Editor'}
      subtitle={
        lang === 'zh'
          ? '輸入最多 3 項正詞條與 1 項負詞條（負數），即時併入武器元素合成與 DPS 試算。'
          : 'Enter up to 3 positive stats + 1 optional negative curse (negative %).'
      }
      variant="sheet"
      maxWidthClass="max-w-xl"
    >
      <div className="space-y-4">
        {/* Quick Presets */}
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() =>
              onChange({
                enabled: true,
                stats: [
                  { key: 'critChance', percent: 150 },
                  { key: 'critMultiplier', percent: 120 },
                  { key: 'multishot', percent: 90 },
                ],
              })
            }
            className="rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium text-orokin-bright hover:border-orokin"
          >
            {lang === 'zh' ? '預設：雙暴多重' : 'Preset: CC + CD + MS'}
          </button>
          <button
            type="button"
            onClick={() =>
              onChange({
                enabled: true,
                stats: [
                  { key: 'toxin', percent: 90 },
                  { key: 'cold', percent: 90 },
                  { key: 'multishot', percent: 90 },
                ],
              })
            }
            className="rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium text-void hover:border-orokin"
          >
            {lang === 'zh' ? '預設：毒冰病毒 + 多重' : 'Preset: Viral + MS'}
          </button>
        </div>

        {/* 4 Stat Rows (3 Pos + 1 Neg) */}
        <div className="space-y-2.5">
          {[0, 1, 2, 3].map((idx) => {
            const current = paddedStats[idx]
            const isNegRow = idx === 3
            return (
              <div
                key={idx}
                className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-2.5 text-xs"
              >
                <span
                  className={`w-14 shrink-0 font-bold ${
                    isNegRow ? 'text-danger' : 'text-success'
                  }`}
                >
                  {isNegRow
                    ? (lang === 'zh' ? '負詞條' : 'Curse')
                    : (lang === 'zh' ? `詞條 ${idx + 1}` : `Stat ${idx + 1}`)}
                </span>

                <select
                  value={current?.key ?? 'critChance'}
                  aria-label={`Riven Stat ${idx + 1}`}
                  onChange={(e) =>
                    updateStat(
                      idx,
                      e.target.value as RivenStatKey,
                      current?.percent ?? (isNegRow ? -40 : 100)
                    )
                  }
                  className="min-w-0 flex-1 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs text-ink"
                >
                  {RIVEN_STAT_OPTIONS.map((opt) => (
                    <option key={opt.key} value={opt.key}>
                      {lang === 'zh' ? opt.zh : opt.en}
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    step="5"
                    value={current?.percent ?? 0}
                    aria-label={`Riven Stat ${idx + 1} Percent`}
                    onChange={(e) =>
                      updateStat(
                        idx,
                        current?.key ?? 'critChance',
                        Number(e.target.value) || 0
                      )
                    }
                    className="w-20 rounded-lg border border-border bg-surface px-2 py-1.5 text-right font-mono text-xs text-ink"
                  />
                  <span className="text-ink-muted">%</span>
                  {current && (
                    <button
                      type="button"
                      onClick={() => removeStat(idx)}
                      aria-label="Clear Riven Stat"
                      className="rounded-lg p-1.5 text-ink-muted hover:text-danger"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              onChange({ enabled: false, stats: [] })
              onClose()
            }}
            className="rounded-xl border border-danger/40 bg-danger/10 px-3.5 py-2 text-xs font-semibold text-danger"
          >
            {lang === 'zh' ? '清除並停用' : 'Clear & Disable'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-orokin px-4 py-2 text-xs font-semibold text-on-orokin hover:bg-orokin-bright"
          >
            {lang === 'zh' ? '套用完成' : 'Done'}
          </button>
        </div>
      </div>
    </ModalDialog>
  )
}

export function ArchonShardModal({
  open,
  onClose,
  current,
  onSelect,
}: {
  open: boolean
  onClose: () => void
  current: EquippedArchonShard | null
  onSelect: (next: EquippedArchonShard | null) => void
}) {
  const { lang } = useAppStore()
  const activeColor: ArchonShardColor = current?.color ?? 'crimson'
  const colorMeta = getShardColorMeta(activeColor)
  const isTau = current?.tauforged ?? true

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={lang === 'zh' ? '裝配執政官源力石 (Archon Shard)' : 'Equip Archon Shard'}
      subtitle={
        lang === 'zh'
          ? '選擇顏色、一般／Tau 鑄造等級與加成屬性'
          : 'Pick Shard color, Normal/Tauforged tier, and bonus effect'
      }
      variant="sheet"
      maxWidthClass="max-w-xl"
    >
      <div className="space-y-4">
        {/* Color Pills + Tauforged Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {ARCHON_SHARD_CATALOG.map((meta) => (
              <button
                key={meta.color}
                type="button"
                onClick={() =>
                  onSelect({
                    color: meta.color,
                    bonusId: meta.bonuses[0].id,
                    tauforged: isTau,
                  })
                }
                className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold ${
                  activeColor === meta.color
                    ? 'border-orokin bg-orokin/15 text-ink ring-1 ring-orokin'
                    : 'border-border bg-card text-ink-muted hover:text-ink'
                }`}
              >
                <span className={`h-2.5 w-2.5 rounded-full ${meta.dotClass}`} />
                <span>{pickText(meta.name, lang)}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              onSelect({
                color: activeColor,
                bonusId: current?.bonusId ?? colorMeta.bonuses[0].id,
                tauforged: !isTau,
              })
            }
            className={`rounded-xl border px-3 py-1.5 text-xs font-bold ${
              isTau
                ? 'border-orokin bg-orokin text-on-orokin'
                : 'border-border bg-surface text-ink-muted'
            }`}
          >
            {isTau ? (lang === 'zh' ? '★ Tau 鑄造 (1.5x)' : '★ Tauforged (1.5x)') : (lang === 'zh' ? '一般品質 (1x)' : 'Normal (1x)')}
          </button>
        </div>

        {/* Bonus List */}
        <div className="space-y-2">
          {colorMeta.bonuses.map((b) => {
            const val = isTau ? b.tauVal : b.normalVal
            const active = current?.color === activeColor && current?.bonusId === b.id
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => {
                  onSelect({ color: activeColor, bonusId: b.id, tauforged: isTau })
                  onClose()
                }}
                className={`flex w-full items-center justify-between rounded-xl border p-3 text-left text-xs transition-colors ${
                  active ? 'border-orokin bg-orokin/10' : 'border-border bg-card hover:border-orokin'
                }`}
              >
                <span className="font-semibold text-ink">{pickText(b.label, lang)}</span>
                <span className="font-mono font-bold text-orokin-bright">
                  +{val}{b.unit}
                </span>
              </button>
            )
          })}
        </div>

        {current && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                onSelect(null)
                onClose()
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-danger/50 bg-danger/10 px-3 py-1.5 text-xs font-semibold text-danger"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lang === 'zh' ? '卸下此源力石' : 'Remove Shard'}</span>
            </button>
          </div>
        )}
      </div>
    </ModalDialog>
  )
}
