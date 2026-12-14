import { useState } from 'react'
import { Flame, Plus, Sparkles, Trash2 } from 'lucide-react'
import { useAppStore } from '../../hooks/useAppStore'
import { calculateValenceFusionPlan } from '../../utils/valenceFusion'

export function ValenceFusionCard() {
  const { lang } = useAppStore()
  const [basePct, setBasePct] = useState<number>(35)
  const [extraCopies, setExtraCopies] = useState<number[]>([])
  const [newCopyPct, setNewCopyPct] = useState<number>(25)

  const plan = calculateValenceFusionPlan(basePct, extraCopies)

  const addCopy = () => {
    setExtraCopies((prev) => [...prev, newCopyPct])
  }

  return (
    <section className="rounded-2xl border border-orokin/40 bg-card p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold text-orokin-bright">
            <Flame className="h-5 w-5" aria-hidden="true" />
            <span>
              {lang === 'zh'
                ? '赤毒 / 信條 / Coda 60% 效價融合計算機 (Valence Fusion)'
                : 'Kuva / Tenet / Coda 60% Valence Fusion Calculator'}
            </span>
          </h2>
          <p className="mt-0.5 text-xs text-ink-muted">
            {lang === 'zh'
              ? '系統永遠取較高數值 × 1.1（≥58.0% 自動進位滿 60%）。擁有 ≥52.8% 副本即可 1 次直接滿 60%！'
              : 'Keeps max(A, B) × 1.1 and rounds ≥58.0% straight to 60.0%. Any ≥52.8% roll reaches 60% in 1 fuse!'}
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-mono text-xs font-bold ${
            plan.isMaxed
              ? 'border-success bg-success/15 text-success'
              : 'border-orokin/50 bg-orokin/10 text-orokin-bright'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {plan.isMaxed
              ? (lang === 'zh' ? '已達成滿屬性 60%!' : 'MAXED 60%!')
              : (lang === 'zh'
                  ? `融合後 ${plan.currentResult}% · 還需 ${plan.extraFodderNeededFor60} 把狗糧滿 60%`
                  : `${plan.currentResult}% · ${plan.extraFodderNeededFor60} fodder needed`)}
          </span>
        </span>
      </div>

      {/* Main Slider + Numeric Input */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-border bg-surface p-3.5 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="valence-base-input" className="font-semibold text-ink">
              {lang === 'zh' ? '目前最高一把屬性 (%)' : 'Highest Owned Roll (%)'}
            </label>
            <div className="flex items-center gap-1.5">
              <input
                id="valence-base-input"
                type="number"
                min={25}
                max={60}
                step={0.1}
                value={basePct}
                onChange={(e) => setBasePct(Math.min(60, Math.max(25, Number(e.target.value) || 25)))}
                className="w-20 rounded-lg border border-border bg-card px-2 py-1 text-right font-mono text-xs font-bold text-orokin-bright focus:border-orokin focus:outline-none"
              />
              <span className="font-mono text-xs text-ink-muted">%</span>
            </div>
          </div>

          <input
            type="range"
            min={25}
            max={60}
            step={0.5}
            value={basePct}
            aria-label="Highest Owned Valence Percent"
            onChange={(e) => setBasePct(Number(e.target.value))}
            className="w-full accent-orokin"
          />

          <div className="flex flex-wrap gap-1.5 pt-1 text-[11px]">
            {[25, 35, 45, 52.8, 55].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setBasePct(preset)}
                className={`rounded-md border px-2 py-0.5 font-mono font-semibold ${
                  Math.abs(basePct - preset) < 0.05
                    ? 'border-orokin bg-orokin text-on-orokin'
                    : 'border-border bg-card text-ink-muted hover:text-ink'
                }`}
              >
                {preset}%
              </button>
            ))}
          </div>
        </div>

        {/* Extra Copies Manager */}
        <div className="rounded-xl border border-border bg-surface p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-ink">
              {lang === 'zh' ? `手中備用副本 (${extraCopies.length})` : `Extra Owned Copies (${extraCopies.length})`}
            </span>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min={25}
                max={60}
                step={0.1}
                value={newCopyPct}
                aria-label="Extra copy percentage"
                onChange={(e) => setNewCopyPct(Math.min(60, Math.max(25, Number(e.target.value) || 25)))}
                className="w-16 rounded-lg border border-border bg-card px-2 py-1 text-right font-mono text-xs text-ink"
              />
              <button
                type="button"
                onClick={addCopy}
                className="inline-flex items-center gap-1 rounded-lg bg-orokin px-2.5 py-1 text-xs font-semibold text-on-orokin hover:bg-orokin-bright"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{lang === 'zh' ? '加入副本' : 'Add Copy'}</span>
              </button>
            </div>
          </div>

          {extraCopies.length === 0 ? (
            <p className="text-[11px] text-ink-muted">
              {lang === 'zh'
                ? '可加入倉庫／埃莉諾商店看到的副本（例：加入 53% 會自動排成最佳融合順序）。'
                : 'Add extra copies from your Foundry or Eleanor’s Coda shop to preview optimal fusion.'}
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {extraCopies.map((val, idx) => (
                <span
                  key={`${val}-${idx}`}
                  className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-2 py-0.5 font-mono text-xs text-ink"
                >
                  <span>{val}%</span>
                  <button
                    type="button"
                    onClick={() => setExtraCopies((prev) => prev.filter((_, i) => i !== idx))}
                    aria-label="Remove copy"
                    className="text-ink-muted hover:text-danger"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                  </button>
                </span>
              ))}
            </div>
          )}

          {plan.steps.length > 0 && (
            <div className="border-t border-border/60 pt-2 space-y-1 text-[11px]">
              <div className="font-semibold text-void">
                {lang === 'zh' ? `最佳融合步驟 (先留最高 ${plan.startingHighest}% 當基底)：` : `Optimal Order (Base ${plan.startingHighest}%):`}
              </div>
              <div className="flex flex-wrap gap-1.5 font-mono">
                {plan.steps.map((st, idx) => (
                  <span key={idx} className="rounded bg-card px-2 py-0.5 border border-border/70 text-ink">
                    {st.from}% + {st.sacrifice}% → <strong className="text-orokin-bright">{st.result}%</strong>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
