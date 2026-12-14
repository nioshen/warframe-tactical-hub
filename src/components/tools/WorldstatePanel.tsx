import { useState } from 'react'
import { Clock, RefreshCw, Shield, Sparkles, Swords, Zap } from 'lucide-react'
import { useAppStore } from '../../hooks/useAppStore'
import type { WorldstateData } from '../../types/warframe'

export function WorldstatePanel({
  worldstate,
  loading,
  onRefresh,
}: {
  worldstate: WorldstateData
  loading: boolean
  onRefresh: () => void
}) {
  const { lang } = useAppStore()
  const [fissureMode, setFissureMode] = useState<'all' | 'normal' | 'sp'>('all')
  const [eraFilter, setEraFilter] = useState<string>('ALL')

  const filteredFissures = worldstate.fissures.filter((f) => {
    if (fissureMode === 'normal' && f.isHard) return false
    if (fissureMode === 'sp' && !f.isHard) return false
    if (eraFilter !== 'ALL' && f.tier.toLowerCase() !== eraFilter.toLowerCase()) return false
    return true
  })

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-ink-muted">
          <Clock className="h-4 w-4 text-void" aria-hidden="true" />
          <span>
            {worldstate.isFallback
              ? (lang === 'zh' ? '目前無法連線 warframestat API，顯示離線週期估算。' : 'API unreachable; showing offline cycle fallback.')
              : (lang === 'zh'
                  ? `資料來源：api.warframestat.us/pc · 更新於 ${new Date(worldstate.lastUpdated).toLocaleTimeString()}`
                  : `Live via api.warframestat.us/pc · Updated ${new Date(worldstate.lastUpdated).toLocaleTimeString()}`)}
          </span>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-medium text-ink hover:border-orokin"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>{lang === 'zh' ? '立即刷新' : 'Refresh'}</span>
        </button>
      </div>

      {/* Open Worlds + Baro */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-border bg-card p-3.5">
          <div className="text-xs text-ink-muted">{lang === 'zh' ? '地球・夜靈平野' : 'Plains of Eidolon'}</div>
          <div className={`mt-1 text-lg font-bold ${worldstate.cetusCycle.isDay ? 'text-amber-700 dark:text-amber-300' : 'text-void'}`}>
            {worldstate.cetusCycle.isDay ? (lang === 'zh' ? '白天 Day' : 'Day') : (lang === 'zh' ? '夜晚 Night' : 'Night')}
          </div>
          <div className="mt-1 font-mono text-sm text-ink">{worldstate.cetusCycle.timeLeft}</div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-3.5">
          <div className="text-xs text-ink-muted">{lang === 'zh' ? '金星・奧布山谷' : 'Orb Vallis'}</div>
          <div className={`mt-1 text-lg font-bold ${worldstate.vallisCycle.isWarm ? 'text-orange-700 dark:text-orange-300' : 'text-sky-700 dark:text-sky-300'}`}>
            {worldstate.vallisCycle.isWarm ? (lang === 'zh' ? '溫暖 Warm' : 'Warm') : (lang === 'zh' ? '寒冷 Cold' : 'Cold')}
          </div>
          <div className="mt-1 font-mono text-sm text-ink">{worldstate.vallisCycle.timeLeft}</div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-3.5">
          <div className="text-xs text-ink-muted">{lang === 'zh' ? '火衛二・魔胎之境' : 'Cambion Drift'}</div>
          <div className="mt-1 text-lg font-bold uppercase text-orokin-bright">{worldstate.cambionCycle.state}</div>
          <div className="mt-1 font-mono text-sm text-ink">{worldstate.cambionCycle.timeLeft}</div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-3.5">
          <div className="text-xs text-ink-muted">{lang === 'zh' ? '虛空商人 Baro Ki’Teer' : "Baro Ki'Teer"}</div>
          {worldstate.voidTrader ? (
            <>
              <div className={`mt-1 text-sm font-bold ${worldstate.voidTrader.active ? 'text-success' : 'text-ink'}`}>
                {worldstate.voidTrader.active
                  ? (lang === 'zh' ? `駐留中 @ ${worldstate.voidTrader.location}` : `Active @ ${worldstate.voidTrader.location}`)
                  : (lang === 'zh' ? `即將抵達 ${worldstate.voidTrader.location}` : `Arriving at ${worldstate.voidTrader.location}`)}
              </div>
              <div className="mt-1 font-mono text-xs text-ink-muted">
                {worldstate.voidTrader.active ? worldstate.voidTrader.endString : worldstate.voidTrader.startString}
              </div>
            </>
          ) : (
            <div className="mt-2 text-xs text-ink-muted">--</div>
          )}
        </div>
      </div>

      {/* Duviri, Zariman, 1999 Calendar & Arbitration Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {worldstate.duviriCycle && (
          <div className="rounded-2xl border border-border bg-card p-3.5">
            <div className="text-xs text-ink-muted">{lang === 'zh' ? '雙衍王境 (Duviri Mood)' : 'Duviri Cycle'}</div>
            <div className="mt-1 text-lg font-bold capitalize text-orokin-bright">
              {(() => {
                const moodMap: Record<string, string> = {
                  joy: '喜悅 Joy',
                  anger: '憤怒 Anger',
                  envy: '嫉妒 Envy',
                  sorrow: '悲傷 Sorrow',
                  fear: '恐懼 Fear',
                }
                const s = worldstate.duviriCycle.state.toLowerCase()
                return lang === 'zh' ? (moodMap[s] ?? s) : s
              })()}
            </div>
            <div className="mt-1 font-mono text-sm text-ink">{worldstate.duviriCycle.timeLeft}</div>
          </div>
        )}

        {worldstate.zarimanCycle && (
          <div className="rounded-2xl border border-border bg-card p-3.5">
            <div className="text-xs text-ink-muted">{lang === 'zh' ? '扎日曼駐軍 (Zariman)' : 'Zariman Cycle'}</div>
            <div className={`mt-1 text-lg font-bold ${worldstate.zarimanCycle.isCorpus ? 'text-sky-700 dark:text-sky-300' : 'text-amber-700 dark:text-amber-300'}`}>
              {worldstate.zarimanCycle.isCorpus
                ? (lang === 'zh' ? 'Corpus 佔領' : 'Corpus')
                : (lang === 'zh' ? 'Grineer 佔領' : 'Grineer')}
            </div>
            <div className="mt-1 font-mono text-sm text-ink">{worldstate.zarimanCycle.timeLeft}</div>
          </div>
        )}

        {worldstate.calendar1999 && (
          <div className="rounded-2xl border border-border bg-card p-3.5">
            <div className="text-xs text-ink-muted">{lang === 'zh' ? '《1999》霍瓦尼亞季節' : '1999 Höllvania Season'}</div>
            <div className="mt-1 text-lg font-bold text-void">
              {(() => {
                const seasonMap: Record<string, string> = {
                  Spring: '春季 Spring',
                  Summer: '夏季 Summer',
                  Autumn: '秋季 Autumn',
                  Winter: '冬季 Winter',
                }
                const s = worldstate.calendar1999.season
                return `${lang === 'zh' ? (seasonMap[s] ?? s) : s} · Y${worldstate.calendar1999.yearIteration}`
              })()}
            </div>
            <div className="mt-1 font-mono text-sm text-ink">{worldstate.calendar1999.timeLeft}</div>
          </div>
        )}

        {worldstate.arbitration && (
          <div className="rounded-2xl border border-orokin/40 bg-card p-3.5">
            <div className="text-xs text-ink-muted">{lang === 'zh' ? '即時仲裁 Arbitration' : 'Active Arbitration'}</div>
            <div className="mt-1 truncate text-sm font-bold text-orokin-bright">
              {worldstate.arbitration.type} · {worldstate.arbitration.enemy}
            </div>
            <div className="mt-1 flex items-center justify-between text-xs text-ink-muted">
              <span className="truncate">{worldstate.arbitration.node}</span>
              <span className="font-mono text-ink shrink-0 ml-2">{worldstate.arbitration.timeLeft}</span>
            </div>
          </div>
        )}
      </div>

      {/* Archon Hunt & Sortie */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {worldstate.archonHunt && (
          <section className="rounded-2xl border border-danger/30 bg-card p-4 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-danger">
                <Swords className="h-4 w-4" aria-hidden="true" />
                <span>{lang === 'zh' ? `本週執政官獵殺 · ${worldstate.archonHunt.boss}` : `Archon Hunt · ${worldstate.archonHunt.boss}`}</span>
              </h3>
              <span className="font-mono text-xs text-ink-muted">{worldstate.archonHunt.eta}</span>
            </div>
            <ul className="space-y-1 text-xs text-ink-muted">
              {worldstate.archonHunt.missions.map((m, idx) => (
                <li key={`${m.node}-${idx}`} className="flex justify-between rounded-lg bg-surface px-2.5 py-1.5">
                  <span className="font-medium text-ink">{idx + 1}. {m.type}</span>
                  <span>{m.node}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {worldstate.sortie && (
          <section className="rounded-2xl border border-border bg-card p-4 space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-orokin-bright">
                <Shield className="h-4 w-4" aria-hidden="true" />
                <span>{lang === 'zh' ? `每日突擊 Sortie · ${worldstate.sortie.boss}` : `Daily Sortie · ${worldstate.sortie.boss}`}</span>
              </h3>
              <span className="font-mono text-xs text-ink-muted">{worldstate.sortie.eta}</span>
            </div>
            <ul className="space-y-1 text-xs text-ink-muted">
              {worldstate.sortie.variants.map((v, idx) => (
                <li key={`${v.node}-${idx}`} className="flex flex-wrap justify-between gap-1 rounded-lg bg-surface px-2.5 py-1.5">
                  <span className="font-medium text-ink">{idx + 1}. {v.missionType} ({v.node})</span>
                  <span className="text-amber-700 dark:text-amber-300">{v.modifier}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {/* Active Void Fissures */}
      <section className="rounded-2xl border border-border bg-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-1.5 text-sm font-bold text-ink">
            <Zap className="h-4 w-4 text-void" aria-hidden="true" />
            <span>{lang === 'zh' ? `即時虛空裂縫 (${filteredFissures.length})` : `Active Void Fissures (${filteredFissures.length})`}</span>
          </h3>

          <div className="flex flex-wrap gap-1.5">
            {(['all', 'normal', 'sp'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setFissureMode(m)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                  fissureMode === m
                    ? 'border-orokin bg-orokin text-on-orokin font-semibold'
                    : 'border-border bg-surface text-ink-muted'
                }`}
              >
                {m === 'all' ? (lang === 'zh' ? '全部' : 'All') : m === 'normal' ? (lang === 'zh' ? '一般' : 'Normal') : (lang === 'zh' ? '鋼韌 SP' : 'Steel Path')}
              </button>
            ))}

            <select
              value={eraFilter}
              onChange={(e) => setEraFilter(e.target.value)}
              aria-label="Filter Fissure Era"
              className="rounded-lg border border-border bg-surface px-2.5 py-1 text-xs text-ink"
            >
              <option value="ALL">{lang === 'zh' ? '全紀元' : 'All Tiers'}</option>
              <option value="Lith">Lith 古紀</option>
              <option value="Meso">Meso 前紀</option>
              <option value="Neo">Neo 中紀</option>
              <option value="Axi">Axi 後紀</option>
              <option value="Requiem">Requiem 安魂</option>
              <option value="Omnia">Omnia 全能</option>
            </select>
          </div>
        </div>

        {filteredFissures.length === 0 ? (
          <p className="py-6 text-center text-xs text-ink-muted">
            {lang === 'zh' ? '目前無符合條件之裂縫（或離線快取中）。' : 'No matching fissures available.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {filteredFissures.map((f) => (
              <div
                key={f.id}
                className={`flex items-center justify-between rounded-xl border p-2.5 text-xs ${
                  f.isHard
                    ? 'border-danger/40 bg-danger/5'
                    : 'border-border/70 bg-surface/70'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-orokin-bright">{f.tier}</span>
                    {f.isHard && (
                      <span className="inline-flex items-center gap-0.5 rounded bg-danger/20 px-1.5 py-0.2 text-[10px] font-bold text-danger">
                        <Sparkles className="h-2.5 w-2.5" aria-hidden="true" /> SP
                      </span>
                    )}
                    {f.isStorm && (
                      <span className="rounded bg-void/20 px-1.5 py-0.2 text-[10px] font-bold text-void">
                        Railjack
                      </span>
                    )}
                    <span className="font-semibold text-ink">{f.missionType}</span>
                  </div>
                  <div className="truncate text-[11px] text-ink-muted">{f.node} · {f.enemy}</div>
                </div>
                <span className="ml-2 shrink-0 font-mono text-xs text-void">{f.eta}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
