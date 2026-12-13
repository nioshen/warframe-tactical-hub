import { Users, User, Sparkles } from 'lucide-react'
import { useAppStore } from '../../hooks/useAppStore'
import { UI_STRINGS, pickText } from '../../i18n/translations'
import type { PlayerStage } from '../../types/warframe'

export function PlayerFilterBar({ compact = false }: { compact?: boolean }) {
  const { lang, playerFilter, setPlayerFilter } = useAppStore()

  const stages: { id: PlayerStage; label: string }[] = [
    { id: 'early', label: pickText(UI_STRINGS.playerFilter.early, lang) },
    { id: 'mid', label: pickText(UI_STRINGS.playerFilter.mid, lang) },
    { id: 'steel_path', label: pickText(UI_STRINGS.playerFilter.steelPath, lang) },
  ]

  return (
    <div className="rounded-2xl border border-border bg-card/85 p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-orokin">
          {pickText(UI_STRINGS.playerFilter.title, lang)}
        </span>
        {!compact && (
          <span className="text-xs text-ink-muted">
            {lang === 'zh'
              ? '設定後將自動為資源、Boss 與遺物攻略高亮最適合的方案'
              : 'Guides automatically highlight matching nodes & loadouts'}
          </span>
        )}
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        <div className="inline-flex flex-wrap rounded-xl border border-border bg-surface p-1 gap-1" role="group" aria-label="Progression stage">
          {stages.map((st) => {
            const active = playerFilter.stage === st.id
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setPlayerFilter({ ...playerFilter, stage: st.id })}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-orokin text-on-orokin font-semibold shadow-sm'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {st.label}
              </button>
            )
          })}
        </div>

        <div className="inline-flex rounded-xl border border-border bg-surface p-1 gap-1" role="group" aria-label="Party mode">
          <button
            type="button"
            onClick={() => setPlayerFilter({ ...playerFilter, party: 'solo' })}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
              playerFilter.party === 'solo'
                ? 'bg-void/20 text-void border border-void/40'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <User className="h-3.5 w-3.5" aria-hidden="true" />
            {pickText(UI_STRINGS.playerFilter.solo, lang)}
          </button>
          <button
            type="button"
            onClick={() => setPlayerFilter({ ...playerFilter, party: 'squad' })}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
              playerFilter.party === 'squad'
                ? 'bg-void/20 text-void border border-void/40'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            {pickText(UI_STRINGS.playerFilter.squad, lang)}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setPlayerFilter({ ...playerFilter, hasLootFrame: !playerFilter.hasLootFrame })}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
            playerFilter.hasLootFrame
              ? 'border-success/50 bg-success/15 text-success'
              : 'border-border bg-surface text-ink-muted hover:text-ink'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          {playerFilter.hasLootFrame
            ? pickText(UI_STRINGS.playerFilter.lootFrameOn, lang)
            : pickText(UI_STRINGS.playerFilter.lootFrameOff, lang)}
        </button>
      </div>
    </div>
  )
}
