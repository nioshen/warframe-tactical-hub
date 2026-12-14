import { useEffect, useMemo, useState } from 'react'
import { Calculator, Coins, ExternalLink, Gem, MessageSquarePlus, Zap } from 'lucide-react'
import { RELIC_ERA_GUIDES } from '../../data/curated/relics'
import { useAppStore } from '../../hooks/useAppStore'
import { useMarketPrices } from '../../hooks/useMarketPrices'
import { pickText } from '../../i18n/translations'
import type { CatalogWarframe, CatalogWeapon, RelicEraGuide, WorldstateData } from '../../types/warframe'
import { calcRelicRunOdds, type RelicRarityTier, type RelicRefinement } from '../../utils/relicMath'
import { BilingualTextLine, CopyButton } from '../common/BilingualLabel'
import { GearThumbnail } from '../common/WarframeIcons'

export function RelicsPanel({ worldstate }: { worldstate: WorldstateData }) {
  const { lang, playerFilter, focusedId, setFocusedId } = useAppStore()
  const { primeSets, updatedAt } = useMarketPrices()
  const [selectedEra, setSelectedEra] = useState<'ALL' | RelicEraGuide['era']>('ALL')

  // Interactive Radshare builder state
  const [recruitEra, setRecruitEra] = useState<'Lith' | 'Meso' | 'Neo' | 'Axi'>('Axi')
  const [relicCode, setRelicCode] = useState('A18')
  const [refinement, setRefinement] = useState<'Radshare' | 'Intshare'>('Radshare')
  const [currentSquad, setCurrentSquad] = useState('2/4')

  // Relic Odds Calculator state
  const [calcRarity, setCalcRarity] = useState<RelicRarityTier>('Rare')
  const [calcRefinement, setCalcRefinement] = useState<RelicRefinement>('Radiant')
  const [calcSquad, setCalcSquad] = useState<1 | 2 | 3 | 4>(4)
  const [calcRuns, setCalcRuns] = useState<number>(4)

  // Prime Set market sorter state
  const [marketSort, setMarketSort] = useState<'default' | 'ducat' | 'plat'>('default')
  const [gearMetaMap, setGearMetaMap] = useState<
    Map<string, { imageName?: string; category: 'warframe' | 'Primary' | 'Secondary' | 'Melee' }>
  >(new Map())

  useEffect(() => {
    Promise.all([
      import('../../data/generated/warframes.json'),
      import('../../data/generated/weapons.json'),
    ]).then(([wf, wp]) => {
      const m = new Map<
        string,
        { imageName?: string; category: 'warframe' | 'Primary' | 'Secondary' | 'Melee' }
      >()
      for (const frame of wf.default as unknown as CatalogWarframe[]) {
        m.set(frame.id, { imageName: frame.imageName, category: 'warframe' })
      }
      for (const weapon of wp.default as unknown as CatalogWeapon[]) {
        m.set(weapon.id, { imageName: weapon.imageName, category: weapon.category })
      }
      setGearMetaMap(m)
    })
  }, [])

  const relicOdds = useMemo(
    () =>
      calcRelicRunOdds({
        rarity: calcRarity,
        refinement: calcRefinement,
        squadSize: calcSquad,
        runs: calcRuns,
      }),
    [calcRarity, calcRefinement, calcSquad, calcRuns]
  )

  const sortedPrimeSets = useMemo(() => {
    const list = [...primeSets]
    if (marketSort === 'ducat') {
      list.sort((a, b) => b.ducatsPerPlat - a.ducatsPerPlat)
    } else if (marketSort === 'plat') {
      list.sort((a, b) => b.avgPlat - a.avgPlat)
    }
    return list
  }, [primeSets, marketSort])

  const getSetVerdict = (avgPlat: number, ducatsPerPlat: number) => {
    if (ducatsPerPlat >= 4) {
      return {
        label: lang === 'zh' ? '拆金幣佳' : 'Ducats',
        cls: 'bg-void/15 text-void border-void/40',
      }
    }
    if (avgPlat >= 70 && ducatsPerPlat < 3) {
      return {
        label: lang === 'zh' ? '賣白金佳' : 'Sell Plat',
        cls: 'bg-orokin/15 text-orokin-bright border-orokin/40',
      }
    }
    return {
      label: lang === 'zh' ? '雙向均衡' : 'Balanced',
      cls: 'bg-surface text-ink-muted border-border',
    }
  }

  const preferSquad = playerFilter.party === 'squad'
  const effectiveEra = focusedId && ['Lith', 'Meso', 'Neo', 'Axi', 'Aya'].includes(focusedId)
    ? (focusedId as RelicEraGuide['era'])
    : selectedEra

  const eras = RELIC_ERA_GUIDES.filter((e) => effectiveEra === 'ALL' || e.era === effectiveEra)

  const recruitStringEn = `H [${recruitEra} ${relicCode.toUpperCase() || 'X1'} Relic] ${refinement} ${currentSquad}`
  const recruitStringZh = `開組 [${recruitEra === 'Lith' ? '古紀' : recruitEra === 'Meso' ? '前紀' : recruitEra === 'Neo' ? '中紀' : '後紀'} ${relicCode.toUpperCase() || 'X1'} 遺物] ${refinement === 'Radshare' ? '光輝' : '無暇'} ${currentSquad}`

  return (
    <div className="space-y-4">
      {/* Era Tabs */}
      <div className="flex flex-wrap items-center gap-1.5">
        {(['ALL', 'Lith', 'Meso', 'Neo', 'Axi', 'Aya'] as const).map((era) => (
          <button
            key={era}
            type="button"
            onClick={() => {
              setFocusedId(null)
              setSelectedEra(era)
            }}
            className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
              effectiveEra === era
                ? 'border-orokin bg-orokin text-on-orokin'
                : 'border-border bg-card text-ink-muted hover:text-ink'
            }`}
          >
            {era === 'ALL'
              ? (lang === 'zh' ? '全紀元一覽' : 'All Eras')
              : era === 'Lith'
                ? (lang === 'zh' ? '古紀 Lith' : 'Lith')
                : era === 'Meso'
                  ? (lang === 'zh' ? '前紀 Meso' : 'Meso')
                  : era === 'Neo'
                    ? (lang === 'zh' ? '中紀 Neo' : 'Neo')
                    : era === 'Axi'
                      ? (lang === 'zh' ? '後紀 Axi' : 'Axi')
                      : (lang === 'zh' ? '阿耶 Aya' : 'Aya')}
          </button>
        ))}
      </div>

      {/* Radshare Recruitment String Builder */}
      <section className="rounded-2xl border border-orokin/40 bg-card p-4">
        <div className="flex items-center gap-2 text-sm font-bold text-orokin-bright">
          <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
          <span>{lang === 'zh' ? '一鍵產生組隊招募頻道喊話（光輝 Radshare）' : 'Radshare Recruitment Chat Builder'}</span>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <select
            value={recruitEra}
            onChange={(e) => setRecruitEra(e.target.value as 'Lith' | 'Meso' | 'Neo' | 'Axi')}
            aria-label="Relic Era"
            className="rounded-xl border border-border bg-surface px-3 py-1.5 text-xs text-ink"
          >
            <option value="Lith">Lith 古紀</option>
            <option value="Meso">Meso 前紀</option>
            <option value="Neo">Neo 中紀</option>
            <option value="Axi">Axi 後紀</option>
          </select>

          <input
            type="text"
            value={relicCode}
            onChange={(e) => setRelicCode(e.target.value)}
            placeholder="A18 / S16"
            aria-label="Relic Code"
            className="w-24 rounded-xl border border-border bg-surface px-3 py-1.5 text-xs text-ink uppercase"
          />

          <select
            value={refinement}
            onChange={(e) => setRefinement(e.target.value as 'Radshare' | 'Intshare')}
            aria-label="Refinement"
            className="rounded-xl border border-border bg-surface px-3 py-1.5 text-xs text-ink"
          >
            <option value="Radshare">光輝 Radshare (金/銀檔)</option>
            <option value="Intshare">無暇 Intshare (銅檔)</option>
          </select>

          <select
            value={currentSquad}
            onChange={(e) => setCurrentSquad(e.target.value)}
            aria-label="Squad Count"
            className="rounded-xl border border-border bg-surface px-3 py-1.5 text-xs text-ink"
          >
            <option value="1/4">1/4</option>
            <option value="2/4">2/4</option>
            <option value="3/4">3/4</option>
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <code className="rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs text-void">
            {lang === 'zh' ? recruitStringZh : recruitStringEn}
          </code>
          <CopyButton
            value={recruitStringEn}
            label={lang === 'zh' ? '複製英文服喊話' : 'Copy EN'}
          />
          <CopyButton
            value={recruitStringZh}
            label={lang === 'zh' ? '複製中文頻喊話' : 'Copy ZH'}
          />
        </div>
      </section>

      {/* Interactive Relic Drop Odds Calculator */}
      <section className="rounded-2xl border border-border bg-card p-4 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-void">
          <Calculator className="h-4 w-4" aria-hidden="true" />
          <span>{lang === 'zh' ? '核桃出貨機率與光輝次數計算機' : 'Relic Drop Odds & Radshare Calculator'}</span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 text-xs">
          <label className="space-y-1">
            <span className="block text-[11px] text-ink-muted">{lang === 'zh' ? '目標獎池檔位' : 'Target Tier'}</span>
            <select
              value={calcRarity}
              onChange={(e) => setCalcRarity(e.target.value as RelicRarityTier)}
              className="w-full rounded-xl border border-border bg-surface px-2.5 py-1.5 text-xs text-ink"
            >
              <option value="Rare">{lang === 'zh' ? '金檔 Rare' : 'Rare (Gold)'}</option>
              <option value="Uncommon">{lang === 'zh' ? '銀檔 Uncommon' : 'Uncommon (Silver)'}</option>
              <option value="Common">{lang === 'zh' ? '銅檔 Common' : 'Common (Bronze)'}</option>
            </select>
          </label>

          <label className="space-y-1">
            <span className="block text-[11px] text-ink-muted">{lang === 'zh' ? '遺物精煉度' : 'Refinement'}</span>
            <select
              value={calcRefinement}
              onChange={(e) => setCalcRefinement(e.target.value as RelicRefinement)}
              className="w-full rounded-xl border border-border bg-surface px-2.5 py-1.5 text-xs text-ink"
            >
              <option value="Intact">{lang === 'zh' ? '完整 Intact (0)' : 'Intact (0)'}</option>
              <option value="Exceptional">{lang === 'zh' ? '優良 Exceptional (25)' : 'Exceptional (25)'}</option>
              <option value="Flawless">{lang === 'zh' ? '無暇 Flawless (50)' : 'Flawless (50)'}</option>
              <option value="Radiant">{lang === 'zh' ? '光輝 Radiant (100)' : 'Radiant (100)'}</option>
            </select>
          </label>

          <label className="space-y-1">
            <span className="block text-[11px] text-ink-muted">{lang === 'zh' ? '同開人數' : 'Squad Share'}</span>
            <select
              value={calcSquad}
              onChange={(e) => setCalcSquad(Number(e.target.value) as 1 | 2 | 3 | 4)}
              className="w-full rounded-xl border border-border bg-surface px-2.5 py-1.5 text-xs text-ink"
            >
              <option value={1}>{lang === 'zh' ? '1 人單刷 (Solo)' : '1 Player (Solo)'}</option>
              <option value={2}>{lang === 'zh' ? '2 人同開 (2/4)' : '2 Players'}</option>
              <option value={3}>{lang === 'zh' ? '3 人同開 (3/4)' : '3 Players'}</option>
              <option value={4}>{lang === 'zh' ? '4 人滿車 (4/4)' : '4 Players (Full)'}</option>
            </select>
          </label>

          <label className="space-y-1">
            <span className="block text-[11px] text-ink-muted">
              {lang === 'zh' ? `預計場次：${calcRuns} 場` : `Planned Runs: ${calcRuns}`}
            </span>
            <input
              type="range"
              min={1}
              max={20}
              value={calcRuns}
              onChange={(e) => setCalcRuns(Number(e.target.value))}
              className="w-full accent-orokin"
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 text-xs">
          <div className="rounded-xl border border-border/70 bg-surface p-2.5">
            <div className="text-[11px] text-ink-muted">{lang === 'zh' ? '單場出貨率' : 'Per-Run Odds'}</div>
            <div className="mt-0.5 font-mono text-sm font-bold text-orokin-bright">
              {(relicOdds.perRunChance * 100).toFixed(2)}%
            </div>
          </div>
          <div className="rounded-xl border border-border/70 bg-surface p-2.5">
            <div className="text-[11px] text-ink-muted">
              {lang === 'zh' ? `${calcRuns} 場累積機率` : `${calcRuns}-Run Cumulative`}
            </div>
            <div className="mt-0.5 font-mono text-sm font-bold text-success">
              {(relicOdds.cumulativeChance * 100).toFixed(1)}%
            </div>
          </div>
          <div className="rounded-xl border border-border/70 bg-surface p-2.5">
            <div className="text-[11px] text-ink-muted">{lang === 'zh' ? '期望場次 / 90%穩出' : 'Avg / 90% Conf.'}</div>
            <div className="mt-0.5 font-mono text-sm font-bold text-ink">
              {relicOdds.expectedRuns} / {relicOdds.runsFor90Percent} {lang === 'zh' ? '場' : 'runs'}
            </div>
          </div>
          <div className="rounded-xl border border-border/70 bg-surface p-2.5">
            <div className="text-[11px] text-ink-muted">{lang === 'zh' ? '個人總光體消耗' : 'Personal Traces'}</div>
            <div className="mt-0.5 font-mono text-sm font-bold text-void">
              {relicOdds.totalTraces}
            </div>
          </div>
        </div>
      </section>

      {/* Era Cards */}
      <div className="space-y-4">
        {eras.map((item) => {
          const matchingFissures = worldstate.fissures
            .filter((f) => f.tier.toLowerCase() === item.era.toLowerCase())
            .slice(0, 3)

          return (
            <article key={item.era} className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-base font-bold text-ink">
                  <Gem className="h-4 w-4 text-orokin" aria-hidden="true" />
                  <BilingualTextLine text={item.name} inline />
                </h2>

                {matchingFissures.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {matchingFissures.map((f) => (
                      <span
                        key={f.id}
                        className="inline-flex items-center gap-1 rounded-lg border border-void/40 bg-void/10 px-2 py-0.5 text-[11px] font-medium text-void"
                      >
                        <Zap className="h-3 w-3" aria-hidden="true" />
                        {f.missionType} ({f.node}) · {f.eta}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div
                  className={`rounded-xl border p-3.5 ${
                    !preferSquad ? 'border-orokin/60 bg-orokin/5' : 'border-border/70 bg-surface/60'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold text-orokin-bright">
                    <span>{lang === 'zh' ? '單人極速首選' : 'Best Solo Speedrun'}</span>
                    <span className="font-mono text-success">{pickText(item.bestSoloNode.avgTime, lang)}</span>
                  </div>
                  <div className="mt-1 text-sm font-semibold text-ink">
                    {pickText(item.bestSoloNode.node, lang)}
                  </div>
                  <div className="text-[11px] text-void">
                    {pickText(item.bestSoloNode.planet, lang)} · {pickText(item.bestSoloNode.missionType, lang)}
                  </div>
                  <p className="mt-1.5 text-xs text-ink-muted">{pickText(item.bestSoloNode.note, lang)}</p>
                </div>

                <div
                  className={`rounded-xl border p-3.5 ${
                    preferSquad ? 'border-orokin/60 bg-orokin/5' : 'border-border/70 bg-surface/60'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold text-void">
                    <span>{lang === 'zh' ? '組隊 / 無盡穩定農點' : 'Best Squad / Endless'}</span>
                    <span className="font-mono text-success">{pickText(item.bestSquadNode.avgTime, lang)}</span>
                  </div>
                  <div className="mt-1 text-sm font-semibold text-ink">
                    {pickText(item.bestSquadNode.node, lang)}
                  </div>
                  <div className="text-[11px] text-void">
                    {pickText(item.bestSquadNode.planet, lang)} · {pickText(item.bestSquadNode.missionType, lang)}
                  </div>
                  <p className="mt-1.5 text-xs text-ink-muted">{pickText(item.bestSquadNode.note, lang)}</p>
                </div>
              </div>

              {item.conduitTable && (
                <div className="wf-table-wrap rounded-xl border border-border/70 bg-surface/60" tabIndex={0} role="region" aria-label="Disruption Rotation Table">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-border/70 text-ink-muted">
                      <tr>
                        <th className="px-3 py-2 font-semibold">{lang === 'zh' ? '波數 / 輪次' : 'Round'}</th>
                        <th className="px-3 py-2 font-semibold">{lang === 'zh' ? '導管防守數量' : 'Conduits to Defend'}</th>
                        <th className="px-3 py-2 font-semibold">{lang === 'zh' ? '獎勵輪替' : 'Reward Rotation'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/40">
                      {item.conduitTable.map((row) => (
                        <tr key={row.round.en}>
                          <td className="px-3 py-2 font-medium text-ink">{pickText(row.round, lang)}</td>
                          <td className="px-3 py-2 text-orokin-bright">{pickText(row.conduits, lang)}</td>
                          <td className="px-3 py-2 font-mono text-success">{row.rotation}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <p className="rounded-xl border border-border/50 bg-surface/70 px-3 py-2 text-xs text-ink-muted">
                💡 {pickText(item.voidTraceTip, lang)}
              </p>
            </article>
          )
        })}
      </div>

      {/* Milestone 1: Prime Set Platinum & Ducat Efficiency (warframe.market snapshot) */}
      {primeSets.length > 0 && (
        <section className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-base font-bold text-ink">
              <Coins className="h-5 w-5 text-orokin" aria-hidden="true" />
              <span>
                {lang === 'zh'
                  ? '熱門 Prime 套組行情與杜卡德效益 (warframe.market 快照)'
                  : 'Popular Prime Sets & Ducat Efficiency (warframe.market)'}
              </span>
            </h2>
            {updatedAt && (
              <span className="text-[11px] text-ink-muted">
                {lang === 'zh' ? '快照：' : 'Snapshot: '}
                {updatedAt.slice(0, 10)}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-ink-muted">
              {lang === 'zh'
                ? '協助快速判斷「刷遺物整套賣白金」或「拆金幣（Ducats / 白金）」哪個更划算。點擊項目可直達 warframe.market 查即時掛單。'
                : 'Compare average Platinum sell prices against Ducat values. Tap any set to inspect live warframe.market orders.'}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'default', zh: '預設順序', en: 'Default' },
                  { id: 'ducat', zh: '杜卡德效率 ↑', en: 'Ducats/Plat ↑' },
                  { id: 'plat', zh: '白金均價 ↓', en: 'Avg Plat ↓' },
                ] as const
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setMarketSort(s.id)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                    marketSort === s.id
                      ? 'border-orokin bg-orokin text-on-orokin'
                      : 'border-border bg-surface text-ink-muted hover:text-ink'
                  }`}
                >
                  {lang === 'zh' ? s.zh : s.en}
                </button>
              ))}
            </div>
          </div>

          {/* Mobile Card Layout */}
          <div className="grid grid-cols-1 gap-2 sm:hidden">
            {sortedPrimeSets.map((ps) => {
              const verdict = getSetVerdict(ps.avgPlat, ps.ducatsPerPlat)
              const gearMeta = gearMetaMap.get(ps.id)
              return (
                <a
                  key={ps.id}
                  href={`https://warframe.market/items/${ps.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-2.5 rounded-xl border border-border/70 bg-surface/70 p-3 text-xs hover:border-orokin"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <GearThumbnail
                      imageName={gearMeta?.imageName}
                      category={gearMeta?.category ?? 'warframe'}
                      sizeClass="h-10 w-10"
                    />
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-1.5 font-bold text-ink">
                        <span className="truncate">{lang === 'zh' ? ps.nameZh : ps.nameEn}</span>
                        <ExternalLink className="h-3 w-3 shrink-0 text-ink-muted" aria-hidden="true" />
                      </div>
                      <div className="text-[11px] text-ink-muted">
                        {ps.era} · {ps.ducats} D ({ps.ducatsPerPlat}/p)
                      </div>
                      <span className={`inline-block rounded border px-1.5 py-0.2 text-[10px] font-semibold ${verdict.cls}`}>
                        {verdict.label}
                      </span>
                    </div>
                  </div>
                  <div className="ml-2 shrink-0 text-right font-mono">
                    <div className="font-bold text-orokin-bright">~{ps.avgPlat}p</div>
                    <div className="text-[10px] text-success">min {ps.minSellPlat}p</div>
                  </div>
                </a>
              )
            })}
          </div>

          {/* Desktop Table Layout */}
          <div className="hidden sm:block wf-table-wrap rounded-xl border border-border/70 bg-surface/60" tabIndex={0} role="region" aria-label="Prime Set Market Prices">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border text-ink-muted bg-card/70">
                <tr>
                  <th className="px-3 py-2 font-semibold">{lang === 'zh' ? 'Prime 套組' : 'Prime Set'}</th>
                  <th className="px-3 py-2 font-semibold">{lang === 'zh' ? '來源紀元' : 'Relic Era'}</th>
                  <th className="px-3 py-2 font-semibold">{lang === 'zh' ? '最低賣單' : 'Min Sell'}</th>
                  <th className="px-3 py-2 font-semibold">{lang === 'zh' ? '前5均價' : 'Avg Plat'}</th>
                  <th className="px-3 py-2 font-semibold">{lang === 'zh' ? '杜卡德 / 效率' : 'Ducats (D/Plat)'}</th>
                  <th className="px-3 py-2 font-semibold">{lang === 'zh' ? '建議策略' : 'Verdict'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {sortedPrimeSets.map((ps) => {
                  const verdict = getSetVerdict(ps.avgPlat, ps.ducatsPerPlat)
                  const gearMeta = gearMetaMap.get(ps.id)
                  return (
                    <tr key={ps.id} className="hover:bg-card/40">
                      <td className="px-3 py-2 font-bold text-ink">
                        <a
                          href={`https://warframe.market/items/${ps.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 hover:text-orokin-bright"
                        >
                          <GearThumbnail
                            imageName={gearMeta?.imageName}
                            category={gearMeta?.category ?? 'warframe'}
                            sizeClass="h-7 w-7"
                          />
                          <span>{lang === 'zh' ? ps.nameZh : ps.nameEn}</span>
                          <ExternalLink className="h-3 w-3 text-ink-muted" aria-hidden="true" />
                        </a>
                      </td>
                      <td className="px-3 py-2 text-ink-muted">{ps.era}</td>
                      <td className="px-3 py-2 font-mono text-success">{ps.minSellPlat}p</td>
                      <td className="px-3 py-2 font-mono font-bold text-orokin-bright">~{ps.avgPlat}p</td>
                      <td className="px-3 py-2 font-mono text-void">
                        {ps.ducats} ({ps.ducatsPerPlat} D/p)
                      </td>
                      <td className="px-3 py-2">
                        <span className={`rounded border px-1.5 py-0.5 text-[11px] font-semibold ${verdict.cls}`}>
                          {verdict.label}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  )
}
