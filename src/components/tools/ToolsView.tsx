import { CalendarCheck2, Clock, Flame } from 'lucide-react'
import { useAppStore } from '../../hooks/useAppStore'
import { UI_STRINGS, pickText } from '../../i18n/translations'
import type { WorldstateData } from '../../types/warframe'
import { ElementsPanel } from './ElementsPanel'
import { Weekly1999Panel } from './Weekly1999Panel'
import { WorldstatePanel } from './WorldstatePanel'

export function ToolsView({
  worldstate,
  wsLoading,
  onRefreshWs,
}: {
  worldstate: WorldstateData
  wsLoading: boolean
  onRefreshWs: () => void
}) {
  const { lang, toolsSubTab, setToolsSubTab } = useAppStore()

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
        <button
          type="button"
          onClick={() => setToolsSubTab('elements')}
          className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors ${
            toolsSubTab === 'elements'
              ? 'border-orokin bg-orokin text-on-orokin'
              : 'border-border bg-card text-ink-muted hover:text-ink'
          }`}
        >
          <Flame className="h-4 w-4" aria-hidden="true" />
          <span>{pickText(UI_STRINGS.toolsSub.elements, lang)}</span>
        </button>

        <button
          type="button"
          onClick={() => setToolsSubTab('worldstate')}
          className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors ${
            toolsSubTab === 'worldstate'
              ? 'border-orokin bg-orokin text-on-orokin'
              : 'border-border bg-card text-ink-muted hover:text-ink'
          }`}
        >
          <Clock className="h-4 w-4" aria-hidden="true" />
          <span>{pickText(UI_STRINGS.toolsSub.worldstate, lang)}</span>
        </button>

        <button
          type="button"
          onClick={() => setToolsSubTab('weekly')}
          className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors ${
            toolsSubTab === 'weekly'
              ? 'border-orokin bg-orokin text-on-orokin'
              : 'border-border bg-card text-ink-muted hover:text-ink'
          }`}
        >
          <CalendarCheck2 className="h-4 w-4" aria-hidden="true" />
          <span>{pickText(UI_STRINGS.toolsSub.weekly, lang)}</span>
        </button>
      </div>

      {toolsSubTab === 'elements' && <ElementsPanel />}
      {toolsSubTab === 'worldstate' && (
        <WorldstatePanel worldstate={worldstate} loading={wsLoading} onRefresh={onRefreshWs} />
      )}
      {toolsSubTab === 'weekly' && <Weekly1999Panel />}
    </div>
  )
}
