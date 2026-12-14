import {
  ArrowRight,
  Clock,
  Compass,
  Cpu,
  Flame,
  Gem,
  ListChecks,
  Pickaxe,
  RefreshCw,
  Swords,
} from 'lucide-react'
import { useAppStore } from '../../hooks/useAppStore'
import type { WorldstateData } from '../../types/warframe'
import { PlayerFilterBar } from '../common/PlayerFilterBar'

export function HubView({
  worldstate,
  wsLoading,
  onRefreshWs,
}: {
  worldstate: WorldstateData
  wsLoading: boolean
  onRefreshWs: () => void
}) {
  const {
    lang,
    setActiveTab,
    setGuidesSubTab,
    setBuildsMode,
    setToolsSubTab,
    setMyTennoSubTab,
    setFocusedId,
    farmingList,
    completedRoadmapIds,
  } = useAppStore()

  const quickEntries = [
    {
      title: lang === 'zh' ? '資源收集速查' : 'Resource Farming',
      desc: lang === 'zh' ? '電池 / 氬結晶 / 碲 / Endo / 鋼韌精華最佳節點' : 'Orokin Cell, Argon, Tellurium, Endo & Steel Essence',
      icon: Pickaxe,
      color: 'text-void',
      onClick: () => {
        setActiveTab('guides')
        setGuidesSubTab('resources')
        setFocusedId(null)
      },
    },
    {
      title: lang === 'zh' ? 'Boss 30秒戰術卡' : 'Boss Tactical Cards',
      desc: lang === 'zh' ? '三傻 / 大蜘蛛 / 執政官 / 虛空天使分階段詳解' : 'Eidolons, Profit-Taker, Archons & Void Angels',
      icon: Swords,
      color: 'text-danger',
      onClick: () => {
        setActiveTab('guides')
        setGuidesSubTab('bosses')
        setFocusedId(null)
      },
    },
    {
      title: lang === 'zh' ? '遺物與 Prime 指南' : 'Relic & Prime Farm',
      desc: lang === 'zh' ? '古/前/中/後紀與阿耶最高效路線 ＋ 招募語複製' : 'Hepit, Ukko, Apollo disruption & Radshare helper',
      icon: Gem,
      color: 'text-orokin-bright',
      onClick: () => {
        setActiveTab('guides')
        setGuidesSubTab('relics')
        setFocusedId(null)
      },
    },
    {
      title: lang === 'zh' ? '主流配卡 & 模擬器' : 'Meta Builds & Simulator',
      desc: lang === 'zh' ? '開荒/鋼韌雙配置 ＋ 500+全圖鑑自由配卡試算' : 'Starter/SP guides + full catalog DPS & capacity sim',
      icon: Cpu,
      color: 'text-success',
      onClick: () => {
        setActiveTab('builds')
        setBuildsMode('curated')
        setFocusedId(null)
      },
    },
    {
      title: lang === 'zh' ? 'Jade Shadows 元素表' : 'Element & Damage Matrix',
      desc: lang === 'zh' ? '新版派系弱點、複合元素合成與 13 異常速查' : 'Post-Jade Shadows faction weaknesses & status guide',
      icon: Flame,
      color: 'text-amber-700 dark:text-amber-400',
      onClick: () => {
        setActiveTab('tools')
        setToolsSubTab('elements')
      },
    },
    {
      title: lang === 'zh' ? '待農清單 & 跨裝置同步' : 'My List & QR Sync',
      desc:
        lang === 'zh'
          ? `追蹤中資源 ${farmingList.length} 項・路線進度 ${completedRoadmapIds.length} 項`
          : `${farmingList.length} tracked farms · ${completedRoadmapIds.length} roadmap milestones`,
      icon: ListChecks,
      color: 'text-purple-700 dark:text-purple-400',
      onClick: () => {
        setActiveTab('my-tenno')
      },
    },
  ]

  const hotQueries = [
    { label: lang === 'zh' ? '奧羅金電池' : 'Orokin Cell', action: () => { setActiveTab('guides'); setGuidesSubTab('resources'); setFocusedId('orokin-cell') } },
    { label: lang === 'zh' ? '夜靈三傻' : 'Eidolon Trio', action: () => { setActiveTab('guides'); setGuidesSubTab('bosses'); setFocusedId('eidolon-trio') } },
    { label: lang === 'zh' ? 'Apollo 後紀' : 'Axi Apollo', action: () => { setActiveTab('guides'); setGuidesSubTab('relics'); setFocusedId('Axi') } },
    { label: 'Torid Incarnon', action: () => { setActiveTab('builds'); setBuildsMode('curated'); setFocusedId('build-torid-incarnon') } },
    { label: 'Revenant Prime', action: () => { setActiveTab('builds'); setBuildsMode('curated'); setFocusedId('build-revenant-prime') } },
    { label: lang === 'zh' ? '1999 & 週常' : '1999 & Weekly', action: () => { setActiveTab('tools'); setToolsSubTab('weekly') } },
    { label: lang === 'zh' ? '精通追蹤' : 'Mastery Tracker', action: () => { setActiveTab('my-tenno'); setMyTennoSubTab('mastery') } },
  ]

  return (
    <div className="space-y-5">
      {/* Hero Banner */}
      <section className="rounded-2xl border border-border bg-gradient-to-br from-card via-surface-elevated to-surface p-4 sm:p-6 shadow-lg">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-orokin/40 bg-orokin/10 px-2.5 py-0.5 text-[11px] font-semibold text-orokin-bright">
              <Compass className="h-3 w-3" aria-hidden="true" />
              {lang === 'zh' ? '中英雙語實戰速查・PWA 離線快取支援' : 'Bilingual Field Guide · PWA Ready'}
            </span>
            <h1 className="mt-2 text-xl font-bold tracking-tight text-ink sm:text-2xl">
              {lang === 'zh'
                ? '邊打遊戲、單手秒查的 Warframe 戰術中樞'
                : 'Your One-Handed Warframe Tactical Companion'}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-ink-muted">
              {lang === 'zh'
                ? '整合開荒至鋼韌攻略、全圖鑑自由配卡模擬器、即時平原循環與 QR Code 跨裝置同步。'
                : 'Curated Star Chart to Steel Path guides, full-catalog build simulator, live worldstate & QR sync.'}
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-ink-muted mr-1">
            {lang === 'zh' ? '熱門直達：' : 'Quick Jump:'}
          </span>
          {hotQueries.map((hq) => (
            <button
              key={hq.label}
              type="button"
              onClick={hq.action}
              className="rounded-lg border border-border bg-surface/80 px-2.5 py-1 text-xs font-medium text-ink hover:border-orokin hover:text-orokin-bright"
            >
              {hq.label}
            </button>
          ))}
        </div>
      </section>

      {/* Player State Filter */}
      <PlayerFilterBar />

      {/* Live Worldstate Strip */}
      <section className="rounded-2xl border border-border bg-card p-3.5 sm:p-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-void" aria-hidden="true" />
            <h2 className="text-sm font-bold text-ink">
              {lang === 'zh' ? '即時世界狀態精華' : 'Live Worldstate Pulse'}
            </h2>
            {worldstate.isFallback && (
              <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-medium text-amber-700 dark:text-amber-300">
                {lang === 'zh' ? '離線推算模式' : 'Offline Fallback'}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onRefreshWs}
              aria-label="Refresh worldstate"
              className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-2 py-1 text-xs text-ink-muted hover:text-ink"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${wsLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('tools')
                setToolsSubTab('worldstate')
              }}
              className="inline-flex items-center gap-1 text-xs font-medium text-void hover:underline"
            >
              <span>{lang === 'zh' ? '查看裂縫與全部' : 'All Fissures'}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          <div className="rounded-xl border border-border/70 bg-surface p-2.5">
            <div className="text-[11px] text-ink-muted">{lang === 'zh' ? '夜靈平野 (Cetus)' : 'Plains of Eidolon'}</div>
            <div className="mt-1 flex items-baseline justify-between">
              <span className={`text-sm font-bold ${worldstate.cetusCycle.isDay ? 'text-amber-700 dark:text-amber-300' : 'text-void'}`}>
                {worldstate.cetusCycle.isDay
                  ? (lang === 'zh' ? '白天 Day' : 'Day')
                  : (lang === 'zh' ? '夜晚 Night (三傻!)' : 'Night (Eidolon!)')}
              </span>
              <span className="font-mono text-xs text-ink">{worldstate.cetusCycle.timeLeft}</span>
            </div>
          </div>

          <div className="rounded-xl border border-border/70 bg-surface p-2.5">
            <div className="text-[11px] text-ink-muted">{lang === 'zh' ? '奧布山谷 (Vallis)' : 'Orb Vallis'}</div>
            <div className="mt-1 flex items-baseline justify-between">
              <span className={`text-sm font-bold ${worldstate.vallisCycle.isWarm ? 'text-orange-700 dark:text-orange-300' : 'text-sky-700 dark:text-sky-300'}`}>
                {worldstate.vallisCycle.isWarm
                  ? (lang === 'zh' ? '溫暖 Warm' : 'Warm')
                  : (lang === 'zh' ? '寒冷 Cold' : 'Cold')}
              </span>
              <span className="font-mono text-xs text-ink">{worldstate.vallisCycle.timeLeft}</span>
            </div>
          </div>

          <div className="rounded-xl border border-border/70 bg-surface p-2.5">
            <div className="text-[11px] text-ink-muted">{lang === 'zh' ? '魔胎之境 (Deimos)' : 'Cambion Drift'}</div>
            <div className="mt-1 flex items-baseline justify-between">
              <span className="text-sm font-bold text-orokin-bright uppercase">
                {worldstate.cambionCycle.state}
              </span>
              <span className="font-mono text-xs text-ink">{worldstate.cambionCycle.timeLeft}</span>
            </div>
          </div>

          <div className="rounded-xl border border-border/70 bg-surface p-2.5">
            <div className="text-[11px] text-ink-muted">{lang === 'zh' ? '虛空商人 Baro' : "Baro Ki'Teer"}</div>
            <div className="mt-1 flex items-baseline justify-between">
              <span className={`text-sm font-bold ${worldstate.voidTrader?.active ? 'text-success' : 'text-ink-muted'}`}>
                {worldstate.voidTrader
                  ? worldstate.voidTrader.active
                    ? (lang === 'zh' ? '營業中!' : 'Here Now!')
                    : (lang === 'zh' ? '倒數中' : 'Arriving')
                  : '--'}
              </span>
              <span className="font-mono text-xs text-ink truncate max-w-[90px]">
                {worldstate.voidTrader
                  ? worldstate.voidTrader.active
                    ? worldstate.voidTrader.endString
                    : worldstate.voidTrader.startString
                  : '--:--'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Feature Entry Grid */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {quickEntries.map((item) => {
          const Icon = item.icon
          return (
            <button
              key={item.title}
              type="button"
              onClick={item.onClick}
              className="group flex items-start gap-3.5 rounded-2xl border border-border bg-card p-4 text-left transition-all hover:border-orokin hover:bg-card-hover"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface">
                <Icon className={`h-5 w-5 ${item.color}`} aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-ink group-hover:text-orokin-bright">
                    {item.title}
                  </h3>
                  <ArrowRight className="h-4 w-4 shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-orokin" aria-hidden="true" />
                </div>
                <p className="mt-1 text-xs text-ink-muted">{item.desc}</p>
              </div>
            </button>
          )
        })}
      </section>
    </div>
  )
}
