import { useEffect, useState } from 'react'
import {
  CalendarCheck2,
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock,
  Gem,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Star,
} from 'lucide-react'
import { getDuviriCircuitRotation, type DuviriWeaponEntry } from '../../data/curated/duviriCircuit'
import {
  CALENDAR_TIPS,
  HEX_1999_FACTIONS,
  HEX_MEMBERS,
  OMNIA_FISSURE_NODES,
  WEEKLY_RESET_TASKS,
  getCurrentWeeklyCycleKey,
} from '../../data/curated/weekly1999'
import { useAppStore } from '../../hooks/useAppStore'
import { pickText } from '../../i18n/translations'
import { ElementBadge, GearCategoryIcon } from '../common/WarframeIcons'

const STORAGE_KEY = 'tenno_hub_weekly_checks'

interface StoredWeeklyState {
  cycleKey: string
  checkedIds: string[]
}

export function Weekly1999Panel() {
  const { lang, setToolsSubTab, setSimulatorDraft, setActiveTab, setBuildsMode } = useAppStore()
  const activeCycleKey = getCurrentWeeklyCycleKey()
  const duviri = getDuviriCircuitRotation()

  const openWeaponInSim = (w: DuviriWeaponEntry) => {
    setSimulatorDraft({
      itemId: w.weaponId,
      itemKind: 'weapon',
      name: pickText(w.name, lang),
      hasPotato: true,
      auraOrStanceId: null,
      exilusId: null,
      slotModIds: Array(8).fill(null),
      slotPolarities: Array(8).fill(null),
    })
    setActiveTab('builds')
    setBuildsMode('simulator')
  }

  const [checkedIds, setCheckedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return []
      const parsed = JSON.parse(raw) as StoredWeeklyState
      if (parsed.cycleKey === activeCycleKey && Array.isArray(parsed.checkedIds)) {
        return parsed.checkedIds
      }
      return []
    } catch {
      return []
    }
  })

  useEffect(() => {
    try {
      const payload: StoredWeeklyState = { cycleKey: activeCycleKey, checkedIds }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
    } catch {}
  }, [activeCycleKey, checkedIds])

  const toggleTask = (id: string) => {
    setCheckedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const doneCount = checkedIds.filter((id) => WEEKLY_RESET_TASKS.some((t) => t.id === id)).length
  const totalCount = WEEKLY_RESET_TASKS.length
  const pct = Math.round((doneCount / Math.max(1, totalCount)) * 100)

  return (
    <div className="space-y-6">
      {/* Weekly Reset Interactive Checklist */}
      <section className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-ink">
              <CalendarCheck2 className="h-5 w-5 text-orokin" aria-hidden="true" />
              <span>
                {lang === 'zh'
                  ? `Warframe 每週重置必刷清單 (${doneCount}/${totalCount} · ${pct}%)`
                  : `Weekly Reset Checklist (${doneCount}/${totalCount} · ${pct}%)`}
              </span>
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted">
              {lang === 'zh'
                ? `週期鍵：${activeCycleKey}（UTC 週一 00:00 自動換週歸零；本機即時保存）`
                : `Cycle ${activeCycleKey} (auto-resets every Monday 00:00 UTC)`}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setCheckedIds([])}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-1.5 text-xs text-ink-muted hover:border-orokin hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{lang === 'zh' ? '重置本週勾選' : 'Reset Checks'}</span>
          </button>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-surface">
          <div className="h-full bg-orokin transition-all" style={{ width: `${pct}%` }} />
        </div>

        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {WEEKLY_RESET_TASKS.map((task) => {
            const checked = checkedIds.includes(task.id)
            return (
              <button
                key={task.id}
                type="button"
                onClick={() => toggleTask(task.id)}
                className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition-colors ${
                  checked
                    ? 'border-success/50 bg-success/5'
                    : task.priority === 'high'
                      ? 'border-orokin/35 bg-surface/80 hover:border-orokin'
                      : 'border-border/70 bg-surface/50 hover:border-orokin'
                }`}
              >
                {checked ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                ) : (
                  <Circle className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                )}
                <div className="min-w-0 flex-1 space-y-0.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`font-bold ${checked ? 'line-through text-ink-muted' : 'text-ink'}`}>
                      {pickText(task.title, lang)}
                    </span>
                    {task.priority === 'high' && !checked && (
                      <span className="shrink-0 rounded bg-orokin/15 px-1.5 py-0.5 text-[10px] font-bold text-orokin-bright">
                        {lang === 'zh' ? '必刷' : 'CORE'}
                      </span>
                    )}
                  </div>
                  <div className="text-void font-medium">{pickText(task.reward, lang)}</div>
                  <div className="text-ink-muted">{pickText(task.resetNote, lang)}</div>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* Steel Path Duviri Circuit 8-Week Incarnon Rotation */}
      <section className="rounded-2xl border border-orokin/40 bg-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-orokin-bright">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
              <span>
                {lang === 'zh'
                  ? '鋼韌無盡迴廊・8 週靈化武器輪替推算 (SP Duviri Circuit)'
                  : 'Steel Path Duviri Circuit · 8-Week Incarnon Rotation'}
              </span>
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted">
              {lang === 'zh'
                ? '依 UTC 週一 00:00 自動推算本週與下週輪替（帶 ★ 為推薦優先拿取之熱門神武；點擊即可載入模擬器試算）'
                : 'Synced to UTC Monday reset; ★ marks S-tier meta picks. Tap any weapon to open in Simulator.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {[
            { tag: lang === 'zh' ? '本週輪替 (進行中)' : 'ACTIVE THIS WEEK', week: duviri.currentWeek, active: true },
            { tag: lang === 'zh' ? '下週輪替預告' : 'NEXT WEEK PREVIEW', week: duviri.nextWeek, active: false },
          ].map((block) => (
            <div
              key={block.week.weekLetter}
              className={`rounded-xl border p-3.5 space-y-2.5 ${
                block.active ? 'border-orokin bg-orokin/5' : 'border-border bg-surface/60'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-ink">{pickText(block.week.title, lang)}</span>
                <span
                  className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                    block.active ? 'bg-orokin text-on-orokin' : 'border border-border bg-card text-ink-muted'
                  }`}
                >
                  {block.tag}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {block.week.weapons.map((w) => (
                  <button
                    key={w.weaponId}
                    type="button"
                    onClick={() => openWeaponInSim(w)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors hover:border-orokin ${
                      w.isMetaPick
                        ? 'border-orokin/50 bg-card text-orokin-bright'
                        : 'border-border bg-card text-ink'
                    }`}
                  >
                    <GearCategoryIcon category={w.category} className="h-3.5 w-3.5 text-void" />
                    <span>{pickText(w.name, lang)}</span>
                    {w.isMetaPick && <Star className="h-3 w-3 fill-current text-orokin" aria-hidden="true" />}
                    <SlidersHorizontal className="h-3 w-3 text-ink-muted" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <details className="wf-accordion rounded-xl border border-border/70 bg-surface/50">
          <summary className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-ink hover:text-orokin-bright">
            <ChevronRight className="wf-chevron h-4 w-4 text-orokin" aria-hidden="true" />
            <span>{lang === 'zh' ? '展開完整 8 週靈化輪替時間總表 (Week A - H)' : 'View Full 8-Week Rotation Table (Week A - H)'}</span>
          </summary>
          <div className="border-t border-border/50 p-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4 text-xs">
            {duviri.allWeeks.map((wk, idx) => {
              const isCurrent = idx === duviri.currentIndex
              return (
                <div
                  key={wk.weekLetter}
                  className={`rounded-lg border p-2.5 space-y-1.5 ${
                    isCurrent ? 'border-orokin bg-orokin/10' : 'border-border/60 bg-card'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 font-bold text-ink">
                    <span>{pickText(wk.title, lang)}</span>
                    {isCurrent && (
                      <span className="rounded bg-orokin px-1.5 py-0.2 text-[9px] text-on-orokin">NOW</span>
                    )}
                  </div>
                  <ul className="space-y-1 text-[11px] text-ink-muted">
                    {wk.weapons.map((w) => (
                      <li key={w.weaponId} className="flex items-center gap-1.5">
                        <GearCategoryIcon category={w.category} className="h-3 w-3 text-void shrink-0" />
                        <span className={w.isMetaPick ? 'font-semibold text-orokin-bright' : ''}>
                          {pickText(w.name, lang)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
        </details>
      </section>

      {/* Warframe: 1999 Höllvania & Hex Syndicate Quick Guide */}
      <section className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-4">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold text-orokin-bright">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
            <span>{lang === 'zh' ? '《1999》霍瓦尼亞 ＆ 六人組集團速查' : 'Warframe: 1999 Höllvania & The Hex Guide'}</span>
          </h2>
          <p className="mt-0.5 text-xs text-ink-muted">
            {lang === 'zh'
              ? '商場 NPC 兌換重點、雙派系弱點與 POM-2 日曆 / Coda 終戰武器技巧'
              : 'Hex Mall syndicate rewards, faction weaknesses & POM-2 Calendar tips'}
          </p>
        </div>

        {/* 1999 Faction Matchup Strip */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {HEX_1999_FACTIONS.map((fac) => (
            <div key={fac.name.en} className="rounded-xl border border-border bg-surface p-3 space-y-1.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-ink">{pickText(fac.name, lang)}</span>
                <div className="flex flex-wrap gap-1">
                  {fac.name.en === 'Scaldra' ? (
                    <>
                      <ElementBadge label={lang === 'zh' ? '腐蝕 Corrosive' : 'Corrosive'} variant="weakness" />
                      <ElementBadge label={lang === 'zh' ? '衝擊 Impact' : 'Impact'} variant="weakness" />
                    </>
                  ) : (
                    <>
                      <ElementBadge label={lang === 'zh' ? '毒氣 Gas' : 'Gas'} variant="weakness" />
                      <ElementBadge label={lang === 'zh' ? '磁力 Magnetic' : 'Magnetic'} variant="weakness" />
                    </>
                  )}
                </div>
              </div>
              <p className="text-ink-muted">{pickText(fac.tip, lang)}</p>
            </div>
          ))}
        </div>

        {/* Hex Vendors */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {HEX_MEMBERS.map((m) => (
            <div key={m.member.en} className="rounded-xl border border-border/70 bg-surface/60 p-3 space-y-1 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-orokin-bright">{pickText(m.member, lang)}</span>
                <span className="text-[11px] text-ink-muted">{pickText(m.role, lang)}</span>
              </div>
              <p className="text-ink">{pickText(m.keyRewards, lang)}</p>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-orokin/35 bg-orokin/10 p-3 space-y-1.5 text-xs">
          <div className="flex items-center gap-1.5 font-bold text-orokin-bright">
            <ShieldAlert className="h-4 w-4" aria-hidden="true" />
            <span>{lang === 'zh' ? 'POM-2 日曆 ＆ Coda 武器關鍵建議' : 'POM-2 Calendar & Coda Tips'}</span>
          </div>
          <ul className="space-y-1 text-ink-muted">
            {CALENDAR_TIPS.map((tip) => (
              <li key={tip.en}>• {pickText(tip, lang)}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Omnia Fissures Multi-Farm Nodes */}
      <section className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-ink">
              <Gem className="h-5 w-5 text-void" aria-hidden="true" />
              <span>{lang === 'zh' ? '萬能虛空裂縫 (Omnia Fissures) 最佳多開節點' : 'Best Omnia Fissure Multi-Farm Nodes'}</span>
            </h2>
            <p className="mt-0.5 text-xs text-ink-muted">
              {lang === 'zh'
                ? '可同時開啟任意紀元遺物（古/前/中/後），是後期一邊開核一邊刷賦能/聲望/戰甲的首選。'
                : 'Omnia fissures crack any Lith/Meso/Neo/Axi relic while double-dipping endgame Arcanes & standing.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setToolsSubTab('worldstate')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-orokin/50 bg-orokin/10 px-3 py-1.5 text-xs font-semibold text-orokin-bright hover:bg-orokin/20"
          >
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{lang === 'zh' ? '查看目前萬能裂縫節點' : 'Check Live Omnia Fissures'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {OMNIA_FISSURE_NODES.map((node) => (
            <div key={node.id} className="rounded-xl border border-border bg-surface p-3.5 space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-ink">{pickText(node.node, lang)}</span>
                <span className="rounded border border-border bg-card px-2 py-0.5 text-[11px] font-semibold text-orokin-bright">
                  {pickText(node.planet, lang)}
                </span>
              </div>
              <p className="text-ink-muted">{pickText(node.whyRun, lang)}</p>
              <div className="rounded-lg bg-card px-2.5 py-1.5 font-medium text-void">
                {pickText(node.lootCombo, lang)}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
