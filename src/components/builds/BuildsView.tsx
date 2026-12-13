import { BookOpen, SlidersHorizontal } from 'lucide-react'
import { useAppStore } from '../../hooks/useAppStore'
import { UI_STRINGS, pickText } from '../../i18n/translations'
import { BuildSimulatorPanel } from './BuildSimulatorPanel'
import { CuratedBuildsPanel } from './CuratedBuildsPanel'

export function BuildsView() {
  const { lang, buildsMode, setBuildsMode, setFocusedId } = useAppStore()

  return (
    <div className="space-y-4">
      {/* Prominent Mode Switcher: Curated Guides <-> Build Simulator */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <div className="inline-flex rounded-xl border border-border bg-card p-1 gap-1">
          <button
            type="button"
            onClick={() => {
              setFocusedId(null)
              setBuildsMode('curated')
            }}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors ${
              buildsMode === 'curated'
                ? 'bg-orokin text-on-orokin shadow-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>{pickText(UI_STRINGS.buildsSub.curated, lang)}</span>
          </button>

          <button
            type="button"
            onClick={() => setBuildsMode('simulator')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors ${
              buildsMode === 'simulator'
                ? 'bg-orokin text-on-orokin shadow-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            <span>{pickText(UI_STRINGS.buildsSub.simulator, lang)}</span>
          </button>
        </div>

        <p className="text-xs text-ink-muted">
          {buildsMode === 'curated'
            ? (lang === 'zh' ? '點擊「載入模擬器微調」可直接帶入該套配置自由試算！' : 'Click "Load in Simulator" on any build to customize freely.')
            : (lang === 'zh' ? '支援 119 款戰甲與 568 款武器即時容量與 DPS 模擬' : '119 Warframes & 568 Weapons with live capacity & DPS math')}
        </p>
      </div>

      {buildsMode === 'curated' ? <CuratedBuildsPanel /> : <BuildSimulatorPanel />}
    </div>
  )
}
