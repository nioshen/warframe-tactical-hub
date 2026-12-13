import { Gem, Pickaxe, Swords } from 'lucide-react'
import { useAppStore } from '../../hooks/useAppStore'
import { UI_STRINGS, pickText } from '../../i18n/translations'
import type { GuidesSubTab, WorldstateData } from '../../types/warframe'
import { PlayerFilterBar } from '../common/PlayerFilterBar'
import { BossesPanel } from './BossesPanel'
import { RelicsPanel } from './RelicsPanel'
import { ResourcesPanel } from './ResourcesPanel'

export function GuidesView({ worldstate }: { worldstate: WorldstateData }) {
  const { lang, guidesSubTab, setGuidesSubTab, setFocusedId } = useAppStore()

  const subTabs: { id: GuidesSubTab; label: string; icon: typeof Pickaxe }[] = [
    { id: 'resources', label: pickText(UI_STRINGS.guidesSub.resources, lang), icon: Pickaxe },
    { id: 'bosses', label: pickText(UI_STRINGS.guidesSub.bosses, lang), icon: Swords },
    { id: 'relics', label: pickText(UI_STRINGS.guidesSub.relics, lang), icon: Gem },
  ]

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
        {subTabs.map((t) => {
          const Icon = t.icon
          const active = guidesSubTab === t.id
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setFocusedId(null)
                setGuidesSubTab(t.id)
              }}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                active
                  ? 'border-orokin bg-orokin text-on-orokin'
                  : 'border-border bg-card text-ink-muted hover:text-ink'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{t.label}</span>
            </button>
          )
        })}
      </div>

      <PlayerFilterBar compact />

      {guidesSubTab === 'resources' && <ResourcesPanel worldstate={worldstate} />}
      {guidesSubTab === 'bosses' && <BossesPanel worldstate={worldstate} />}
      {guidesSubTab === 'relics' && <RelicsPanel worldstate={worldstate} />}
    </div>
  )
}
