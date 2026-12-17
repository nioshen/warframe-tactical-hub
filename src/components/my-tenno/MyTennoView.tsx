import { useState } from 'react'
import {
  Award,
  Bookmark,
  Camera,
  CheckCircle2,
  Circle,
  Clock,
  Cpu,
  ExternalLink,
  ListChecks,
  Minus,
  Plus,
  QrCode,
  Rocket,
  Trash2,
} from 'lucide-react'
import { BOSS_GUIDES } from '../../data/curated/bosses'
import { PRESET_BUILDS } from '../../data/curated/presetBuilds'
import { RESOURCE_GUIDES } from '../../data/curated/resources'
import { PROGRESSION_ROADMAP } from '../../data/curated/roadmap'
import { useAppStore } from '../../hooks/useAppStore'
import { pickText } from '../../i18n/translations'
import { encodeBuildToParam } from '../../utils/shareCodec'
import { getArgonDecayCountdown } from '../../utils/timeHelpers'
import { MasteryTrackerPanel } from './MasteryTrackerPanel'
import { ResourceOcrModal } from './ResourceOcrModal'
import { RoadmapModal } from './RoadmapModal'
import { SyncModal } from './SyncModal'

export function MyTennoView() {
  const {
    lang,
    farmingList,
    updateFarmCount,
    toggleFarmDone,
    removeFarmItem,
    bookmarkedIds,
    toggleBookmark,
    completedRoadmapIds,
    toggleRoadmapItem,
    savedBuilds,
    deleteSavedBuild,
    openSavedBuildInSimulator,
    setActiveTab,
    setGuidesSubTab,
    setBuildsMode,
    setToolsSubTab,
    setFocusedId,
    myTennoSubTab,
    setMyTennoSubTab,
    masteryMap,
    playerFilter,
    setPlayerFilter,
  } = useAppStore()

  const [syncOpen, setSyncOpen] = useState(false)
  const [roadmapOpen, setRoadmapOpen] = useState(false)
  const [resourceOcrOpen, setResourceOcrOpen] = useState(false)
  const [copiedBuildId, setCopiedBuildId] = useState<string | null>(null)

  const getMilestoneShortcut = (id: string): { labelZh: string; labelEn: string; go: () => void } | null => {
    if (id === 'rm-rhino-xoris') {
      return {
        labelZh: '看電池農法',
        labelEn: 'Orokin Cell',
        go: () => { setActiveTab('guides'); setGuidesSubTab('resources'); setFocusedId('orokin-cell') },
      }
    }
    if (id === 'rm-corrupted-mods') {
      return {
        labelZh: '查元素搭配',
        labelEn: 'Elements',
        go: () => { setActiveTab('tools'); setToolsSubTab('elements') },
      }
    }
    if (id === 'rm-unlock-arb') {
      return {
        labelZh: '查生息/Endo',
        labelEn: 'Endo / Vitus',
        go: () => { setActiveTab('guides'); setGuidesSubTab('resources'); setFocusedId('endo') },
      }
    }
    if (id === 'rm-unlock-sp') {
      return {
        labelZh: '鋼韌精華農法',
        labelEn: 'Steel Essence',
        go: () => { setActiveTab('guides'); setGuidesSubTab('resources'); setFocusedId('steel-essence') },
      }
    }
    if (id === 'rm-incarnon-circuit') {
      return {
        labelZh: '本週靈化輪替',
        labelEn: 'Circuit Rotation',
        go: () => { setActiveTab('tools'); setToolsSubTab('weekly') },
      }
    }
    if (id === 'rm-archon-shards') {
      return {
        labelZh: '執政官攻略卡',
        labelEn: 'Archon Guide',
        go: () => { setActiveTab('guides'); setGuidesSubTab('bosses'); setFocusedId('archon-hunt') },
      }
    }
    if (id === 'rm-1999-hex') {
      return {
        labelZh: '1999 週常與配卡',
        labelEn: '1999 & Weekly',
        go: () => { setActiveTab('tools'); setToolsSubTab('weekly') },
      }
    }
    return null
  }

  const totalMilestones = PROGRESSION_ROADMAP.reduce((acc, s) => acc + s.items.length, 0)
  const completedCount = completedRoadmapIds.length
  const progressPct = totalMilestones > 0 ? Math.round((completedCount / totalMilestones) * 100) : 0
  const masteredItemsCount = Object.values(masteryMap).filter((v) => v === 'mastered').length

  const syncRoadmapToFilter = () => {
    const hasSp = completedRoadmapIds.includes('rm-unlock-sp') || completedRoadmapIds.includes('rm-incarnon-circuit')
    const hasMid = completedRoadmapIds.includes('rm-unlock-arb') || completedRoadmapIds.includes('rm-sacrifice-new-war')
    setPlayerFilter({
      ...playerFilter,
      stage: hasSp ? 'steel_path' : hasMid ? 'mid' : 'early',
    })
  }

  const resolveBookmark = (id: string) => {
    const res = RESOURCE_GUIDES.find((r) => r.id === id)
    if (res) {
      return {
        label: lang === 'zh' ? res.name.zh : res.name.en,
        sub: lang === 'zh' ? '資源攻略' : 'Resource',
        jump: () => {
          setActiveTab('guides')
          setGuidesSubTab('resources')
          setFocusedId(res.id)
        },
      }
    }
    const boss = BOSS_GUIDES.find((b) => b.id === id)
    if (boss) {
      return {
        label: lang === 'zh' ? boss.name.zh : boss.name.en,
        sub: lang === 'zh' ? 'Boss 攻略' : 'Boss Guide',
        jump: () => {
          setActiveTab('guides')
          setGuidesSubTab('bosses')
          setFocusedId(boss.id)
        },
      }
    }
    const build = PRESET_BUILDS.find((p) => p.id === id)
    if (build) {
      return {
        label: lang === 'zh' ? build.name.zh : build.name.en,
        sub: lang === 'zh' ? '精選配卡' : 'Curated Build',
        jump: () => {
          setActiveTab('builds')
          setBuildsMode('curated')
          setFocusedId(build.id)
        },
      }
    }
    return null
  }

  return (
    <div className="space-y-6">
      {/* Top Action Strip: Sync + Roadmap */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4">
        <div>
          <h1 className="text-lg font-bold text-ink">
            {lang === 'zh' ? '我的 Tenno 戰術指揮台' : 'My Tenno Command Center'}
          </h1>
          <p className="text-xs text-ink-muted">
            {lang === 'zh'
              ? '本機自動儲存待農清單、自訂配卡與開荒進度，可隨時產生 QR Code 跨裝置同步。'
              : 'All progress is saved locally; sync between PC and mobile anytime via QR or JSON.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSyncOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-orokin px-3.5 py-2 text-xs font-semibold text-on-orokin hover:bg-orokin-bright"
          >
            <QrCode className="h-4 w-4" aria-hidden="true" />
            <span>{lang === 'zh' ? '跨裝置同步 / QR' : 'Sync / QR Code'}</span>
          </button>

          <button
            type="button"
            onClick={() => setRoadmapOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:border-orokin"
          >
            <Rocket className="h-4 w-4 text-void" aria-hidden="true" />
            <span>{lang === 'zh' ? '未來連動規劃' : 'Future Roadmap'}</span>
          </button>
        </div>
      </div>

      {/* Sub-Tab Toggle: Overview vs Mastery Tracker */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
        <button
          type="button"
          onClick={() => setMyTennoSubTab('overview')}
          className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors ${
            myTennoSubTab === 'overview'
              ? 'border-orokin bg-orokin text-on-orokin'
              : 'border-border bg-card text-ink-muted hover:text-ink'
          }`}
        >
          <ListChecks className="h-4 w-4" aria-hidden="true" />
          <span>{lang === 'zh' ? '指揮台與待農清單' : 'Overview & Lists'}</span>
        </button>

        <button
          type="button"
          onClick={() => setMyTennoSubTab('mastery')}
          className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors ${
            myTennoSubTab === 'mastery'
              ? 'border-orokin bg-orokin text-on-orokin'
              : 'border-border bg-card text-ink-muted hover:text-ink'
          }`}
        >
          <Award className="h-4 w-4" aria-hidden="true" />
          <span>
            {lang === 'zh'
              ? `精通段位追蹤 (${masteredItemsCount})`
              : `Mastery Tracker (${masteredItemsCount})`}
          </span>
        </button>
      </div>

      {myTennoSubTab === 'mastery' ? (
        <MasteryTrackerPanel />
      ) : (
        <>

      {/* Farming Todo List */}
      <section className="rounded-2xl border border-border bg-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-bold text-ink">
            <ListChecks className="h-5 w-5 text-orokin" aria-hidden="true" />
            <span>{lang === 'zh' ? `待農資源追蹤清單 (${farmingList.length})` : `Farming Tracker (${farmingList.length})`}</span>
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setResourceOcrOpen(true)}
              className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-2.5 py-1 text-xs font-semibold text-ink hover:border-orokin"
            >
              <Camera className="h-3.5 w-3.5 text-orokin" aria-hidden="true" />
              <span>{lang === 'zh' ? '截圖盤點 (OCR)' : 'Scan OCR'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('guides')
                setGuidesSubTab('resources')
              }}
              className="text-xs font-medium text-void hover:underline"
            >
              {lang === 'zh' ? '+ 去資源攻略加入' : '+ Add from Resources'}
            </button>
          </div>
        </div>

        {farmingList.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border/70 bg-surface/50 p-5 text-center text-xs text-ink-muted">
            {lang === 'zh'
              ? '目前清單為空。在「攻略 → 資源收集」點擊「加入待農清單」即可追蹤數量！'
              : 'Your farming list is empty. Add resources from Guides -> Resources.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {farmingList.map((item) => {
              const pct = Math.min(100, Math.round((item.current / Math.max(1, item.target)) * 100))
              return (
                <div
                  key={item.id}
                  className={`rounded-xl border p-3 space-y-2 ${
                    item.done ? 'border-success/50 bg-success/5' : 'border-border bg-surface/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => toggleFarmDone(item.id)}
                      className="flex min-w-0 items-center gap-2 text-left"
                    >
                      {item.done ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                      ) : (
                        <Circle className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                      )}
                      <span className={`truncate text-sm font-bold ${item.done ? 'line-through text-ink-muted' : 'text-ink'}`}>
                        {lang === 'zh' ? item.nameZh : item.nameEn}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => removeFarmItem(item.id)}
                      aria-label="Remove item"
                      className="rounded-lg p-1.5 text-ink-muted hover:text-danger"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-card">
                    <div
                      className={`h-full transition-all ${item.done ? 'bg-success' : 'bg-void'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  {item.id === 'argon-crystal' && !item.done && (() => {
                    const argon = getArgonDecayCountdown()
                    return (
                      <div
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-semibold ${
                          argon.isUrgent
                            ? 'border-danger/50 bg-danger/10 text-danger'
                            : 'border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300'
                        }`}
                      >
                        <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>{lang === 'zh' ? argon.textZh : argon.textEn}</span>
                      </div>
                    )
                  })()}

                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-ink-muted">
                      {item.current.toLocaleString()} / {item.target.toLocaleString()} ({pct}%)
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => updateFarmCount(item.id, -1)}
                        aria-label="Decrease count"
                        className="rounded-lg border border-border bg-card px-2 py-1 hover:border-orokin"
                      >
                        <Minus className="h-3 w-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateFarmCount(item.id, 1)}
                        aria-label="Increase count"
                        className="rounded-lg border border-border bg-card px-2 py-1 hover:border-orokin"
                      >
                        <Plus className="h-3 w-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateFarmCount(item.id, item.target >= 1000 ? 500 : 5)}
                        className="rounded-lg border border-border bg-card px-2 py-1 font-mono text-[11px] text-orokin-bright hover:border-orokin"
                      >
                        +{item.target >= 1000 ? 500 : 5}
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* Saved Custom Builds & Bookmarks */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-card p-4 space-y-3">
          <h2 className="flex items-center gap-2 text-base font-bold text-ink">
            <Cpu className="h-5 w-5 text-void" aria-hidden="true" />
            <span>{lang === 'zh' ? `我的模擬器配卡 (${savedBuilds.length})` : `Saved Simulator Builds (${savedBuilds.length})`}</span>
          </h2>
          {savedBuilds.length === 0 ? (
            <p className="text-xs text-ink-muted py-3">
              {lang === 'zh' ? '尚未儲存任何自訂配卡。前往「配卡 → 模擬器」即可儲存。' : 'No saved builds yet.'}
            </p>
          ) : (
            <div className="space-y-2">
              {savedBuilds.map((b) => (
                <div key={b.id} className="flex items-center justify-between gap-2 rounded-xl border border-border bg-surface p-2.5 text-xs">
                  <button
                    type="button"
                    onClick={() => openSavedBuildInSimulator(b)}
                    className="min-w-0 flex-1 text-left hover:text-orokin-bright"
                  >
                    <div className="truncate font-bold text-ink">{b.name}</div>
                    <div className="text-[11px] text-ink-muted capitalize">
                      {b.itemId} · {b.slotModIds.filter(Boolean).length}/8 Mods
                    </div>
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={async () => {
                        const url = `${window.location.origin}${window.location.pathname}?build=${encodeBuildToParam(b)}`
                        try { await navigator.clipboard.writeText(url) } catch {}
                        setCopiedBuildId(b.id)
                        window.setTimeout(() => setCopiedBuildId(null), 1500)
                      }}
                      className="rounded-lg border border-border bg-card px-2 py-1 text-[11px] text-void hover:border-orokin"
                    >
                      {copiedBuildId === b.id ? (lang === 'zh' ? '已複製' : 'Copied') : (lang === 'zh' ? '分享' : 'Share')}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteSavedBuild(b.id)}
                      aria-label="Delete build"
                      className="rounded-lg p-1.5 text-ink-muted hover:text-danger"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-card p-4 space-y-3">
          <h2 className="flex items-center gap-2 text-base font-bold text-ink">
            <Bookmark className="h-5 w-5 text-orokin" aria-hidden="true" />
            <span>{lang === 'zh' ? `收藏的攻略與配卡 (${bookmarkedIds.length})` : `Bookmarked Guides (${bookmarkedIds.length})`}</span>
          </h2>
          {bookmarkedIds.length === 0 ? (
            <p className="text-xs text-ink-muted py-3">
              {lang === 'zh' ? '點擊任意資源、Boss 或配卡右上角的書籤圖示即可收藏至此。' : 'Bookmark any guide or preset build for instant access.'}
            </p>
          ) : (
            <div className="space-y-2">
              {bookmarkedIds.map((id) => {
                const resolved = resolveBookmark(id)
                if (!resolved) return null
                return (
                  <div key={id} className="flex items-center justify-between gap-2 rounded-xl border border-border bg-surface p-2.5 text-xs">
                    <button type="button" onClick={resolved.jump} className="flex min-w-0 flex-1 items-center gap-2 text-left hover:text-orokin-bright">
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-void" aria-hidden="true" />
                      <div className="min-w-0">
                        <div className="truncate font-bold text-ink">{resolved.label}</div>
                        <div className="text-[11px] text-ink-muted">{resolved.sub}</div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleBookmark(id)}
                      aria-label="Remove bookmark"
                      className="rounded-lg p-1.5 text-ink-muted hover:text-danger"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      </div>

      {/* Star Chart -> Steel Path Progression Roadmap */}
      <section className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-ink">
              {lang === 'zh'
                ? `開荒至鋼韌之道進度路線圖 (${completedCount}/${totalMilestones} · ${progressPct}%)`
                : `Star Chart to Steel Path Roadmap (${completedCount}/${totalMilestones} · ${progressPct}%)`}
            </h2>
            <p className="text-xs text-ink-muted">
              {lang === 'zh' ? '逐項打勾記錄帳號解鎖里程碑，還可同步更新全站實戰篩選器。' : 'Check off key progression unlocks as you advance.'}
            </p>
          </div>
          <button
            type="button"
            onClick={syncRoadmapToFilter}
            className="rounded-xl border border-orokin/50 bg-orokin/10 px-3 py-1.5 text-xs font-semibold text-orokin-bright hover:bg-orokin/20"
          >
            {lang === 'zh' ? '依進度同步全站推薦篩選' : 'Sync Stage to Site Filter'}
          </button>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-surface">
          <div className="h-full bg-orokin transition-all" style={{ width: `${progressPct}%` }} />
        </div>

        <div className="space-y-4">
          {PROGRESSION_ROADMAP.map((stage) => (
            <div key={stage.id} className="rounded-xl border border-border/80 bg-surface/60 p-3.5 space-y-2.5">
              <div>
                <h3 className="text-sm font-bold text-orokin-bright">{pickText(stage.title, lang)}</h3>
                <p className="text-xs text-ink-muted">{pickText(stage.subtitle, lang)}</p>
              </div>
              <div className="space-y-2">
                {stage.items.map((ms) => {
                  const checked = completedRoadmapIds.includes(ms.id)
                  const shortcut = getMilestoneShortcut(ms.id)
                  return (
                    <div
                      key={ms.id}
                      className={`flex items-start justify-between gap-2.5 rounded-xl border p-2.5 transition-colors ${
                        checked ? 'border-success/50 bg-success/5' : 'border-border/60 bg-card hover:border-orokin'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleRoadmapItem(ms.id)}
                        className="flex min-w-0 flex-1 items-start gap-2.5 text-left"
                      >
                        {checked ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                        ) : (
                          <Circle className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                        )}
                        <div className="min-w-0 text-xs space-y-0.5">
                          <div className={`font-bold ${checked ? 'line-through text-ink-muted' : 'text-ink'}`}>
                            {pickText(ms.title, lang)}
                          </div>
                          <div className="text-void">{pickText(ms.unlocks, lang)}</div>
                          <div className="text-ink-muted">{pickText(ms.tip, lang)}</div>
                        </div>
                      </button>

                      {shortcut && (
                        <button
                          type="button"
                          onClick={shortcut.go}
                          className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-2 py-1 text-[11px] font-semibold text-void hover:border-orokin"
                        >
                          <span>{lang === 'zh' ? shortcut.labelZh : shortcut.labelEn}</span>
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
        </>
      )}

      <SyncModal open={syncOpen} onClose={() => setSyncOpen(false)} />
      <RoadmapModal open={roadmapOpen} onClose={() => setRoadmapOpen(false)} />
      <ResourceOcrModal open={resourceOcrOpen} onClose={() => setResourceOcrOpen(false)} />
    </div>
  )
}
