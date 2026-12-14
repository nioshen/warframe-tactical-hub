import { useState } from 'react'
import { Atom, Flame, ShieldCheck } from 'lucide-react'
import { ELEMENT_COMBOS, FACTION_WEAKNESSES, STATUS_EFFECTS } from '../../data/curated/elements'
import { useAppStore } from '../../hooks/useAppStore'
import { pickText } from '../../i18n/translations'
import { BilingualTextLine } from '../common/BilingualLabel'
import { ElementBadge, ElementIcon } from '../common/WarframeIcons'
import { ValenceFusionCard } from './ValenceFusionCard'

const BASE_ELEMENTS = [
  { id: 'Heat', zh: '火焰 Heat', en: 'Heat', color: 'border-orange-500/50 bg-orange-500/15 text-orange-800 dark:text-orange-300' },
  { id: 'Cold', zh: '冰凍 Cold', en: 'Cold', color: 'border-sky-500/50 bg-sky-500/15 text-sky-800 dark:text-sky-300' },
  { id: 'Electricity', zh: '電擊 Electricity', en: 'Electricity', color: 'border-violet-500/50 bg-violet-500/15 text-violet-800 dark:text-violet-300' },
  { id: 'Toxin', zh: '毒素 Toxin', en: 'Toxin', color: 'border-emerald-500/50 bg-emerald-500/15 text-emerald-800 dark:text-emerald-300' },
]

