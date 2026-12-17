import { useEffect, useMemo, useRef, useState } from 'react'
import { Bookmark, ChevronRight, Clock, Eye, ShieldAlert, Sun, Swords } from 'lucide-react'
import { BOSS_GUIDES } from '../../data/curated/bosses'
import { useAppStore } from '../../hooks/useAppStore'
import { pickText } from '../../i18n/translations'
import type { WorldstateData } from '../../types/warframe'
import { BilingualTextLine, CopyButton } from '../common/BilingualLabel'
import { ModalDialog } from '../common/ModalDialog'
import { ElementBadge } from '../common/WarframeIcons'

export function BossesPanel({ worldstate }: { worldstate: WorldstateData }) {
  const { lang, playerFilter, focusedId, setFocusedId, bookmarkedIds, toggleBookmark } =
    useAppStore()
  const [filterText, setFilterText] = useState('')
  const [glanceBossId, setGlanceBossId] = useState<string | null>(null)
  const [wakeLockActive, setWakeLockActive] = useState(false)
  const [wakeLockStatus, setWakeLockStatus] = useState<string | null>(null)
  const wakeLockRef = useRef<WakeLockSentinel | null>(null)

  const releaseWakeLock = async () => {
    try {
      await wakeLockRef.current?.release()
    } catch {}
    wakeLockRef.current = null
    setWakeLockActive(false)
  }

  const toggleWakeLock = async () => {
    if (wakeLockActive) {
      await releaseWakeLock()
      setWakeLockStatus(null)
      return
    }
    if (!('wakeLock' in navigator)) {
      setWakeLockStatus(
        lang === 'zh'
          ? '此瀏覽器不支援螢幕防休眠（仍可使用高對比盯屏視圖）。'
          : 'Screen Wake Lock unsupported in this browser.'
      )
      return
    }
    try {
      const sentinel = await navigator.wakeLock.request('screen')
      wakeLockRef.current = sentinel
      sentinel.addEventListener('release', () => setWakeLockActive(false))
      setWakeLockActive(true)
      setWakeLockStatus(null)
    } catch {
      setWakeLockStatus(
        lang === 'zh'
          ? '目前分頁無法取得防休眠權限（系統限制）。'
          : 'Unable to acquire screen Wake Lock right now.'
      )
    }
  }

  useEffect(() => {
    return () => {
      void releaseWakeLock()
    }
  }, [])

  const glanceBoss = useMemo(
    () => (glanceBossId ? BOSS_GUIDES.find((b) => b.id === glanceBossId) ?? null : null),
    [glanceBossId]
  )

  const preferSquad = playerFilter.party === 'squad' || playerFilter.stage === 'steel_path'

  const filtered = useMemo(() => {
    const q = filterText.trim().toLowerCase()
    return BOSS_GUIDES.filter((b) => {
      if (focusedId && b.id === focusedId) return true
      if (!q) return true
      return [b.name.zh, b.name.en, ...b.aliases, ...b.weaknesses, b.location.en]
        .join(' ')
        .toLowerCase()
        .includes(q)
    })
  }, [filterText, focusedId])

  const renderWorldstateBadge = (hook?: BossGuideHook) => {
    if (!hook) return null
    if (hook === 'cetusCycle') {
      const isNight = !worldstate.cetusCycle.isDay
      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold ${
            isNight
              ? 'border-void/50 bg-void/15 text-void'
              : 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300'
          }`}
        >
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          {lang === 'zh'
            ? `平野目前：${isNight ? '夜晚可打三傻!' : '白天'} (${worldstate.cetusCycle.timeLeft})`
            : `Cetus: ${isNight ? 'NIGHT (Open!)' : 'Day'} (${worldstate.cetusCycle.timeLeft})`}
        </span>
      )
    }
    if (hook === 'vallisCycle') {
      return (
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1 text-xs text-ink-muted">
          <Clock className="h-3.5 w-3.5 text-sky-700 dark:text-sky-300" aria-hidden="true" />
          {lang === 'zh'
            ? `奧布山谷：${worldstate.vallisCycle.isWarm ? '溫暖' : '寒冷'} (${worldstate.vallisCycle.timeLeft})`
            : `Vallis: ${worldstate.vallisCycle.isWarm ? 'Warm' : 'Cold'} (${worldstate.vallisCycle.timeLeft})`}
        </span>
      )
    }
    if (hook === 'archonHunt' && worldstate.archonHunt) {
      const etaLabel = worldstate.archonHunt.eta ? ` (${worldstate.archonHunt.eta})` : ''
      return (
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-danger/40 bg-danger/10 px-2.5 py-1 text-xs font-semibold text-danger">
          <Swords className="h-3.5 w-3.5" aria-hidden="true" />
          {lang === 'zh'
            ? `本週執政官：${worldstate.archonHunt.boss}${etaLabel}`
            : `This Week: ${worldstate.archonHunt.boss}${etaLabel}`}
        </span>
      )
    }
    return null
  }

  return (
    <div className="space-y-4">
      {focusedId && (
        <div className="flex items-center justify-between rounded-xl border border-orokin/40 bg-orokin/10 px-3 py-2 text-xs">
          <span className="text-orokin-bright">
            {lang === 'zh' ? '已定位該 Boss 攻略卡。' : 'Focused on selected Boss guide.'}
          </span>
          <button
            type="button"
            onClick={() => setFocusedId(null)}
            className="rounded-lg border border-orokin/50 px-2.5 py-1 font-semibold text-orokin-bright"
          >
            {lang === 'zh' ? '顯示全部 Boss' : 'Show All Bosses'}
          </button>
        </div>
      )}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-ink-muted">
          {lang === 'zh'
            ? '頂部「30 秒戰術卡」一眼掌握弱點與陣容，下方可按需展開分階段打法。'
            : '30-Second Tactical Card on top; expand phase-by-phase mechanics below when needed.'}
        </p>
        <input
          type="search"
          value={filterText}
          onChange={(e) => {
            setFocusedId(null)
            setFilterText(e.target.value)
          }}
          placeholder={lang === 'zh' ? '搜尋 Boss（三傻 / 大蜘蛛 / 執政官）' : 'Search Bosses...'}
          className="w-full sm:w-64 rounded-xl border border-border bg-surface px-3 py-2 text-xs text-ink placeholder:text-ink-muted focus:border-orokin focus:outline-none"
        />
      </div>

      <div className="space-y-4">
        {filtered.map((boss) => {
          const isBookmarked = bookmarkedIds.includes(boss.id)
          const activeLoadout = preferSquad ? boss.squadLoadout : boss.starterLoadout

          return (
            <article key={boss.id} className="rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-sm">
              {/* Top 30-Second Tactical Card */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1.5">
                  <h2 className="text-lg font-bold text-ink">
                    <BilingualTextLine text={boss.name} inline />
                  </h2>
                  <p className="text-xs text-ink-muted">{pickText(boss.location, lang)}</p>
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {renderWorldstateBadge(boss.worldstateHook)}
                    <span className="text-[11px] font-semibold text-ink-muted">
                      {lang === 'zh' ? '弱點：' : 'Weak:'}
                    </span>
                    {boss.weaknesses.map((w) => (
                      <ElementBadge key={w} label={w} variant="neutral" />
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setGlanceBossId(boss.id)}
                    className="inline-flex items-center gap-1 rounded-xl border border-void/40 bg-void/10 px-2.5 py-1.5 text-xs font-semibold text-void hover:bg-void/20"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{lang === 'zh' ? '戰鬥盯屏' : 'Focus Card'}</span>
                  </button>
                  <CopyButton value={pickText(boss.recruitText, lang)} />
                  <button
                    type="button"
                    onClick={() => toggleBookmark(boss.id)}
                    aria-label="Bookmark boss"
                    className={`rounded-xl border p-2 ${
                      isBookmarked
                        ? 'border-orokin bg-orokin/15 text-orokin-bright'
                        : 'border-border bg-surface text-ink-muted hover:text-ink'
                    }`}
                  >
                    <Bookmark className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Key Mechanic Strip */}
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-ink">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-danger" aria-hidden="true" />
                <span>{pickText(boss.mechanicsBadge, lang)}</span>
              </div>

              {/* Loadout Box (Toggleable or Matched by Player Context) */}
              <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                <div
                  className={`rounded-xl border p-3 ${
                    !preferSquad ? 'border-orokin/60 bg-orokin/5' : 'border-border/70 bg-surface/60'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold text-orokin-bright">
                    <span>{lang === 'zh' ? '單人 / 開荒推薦配裝' : 'Starter / Solo Loadout'}</span>
                    {!preferSquad && (
                      <span className="rounded bg-orokin px-1.5 py-0.5 text-[10px] text-on-orokin">
                        {lang === 'zh' ? '推薦' : 'Active'}
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {boss.starterLoadout.frames.map((f) => (
                      <span key={f} className="rounded bg-card px-2 py-0.5 text-[11px] font-medium text-ink">
                        {f}
                      </span>
                    ))}
                    {boss.starterLoadout.weapons.map((w) => (
                      <span key={w} className="rounded bg-surface px-2 py-0.5 text-[11px] text-void border border-void/30">
                        {w}
                      </span>
                    ))}
                  </div>
                  <p className="mt-1.5 text-xs text-ink-muted">{pickText(boss.starterLoadout.note, lang)}</p>
                </div>

                <div
                  className={`rounded-xl border p-3 ${
                    preferSquad ? 'border-orokin/60 bg-orokin/5' : 'border-border/70 bg-surface/60'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold text-void">
                    <span>{lang === 'zh' ? '組隊 / 鋼韌速刷配置' : 'Meta Squad / Steel Path'}</span>
                    {preferSquad && (
                      <span className="rounded bg-orokin px-1.5 py-0.5 text-[10px] text-on-orokin">
                        {lang === 'zh' ? '推薦' : 'Active'}
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {boss.squadLoadout.frames.map((f) => (
                      <span key={f} className="rounded bg-card px-2 py-0.5 text-[11px] font-medium text-ink">
                        {f}
                      </span>
                    ))}
                    {boss.squadLoadout.weapons.map((w) => (
                      <span key={w} className="rounded bg-surface px-2 py-0.5 text-[11px] text-void border border-void/30">
                        {w}
                      </span>
                    ))}
                  </div>
                  <p className="mt-1.5 text-xs text-ink-muted">{pickText(boss.squadLoadout.note, lang)}</p>
                </div>
              </div>
              {void activeLoadout}

              {/* Phase-by-Phase Accordion (No headings inside summary per accessibility guidance) */}
              <div className="mt-3 space-y-2">
                {boss.phases.map((phase, idx) => (
                  <details
                    key={phase.title.en}
                    open={idx === 0}
                    className="wf-accordion rounded-xl border border-border/80 bg-surface/75"
                  >
                    <summary className="flex items-center gap-2 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-ink hover:text-orokin-bright">
                      <ChevronRight className="wf-chevron h-4 w-4 shrink-0 text-orokin" aria-hidden="true" />
                      <span>{pickText(phase.title, lang)}</span>
                    </summary>
                    <div className="border-t border-border/50 px-3.5 py-2.5 text-xs space-y-1.5">
                      <p className="text-ink">{pickText(phase.summary, lang)}</p>
                      <ul className="list-disc pl-4 space-y-1 text-ink-muted">
                        {phase.tips.map((tip) => (
                          <li key={tip.en}>{pickText(tip, lang)}</li>
                        ))}
                      </ul>
                    </div>
                  </details>
                ))}
              </div>
            </article>
          )
        })}
      </div>
      <ModalDialog
        open={Boolean(glanceBoss)}
        onClose={() => {
          setGlanceBossId(null)
          setWakeLockStatus(null)
          void releaseWakeLock()
        }}
        title={glanceBoss ? (lang === 'zh' ? `戰鬥盯屏：${glanceBoss.name.zh}` : `Focus: ${glanceBoss.name.en}`) : ''}
        subtitle={
          lang === 'zh'
            ? '精簡高對比視圖，方便放於桌邊餘光速查階段機制與弱點元素'
            : 'High-contrast tactical card for quick at-a-glance combat reference'
        }
        variant="modal"
        maxWidthClass="max-w-xl"
      >
        {glanceBoss && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface p-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {renderWorldstateBadge(glanceBoss.worldstateHook)}
                {glanceBoss.weaknesses.map((w) => (
                  <ElementBadge key={w} label={w} variant="weakness" />
                ))}
              </div>
              <button
                type="button"
                onClick={() => void toggleWakeLock()}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                  wakeLockActive
                    ? 'border-success bg-success/15 text-success'
                    : 'border-border bg-card text-ink-muted hover:border-orokin hover:text-ink'
                }`}
              >
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {wakeLockActive
                    ? (lang === 'zh' ? '螢幕防休眠已開啟' : 'Wake Lock ON')
                    : (lang === 'zh' ? '開啟防休眠 (Wake Lock)' : 'Keep Screen Awake')}
                </span>
              </button>
            </div>

            {wakeLockStatus && (
              <p className="text-[11px] text-amber-700 dark:text-amber-300">{wakeLockStatus}</p>
            )}

            <div className="rounded-xl border border-danger/40 bg-danger/10 p-3 text-sm font-medium text-ink">
              {pickText(glanceBoss.mechanicsBadge, lang)}
            </div>

            <div className="space-y-2.5">
              {glanceBoss.phases.map((phase, idx) => (
                <div key={phase.title.en} className="rounded-xl border border-border bg-card p-3 space-y-1">
                  <div className="text-sm font-bold text-orokin-bright">
                    {idx + 1}. {pickText(phase.title, lang)}
                  </div>
                  <p className="text-xs text-ink">{pickText(phase.summary, lang)}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  )
}

type BossGuideHook = 'cetusCycle' | 'vallisCycle' | 'cambionCycle' | 'archonHunt'
