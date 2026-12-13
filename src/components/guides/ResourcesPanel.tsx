import { useMemo, useState } from 'react'
import { Bookmark, Check, Plus, Sparkles, Zap } from 'lucide-react'
import { RESOURCE_GUIDES } from '../../data/curated/resources'
import { useAppStore } from '../../hooks/useAppStore'
import { UI_STRINGS, pickText } from '../../i18n/translations'
import type { ResourceCategory, WorldstateData } from '../../types/warframe'
import { BilingualTextLine, CopyButton } from '../common/BilingualLabel'

export function ResourcesPanel({ worldstate }: { worldstate: WorldstateData }) {
  const {
    lang,
    playerFilter,
    farmingList,
    addResourceToFarm,
    focusedId,
    setFocusedId,
    bookmarkedIds,
    toggleBookmark,
  } = useAppStore()

  const [category, setCategory] = useState<'all' | ResourceCategory>('all')
  const [filterText, setFilterText] = useState('')

  const preferEndgame = playerFilter.stage === 'steel_path' || playerFilter.party === 'squad'

  const filtered = useMemo(() => {
    const q = filterText.trim().toLowerCase()
    return RESOURCE_GUIDES.filter((r) => {
      if (focusedId && r.id === focusedId) return true
      if (category !== 'all' && r.category !== category) return false
      if (!q) return true
      return [r.name.zh, r.name.en, ...r.aliases, r.starterMethod.planet.en, r.endgameMethod.planet.en]
        .join(' ')
        .toLowerCase()
        .includes(q)
    })
  }, [category, filterText, focusedId])

  const categories: { id: 'all' | ResourceCategory; label: string }[] = [
    { id: 'all', label: lang === 'zh' ? '全部資源' : 'All' },
    { id: 'rare', label: lang === 'zh' ? '核心稀有材料' : 'Rare' },
    { id: 'endgame', label: lang === 'zh' ? '後期核心/Endo' : 'Endgame / Endo' },
    { id: 'open_world', label: lang === 'zh' ? '扎日曼/實驗室' : 'Zariman / Labs' },
    { id: 'common', label: lang === 'zh' ? '大量常駐耗材' : 'Bulk / Credits' },
  ]

  return (
    <div className="space-y-4">
      {focusedId && (
        <div className="flex items-center justify-between rounded-xl border border-orokin/40 bg-orokin/10 px-3 py-2 text-xs">
          <span className="text-orokin-bright">
            {lang === 'zh' ? '已定位搜尋項目，點擊右側顯示全部資源。' : 'Focused on search result.'}
          </span>
          <button
            type="button"
            onClick={() => setFocusedId(null)}
            className="rounded-lg border border-orokin/50 px-2.5 py-1 font-semibold text-orokin-bright hover:bg-orokin/20"
          >
            {lang === 'zh' ? '顯示全部' : 'Show All'}
          </button>
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setFocusedId(null)
                setCategory(c.id)
              }}
              className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                category === c.id && !focusedId
                  ? 'border-orokin bg-orokin text-on-orokin font-semibold'
                  : 'border-border bg-card text-ink-muted hover:text-ink'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={filterText}
          onChange={(e) => {
            setFocusedId(null)
            setFilterText(e.target.value)
          }}
          placeholder={lang === 'zh' ? '篩選資源名稱或星球...' : 'Filter resource or planet...'}
          className="w-full sm:w-56 rounded-xl border border-border bg-surface px-3 py-2 text-xs text-ink placeholder:text-ink-muted focus:border-orokin focus:outline-none"
        />
      </div>

      {/* Resource Cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {filtered.map((res) => {
          const inTodo = farmingList.some((i) => i.id === res.id)
          const isBookmarked = bookmarkedIds.includes(res.id)
          const activeFissure = worldstate.fissures.find((f) =>
            f.node.toLowerCase().includes(res.endgameMethod.planetKey.toLowerCase()) ||
            f.node.toLowerCase().includes(res.starterMethod.planetKey.toLowerCase())
          )

          return (
            <article
              key={res.id}
              className="flex flex-col justify-between rounded-2xl border border-border bg-card p-4 shadow-sm"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-ink">
                      <BilingualTextLine text={res.name} inline />
                    </h2>
                    {activeFissure && (
                      <div className="mt-1 inline-flex items-center gap-1 rounded-md border border-void/40 bg-void/10 px-2 py-0.5 text-[11px] font-medium text-void">
                        <Zap className="h-3 w-3" aria-hidden="true" />
                        <span>
                          {lang === 'zh'
                            ? `目前該星球有裂縫：${activeFissure.tier} ${activeFissure.missionType} (${activeFissure.node})`
                            : `Active Fissure: ${activeFissure.tier} ${activeFissure.missionType} (${activeFissure.node})`}
                        </span>
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleBookmark(res.id)}
                    aria-label={isBookmarked ? 'Remove bookmark' : 'Add bookmark'}
                    className={`rounded-xl border p-2 transition-colors ${
                      isBookmarked
                        ? 'border-orokin bg-orokin/15 text-orokin-bright'
                        : 'border-border bg-surface text-ink-muted hover:text-ink'
                    }`}
                  >
                    <Bookmark className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <p className="rounded-xl border border-border/60 bg-surface/70 px-3 py-2 text-xs text-ink-muted">
                  {pickText(res.dropNote, lang)}
                </p>

                {/* Two Methods Comparison: Highlight recommended by playerFilter */}
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {/* Starter / Solo */}
                  <div
                    className={`rounded-xl border p-3 ${
                      !preferEndgame
                        ? 'border-orokin/60 bg-orokin/5'
                        : 'border-border/70 bg-surface/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[11px] font-bold uppercase tracking-wide text-orokin-bright">
                        {lang === 'zh' ? '開荒 / 單刷推薦' : 'Starter / Solo'}
                      </span>
                      {!preferEndgame && (
                        <span className="rounded bg-orokin px-1.5 py-0.5 text-[10px] font-bold text-on-orokin">
                          {lang === 'zh' ? '符合目前狀態' : 'Matched'}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-xs font-semibold text-ink">
                      {pickText(res.starterMethod.node, lang)}
                    </div>
                    <div className="text-[11px] text-void">
                      {pickText(res.starterMethod.planet, lang)} · {pickText(res.starterMethod.missionType, lang)}
                    </div>
                    <p className="mt-1.5 text-[11px] text-ink-muted">
                      {pickText(res.starterMethod.steps, lang)}
                    </p>
                    <div className="mt-2 text-[11px] font-medium text-success">
                      {pickText(res.starterMethod.rateTip, lang)}
                    </div>
                  </div>

                  {/* Endgame / Squad */}
                  <div
                    className={`rounded-xl border p-3 ${
                      preferEndgame
                        ? 'border-orokin/60 bg-orokin/5'
                        : 'border-border/70 bg-surface/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[11px] font-bold uppercase tracking-wide text-void">
                        {lang === 'zh' ? '鋼韌 / 組隊速刷' : 'Steel Path / Squad'}
                      </span>
                      {preferEndgame && (
                        <span className="rounded bg-orokin px-1.5 py-0.5 text-[10px] font-bold text-on-orokin">
                          {lang === 'zh' ? '符合目前狀態' : 'Matched'}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-xs font-semibold text-ink">
                      {pickText(res.endgameMethod.node, lang)}
                    </div>
                    <div className="text-[11px] text-void">
                      {pickText(res.endgameMethod.planet, lang)} · {pickText(res.endgameMethod.missionType, lang)}
                    </div>
                    <p className="mt-1.5 text-[11px] text-ink-muted">
                      {pickText(res.endgameMethod.steps, lang)}
                    </p>
                    <div className="mt-2 text-[11px] font-medium text-success">
                      {pickText(res.endgameMethod.rateTip, lang)}
                    </div>
                  </div>
                </div>

                {/* Loot Frames */}
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <Sparkles className="h-3.5 w-3.5 text-orokin" aria-hidden="true" />
                  <span className="text-ink-muted">
                    {lang === 'zh' ? '推薦戰甲：' : 'Frames:'}
                  </span>
                  {res.lootFrames.map((f) => (
                    <span key={f} className="rounded-md border border-border bg-surface px-2 py-0.5 text-[11px] font-medium text-ink">
                      {f}
                    </span>
                  ))}
                  {playerFilter.hasLootFrame && (
                    <span className="text-[11px] text-success">
                      {lang === 'zh' ? '（已啟用打寶甲加成）' : '(Loot Frame active)'}
                    </span>
                  )}
                </div>
              </div>

              {/* Footer Actions */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3">
                <button
                  type="button"
                  onClick={() => addResourceToFarm(res)}
                  disabled={inTodo}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                    inTodo
                      ? 'border border-success/40 bg-success/15 text-success'
                      : 'bg-orokin text-on-orokin hover:bg-orokin-bright'
                  }`}
                >
                  {inTodo ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Plus className="h-3.5 w-3.5" aria-hidden="true" />}
                  <span>
                    {inTodo ? pickText(UI_STRINGS.actions.inTodo, lang) : pickText(UI_STRINGS.actions.addTodo, lang)}
                  </span>
                </button>

                <CopyButton value={pickText(res.recruitText, lang)} />
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