export function ElementsPanel() {
  const { lang } = useAppStore()
  const [selectedBase, setSelectedBase] = useState<string[]>(['Toxin', 'Cold'])

  const toggleBase = (el: string) => {
    setSelectedBase((prev) => {
      if (prev.includes(el)) return prev.filter((x) => x !== el)
      if (prev.length >= 2) return [prev[1], el]
      return [...prev, el]
    })
  }

  const matchedCombo =
    selectedBase.length === 2
      ? ELEMENT_COMBOS.find(
          (c) => c.inputs.includes(selectedBase[0]) && c.inputs.includes(selectedBase[1])
        )
      : null

  return (
    <div className="space-y-6">
      {/* Interactive Element Synthesizer */}
      <section className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Atom className="h-5 w-5 text-orokin" aria-hidden="true" />
          <h2 className="text-base font-bold text-ink">
            {lang === 'zh' ? '複合元素合成模擬 ＋ Mod 槽位合成順序' : 'Elemental Synthesizer & Mod Order'}
          </h2>
        </div>

        <p className="text-xs text-ink-muted">
          {lang === 'zh'
            ? '任選 2 種基礎元素查看複合結果。遊戲內 Mod 合成順序為「由左上 → 右上 → 左下 → 右下」，武器原生自帶元素永遠排在最後（第 9 順位）！'
            : 'Pick 2 base elements to preview their combined element. Mod order reads Top-Left -> Top-Right -> Bottom-Left -> Bottom-Right, with innate weapon elements combining LAST.'}
        </p>

        <div className="flex flex-wrap gap-2">
          {BASE_ELEMENTS.map((el) => {
            const active = selectedBase.includes(el.id)
            return (
              <button
                key={el.id}
                type="button"
                onClick={() => toggleBase(el.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-all ${
                  active
                    ? `${el.color} ring-2 ring-orokin`
                    : 'border-border bg-surface text-ink-muted hover:text-ink'
                }`}
              >
                <ElementIcon element={el.id} className="h-4 w-4" />
                <span>{lang === 'zh' ? el.zh : el.en}</span>
              </button>
            )
          })}
        </div>

        {matchedCombo && (
          <div className={`rounded-xl border p-3.5 ${matchedCombo.colorClass}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-sm font-bold">
                <ElementIcon element={matchedCombo.id} className="h-4 w-4" />
                <span>
                  {selectedBase.join(' + ')} → <BilingualTextLine text={matchedCombo.name} inline />
                </span>
              </div>
              <span className="font-mono text-xs">Max Stacks: {matchedCombo.maxStacks}</span>
            </div>
            <p className="mt-1 text-xs">{pickText(matchedCombo.statusEffect, lang)}</p>
            <p className="mt-1 text-[11px] opacity-90">
              {lang === 'zh' ? '適用場景：' : 'Best vs: '}
              {pickText(matchedCombo.bestAgainst, lang)}
            </p>
          </div>
        )}

        {/* All 6 Combined Elements Grid */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 pt-1">
          {ELEMENT_COMBOS.map((c) => (
            <div key={c.id} className="rounded-xl border border-border/80 bg-surface/70 p-3 text-xs space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-bold text-ink">
                  <ElementIcon element={c.id} className="h-4 w-4" />
                  <BilingualTextLine text={c.name} inline />
                </span>
                <span className="font-mono text-[11px] text-orokin">{c.inputs.join(' + ')}</span>
              </div>
              <p className="text-ink-muted">{pickText(c.statusEffect, lang)}</p>
              <p className="text-[11px] text-void">{pickText(c.bestAgainst, lang)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Kuva / Tenet / Coda 60% Valence Fusion Calculator */}
      <ValenceFusionCard />

      {/* Post-Jade Shadows Faction Weakness Matrix */}
      <section className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-void" aria-hidden="true" />
          <h2 className="text-base font-bold text-ink">
            {lang === 'zh'
              ? '派系弱點速查表（Jade Shadows / 1999 最新統一標準）'
              : 'Faction Weakness Matrix (Post-Jade Shadows & 1999)'}
          </h2>
        </div>

        {/* Mobile Stacked Cards (zero horizontal clipping on narrow screens) */}
        <div className="space-y-2.5 md:hidden">
          {FACTION_WEAKNESSES.map((fac) => (
            <div key={fac.id} className="rounded-xl border border-border/70 bg-surface/70 p-3 text-xs space-y-2">
              <div>
                <div className="font-bold text-ink">{pickText(fac.faction, lang)}</div>
                <div className="text-[11px] text-ink-muted">{pickText(fac.subNote, lang)}</div>
              </div>
              <div className="flex flex-wrap items-center gap-1">
                {fac.weaknesses.map((w) => (
                  <ElementBadge key={w} label={`+${w}`} variant="weakness" />
                ))}
                {fac.resistances.map((r) => (
                  <ElementBadge key={r} label={`-${r}`} variant="resistance" />
                ))}
              </div>
              <div className="font-semibold text-orokin-bright">
                {lang === 'zh' ? '推薦：' : 'Use: '}
                {pickText(fac.recommendedCombo, lang)}
              </div>
              <p className="text-ink-muted leading-relaxed">{pickText(fac.armorShieldTip, lang)}</p>
            </div>
          ))}
        </div>

        {/* Desktop Full Matrix Table */}
        <div className="hidden md:block wf-table-wrap rounded-xl border border-border/70 bg-surface/60" tabIndex={0} role="region" aria-label="Faction Weakness Matrix">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border text-ink-muted bg-card/70">
              <tr>
                <th className="px-3 py-2.5 font-semibold">{lang === 'zh' ? '派系 Faction' : 'Faction'}</th>
                <th className="px-3 py-2.5 font-semibold">{lang === 'zh' ? '克制弱點 Weak' : 'Weaknesses'}</th>
                <th className="px-3 py-2.5 font-semibold">{lang === 'zh' ? '推薦配卡屬性' : 'Recommended Combo'}</th>
                <th className="px-3 py-2.5 font-semibold">{lang === 'zh' ? '實戰提示' : 'Combat Note'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {FACTION_WEAKNESSES.map((fac) => (
                <tr key={fac.id} className="hover:bg-card/40">
                  <td className="px-3 py-2.5 align-top">
                    <div className="font-bold text-ink">{pickText(fac.faction, lang)}</div>
                    <div className="text-[11px] text-ink-muted">{pickText(fac.subNote, lang)}</div>
                  </td>
                  <td className="px-3 py-2.5 align-top">
                    <div className="flex flex-wrap gap-1">
                      {fac.weaknesses.map((w) => (
                        <ElementBadge key={w} label={`+${w}`} variant="weakness" />
                      ))}
                      {fac.resistances.map((r) => (
                        <ElementBadge key={r} label={`-${r}`} variant="resistance" />
                      ))}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 align-top font-semibold text-orokin-bright">
                    {pickText(fac.recommendedCombo, lang)}
                  </td>
                  <td className="px-3 py-2.5 align-top text-ink-muted max-w-xs">
                    {pickText(fac.armorShieldTip, lang)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 13 Status Effects Reference */}
      <section className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Flame className="h-5 w-5 text-amber-700 dark:text-amber-400" aria-hidden="true" />
          <h2 className="text-base font-bold text-ink">
            {lang === 'zh' ? '13 種異常狀態（Status Effects）疊層效果速查' : 'All 13 Status Effects Reference'}
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {STATUS_EFFECTS.map((st) => (
            <div key={st.id} className="rounded-xl border border-border/70 bg-surface/70 p-3 text-xs space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-bold text-ink">
                  <ElementIcon element={st.id} className="h-3.5 w-3.5" />
                  <span>{pickText(st.name, lang)}</span>
                </span>
                <span className="font-mono text-[10px] text-void">Cap: {st.stackCap}</span>
              </div>
              <p className="text-ink-muted">{pickText(st.effect, lang)}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
