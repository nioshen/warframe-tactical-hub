import { useEffect, useMemo, useState } from 'react'
import { Award, Check, Compass, Package, Search, SlidersHorizontal, Star } from 'lucide-react'
import { useAppStore } from '../../hooks/useAppStore'
import type { CatalogWarframe, CatalogWeapon, MasteryStatus } from '../../types/warframe'
import {
  ACQUISITION_META,
  type AcquisitionSource,
  calculateMasterySummary,
  classifyAcquisitionSource,
  getItemMasteryXp,
  getMasteryKey,
} from '../../utils/mastery'
import { GearThumbnail } from '../common/WarframeIcons'

interface MasteryItemRow {
  key: string
  id: string
  kind: 'warframe' | 'weapon'
  subKind: 'warframe' | 'Primary' | 'Secondary' | 'Melee'
  nameZh: string
  nameEn: string
  aliases: string[]
  masteryReq: number
  xp: number
  maxRank: 30 | 40
  imageName?: string
  source: AcquisitionSource
}

const PAGE_SIZE = 48

export function MasteryTrackerPanel() {
  const {
    lang,
    masteryMap,
    setMasteryStatus,
    setSimulatorDraft,
    setActiveTab,
    setBuildsMode,
  } = useAppStore()

  const [warframes, setWarframes] = useState<CatalogWarframe[]>([])
  const [weapons, setWeapons] = useState<CatalogWeapon[]>([])
  const [loaded, setLoaded] = useState(false)

  const [category, setCategory] = useState<'all' | 'warframe' | 'Primary' | 'Secondary' | 'Melee'>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | 'unmastered' | MasteryStatus>('all')
  const [sourceFilter, setSourceFilter] = useState<'all' | AcquisitionSource>('all')
  const [sortBy, setSortBy] = useState<'mr_asc' | 'mr_desc' | 'name'>('mr_asc')
  const [query, setQuery] = useState('')
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  useEffect(() => {
    Promise.all([
      import('../../data/generated/warframes.json'),
      import('../../data/generated/weapons.json'),
    ]).then(([wf, wp]) => {
      setWarframes(wf.default as unknown as CatalogWarframe[])
      setWeapons(wp.default as unknown as CatalogWeapon[])
      setLoaded(true)
    })
  }, [])

  const summary = useMemo(
    () => calculateMasterySummary(warframes, weapons, masteryMap),
    [warframes, weapons, masteryMap]
  )

  const allRows = useMemo<MasteryItemRow[]>(() => {
    const wfRows: MasteryItemRow[] = warframes.map((w) => ({
      key: getMasteryKey('warframe', w.id),
      id: w.id,
      kind: 'warframe',
      subKind: 'warframe',
      nameZh: w.nameZh,
      nameEn: w.nameEn,
      aliases: w.aliases,
      masteryReq: w.masteryReq,
      xp: getItemMasteryXp('warframe'),
      maxRank: 30,
      imageName: w.imageName,
      source: classifyAcquisitionSource({
        id: w.id,
        nameEn: w.nameEn,
        kind: 'warframe',
        isPrime: w.isPrime,
      }),
    }))
    const wpRows: MasteryItemRow[] = weapons.map((w) => ({
      key: getMasteryKey('weapon', w.id),
      id: w.id,
      kind: 'weapon',
      subKind: w.category,
      nameZh: w.nameZh,
      nameEn: w.nameEn,
      aliases: w.aliases,
      masteryReq: w.masteryReq,
      xp: getItemMasteryXp('weapon', w.maxRank),
      maxRank: w.maxRank,
      imageName: w.imageName,
      source: classifyAcquisitionSource({
        id: w.id,
        nameEn: w.nameEn,
        kind: 'weapon',
        maxRank: w.maxRank,
      }),
    }))
    return [...wfRows, ...wpRows]
  }, [warframes, weapons])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = allRows.filter((row) => {
      if (category !== 'all' && row.subKind !== category) return false
      if (sourceFilter !== 'all' && row.source !== sourceFilter) return false
      const st = masteryMap[row.key] ?? masteryMap[row.id]
      if (statusFilter === 'unmastered' && st === 'mastered') return false
      if (statusFilter !== 'all' && statusFilter !== 'unmastered' && st !== statusFilter) return false
      if (!q) return true
      return [row.nameZh, row.nameEn, ...row.aliases].join(' ').toLowerCase().includes(q)
    })

    return list.sort((a, b) => {
      if (sortBy === 'mr_asc') return a.masteryReq - b.masteryReq || a.nameEn.localeCompare(b.nameEn)
      if (sortBy === 'mr_desc') return b.masteryReq - a.masteryReq || a.nameEn.localeCompare(b.nameEn)
      return (lang === 'zh' ? a.nameZh.localeCompare(b.nameZh) : a.nameEn.localeCompare(b.nameEn))
    })
  }, [allRows, category, sourceFilter, statusFilter, sortBy, query, masteryMap, lang])

  const visibleRows = filtered.slice(0, visibleCount)

  const openInSim = (row: MasteryItemRow) => {
    setSimulatorDraft({
      itemId: row.id,
      itemKind: row.kind,
      name: lang === 'zh' ? row.nameZh : row.nameEn,
      hasPotato: true,
      auraOrStanceId: null,
      exilusId: null,
      slotModIds: Array(8).fill(null),
      slotPolarities: Array(8).fill(null),
    })
    setActiveTab('builds')
    setBuildsMode('simulator')
  }

  if (!loaded) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center text-xs text-ink-muted">
        {lang === 'zh' ? '正在載入全戰甲與武器精通資料庫...' : 'Loading full Warframe & Weapon mastery catalog...'}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Mastery Rank & XP Summary Card */}
      <section className="rounded-2xl border border-orokin/40 bg-card p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-orokin/50 bg-orokin/15 text-orokin-bright">
              <Award className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <div className="text-base sm:text-lg font-bold text-ink">
                {lang === 'zh' ? summary.rankLabelZh : summary.rankLabelEn}
                <span className="ml-2 font-mono text-xs font-normal text-ink-muted">
                  ({summary.totalXp.toLocaleString()} / {summary.maxCatalogXp.toLocaleString()} XP)
                </span>
              </div>
              <div className="text-xs text-ink-muted">
                {lang === 'zh'
                  ? `距下一段還差 ${summary.xpRemainingToNext.toLocaleString()} XP（約 ${summary.weaponsNeededForNext} 把武器或 ${Math.ceil(summary.xpRemainingToNext / 6000)} 隻戰甲）`
                  : `${summary.xpRemainingToNext.toLocaleString()} XP to next rank (~${summary.weaponsNeededForNext} weapons)`}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            <span className="rounded-lg border border-border bg-surface px-2.5 py-1 font-mono">
              {lang === 'zh' ? '戰甲 ' : 'Frames '}
              <strong className="text-orokin-bright">{summary.warframeMastered}/{summary.warframeTotal}</strong>
            </span>
            <span className="rounded-lg border border-border bg-surface px-2.5 py-1 font-mono">
              {lang === 'zh' ? '武器 ' : 'Weapons '}
              <strong className="text-void">{summary.weaponMastered}/{summary.weaponTotal}</strong>
            </span>
            <span className="rounded-lg border border-border bg-surface px-2.5 py-1 font-mono">
              {lang === 'zh' ? '持有/目標 ' : 'Own/Wish '}
              <strong className="text-ink">{summary.ownedCount}/{summary.wishCount}</strong>
            </span>
          </div>
        </div>

        <div className="space-y-1">
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-surface">
            <div
              className="h-full bg-orokin transition-all"
              style={{ width: `${summary.nextRankProgressPct}%` }}
            />
          </div>
          <div className="flex justify-between text-[11px] font-mono text-ink-muted">
            <span>{summary.xpIntoCurrentRank.toLocaleString()} XP</span>
            <span>{summary.nextRankProgressPct}%</span>
            <span>{summary.xpForNextRank.toLocaleString()} XP</span>
          </div>
        </div>
      </section>

      {/* Filters & Search */}
      <section className="rounded-2xl border border-border bg-card p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {([
              { id: 'all', label: lang === 'zh' ? '全部' : 'All' },
              { id: 'warframe', label: lang === 'zh' ? '戰甲' : 'Warframes' },
              { id: 'Primary', label: lang === 'zh' ? '主要武器' : 'Primary' },
              { id: 'Secondary', label: lang === 'zh' ? '次要武器' : 'Secondary' },
              { id: 'Melee', label: lang === 'zh' ? '近戰' : 'Melee' },
            ] as const).map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setCategory(c.id)
                  setVisibleCount(PAGE_SIZE)
                }}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                  category === c.id
                    ? 'border-orokin bg-orokin text-on-orokin'
                    : 'border-border bg-surface text-ink-muted hover:text-ink'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            aria-label="Sort Mastery Items"
            className="rounded-xl border border-border bg-surface px-3 py-1.5 text-xs text-ink"
          >
            <option value="mr_asc">{lang === 'zh' ? '段位需求 ↑ (低至高)' : 'MR Req ↑'}</option>
            <option value="mr_desc">{lang === 'zh' ? '段位需求 ↓ (高至低)' : 'MR Req ↓'}</option>
            <option value="name">{lang === 'zh' ? '名稱排序' : 'Name A-Z'}</option>
          </select>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {([
              { id: 'all', label: lang === 'zh' ? '不限狀態' : 'All Status' },
              { id: 'unmastered', label: lang === 'zh' ? '未水 (待練)' : 'Unmastered' },
              { id: 'mastered', label: lang === 'zh' ? '已水滿級' : 'Mastered' },
              { id: 'owned', label: lang === 'zh' ? '持有中' : 'Owned' },
              { id: 'wish', label: lang === 'zh' ? '心願目標' : 'Wishlist' },
            ] as const).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setStatusFilter(s.id)
                  setVisibleCount(PAGE_SIZE)
                }}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                  statusFilter === s.id
                    ? 'border-void bg-void/15 text-void'
                    : 'border-border bg-surface text-ink-muted hover:text-ink'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setVisibleCount(PAGE_SIZE)
              }}
              placeholder={lang === 'zh' ? '搜尋戰甲或武器名稱...' : 'Search item name...'}
              className="w-full rounded-xl border border-border bg-surface py-1.5 pl-8 pr-3 text-xs text-ink placeholder:text-ink-muted focus:border-orokin focus:outline-none"
            />
          </div>
        </div>

        {/* Acquisition Source Filter Row */}
        <div className="flex flex-wrap items-center gap-1.5 border-t border-border/50 pt-2.5">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink-muted mr-1">
            <Compass className="h-3.5 w-3.5 text-orokin" aria-hidden="true" />
            <span>{lang === 'zh' ? '入手來源：' : 'Source:'}</span>
          </span>
          <button
            type="button"
            onClick={() => {
              setSourceFilter('all')
              setVisibleCount(PAGE_SIZE)
            }}
            className={`rounded-lg border px-2 py-0.5 text-[11px] font-semibold ${
              sourceFilter === 'all'
                ? 'border-orokin bg-orokin text-on-orokin'
                : 'border-border bg-surface text-ink-muted hover:text-ink'
            }`}
          >
            {lang === 'zh' ? '全部來源' : 'All Sources'}
          </button>
          {(['market', 'clan', 'prime', 'adversary', 'syndicate', 'boss_quest'] as const).map((src) => {
            const meta = ACQUISITION_META[src]
            const active = sourceFilter === src
            return (
              <button
                key={src}
                type="button"
                onClick={() => {
                  setSourceFilter(src)
                  setVisibleCount(PAGE_SIZE)
                }}
                className={`rounded-lg border px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                  active ? `${meta.badgeClass} ring-1 ring-orokin` : 'border-border bg-surface text-ink-muted hover:text-ink'
                }`}
              >
                {lang === 'zh' ? meta.zh : meta.en}
              </button>
            )
          })}
        </div>
      </section>

      {/* Mastery Items Grid */}
      <div className="text-xs text-ink-muted px-1">
        {lang === 'zh' ? `符合條件共 ${filtered.length} 項裝備` : `Showing ${filtered.length} items`}
      </div>

      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
        {visibleRows.map((row) => {
          const currentStatus = masteryMap[row.key] ?? masteryMap[row.id] ?? null
          return (
            <div
              key={row.key}
              className={`flex flex-col justify-between gap-2 rounded-xl border p-3 transition-colors ${
                currentStatus === 'mastered'
                  ? 'border-success/50 bg-success/5'
                  : currentStatus === 'owned'
                    ? 'border-void/40 bg-card'
                    : currentStatus === 'wish'
                      ? 'border-orokin/50 bg-orokin/5'
                      : 'border-border bg-card'
              }`}
            >
              <div className="flex items-start justify-between gap-2.5">
                <GearThumbnail
                  imageName={row.imageName}
                  category={row.subKind}
                  sizeClass="h-10 w-10"
                />
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="truncate text-sm font-bold text-ink">
                      {lang === 'zh' ? row.nameZh : row.nameEn}
                    </span>
                    <span className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] font-semibold text-orokin-bright">
                      MR {row.masteryReq}
                    </span>
                    {row.maxRank === 40 && (
                      <span className="rounded bg-void/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-void">
                        Lv.40
                      </span>
                    )}
                    <span
                      className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-semibold ${ACQUISITION_META[row.source].badgeClass}`}
                    >
                      <Compass className="h-2.5 w-2.5" aria-hidden="true" />
                      <span>{lang === 'zh' ? ACQUISITION_META[row.source].zh : ACQUISITION_META[row.source].en}</span>
                    </span>
                  </div>
                  <div className="truncate text-[11px] text-ink-muted">
                    {row.nameZh !== row.nameEn ? `${lang === 'zh' ? row.nameEn : row.nameZh} · ` : ''}
                    {row.subKind === 'warframe' ? (lang === 'zh' ? '戰甲' : 'Warframe') : row.subKind} · +{row.xp.toLocaleString()} XP
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openInSim(row)}
                  title={lang === 'zh' ? '在配卡模擬器開啟' : 'Open in Simulator'}
                  className="shrink-0 rounded-lg border border-border bg-surface p-1.5 text-ink-muted hover:border-orokin hover:text-orokin-bright"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setMasteryStatus(row.key, 'mastered')}
                  className={`inline-flex flex-1 items-center justify-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors ${
                    currentStatus === 'mastered'
                      ? 'border-success bg-success/20 text-success'
                      : 'border-border bg-surface text-ink-muted hover:text-ink'
                  }`}
                >
                  <Check className="h-3 w-3" aria-hidden="true" />
                  <span>{lang === 'zh' ? '已水' : 'Mastered'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setMasteryStatus(row.key, 'owned')}
                  className={`inline-flex flex-1 items-center justify-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors ${
                    currentStatus === 'owned'
                      ? 'border-void bg-void/20 text-void'
                      : 'border-border bg-surface text-ink-muted hover:text-ink'
                  }`}
                >
                  <Package className="h-3 w-3" aria-hidden="true" />
                  <span>{lang === 'zh' ? '持有' : 'Owned'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setMasteryStatus(row.key, 'wish')}
                  className={`inline-flex flex-1 items-center justify-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors ${
                    currentStatus === 'wish'
                      ? 'border-orokin bg-orokin/20 text-orokin-bright'
                      : 'border-border bg-surface text-ink-muted hover:text-ink'
                  }`}
                >
                  <Star className="h-3 w-3" aria-hidden="true" />
                  <span>{lang === 'zh' ? '目標' : 'Wish'}</span>
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {visibleCount < filtered.length && (
        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
            className="rounded-xl border border-orokin/50 bg-card px-4 py-2 text-xs font-semibold text-orokin-bright hover:bg-orokin/10"
          >
            {lang === 'zh'
              ? `顯示更多（剩餘 ${filtered.length - visibleCount} 項）`
              : `Load More (${filtered.length - visibleCount} remaining)`}
          </button>
        </div>
      )}
    </div>
  )
}
