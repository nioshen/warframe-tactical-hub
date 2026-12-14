import { useEffect, useMemo, useState } from 'react'
import { Bookmark, ChevronRight, Coins, Cpu, SlidersHorizontal } from 'lucide-react'
import { PRESET_BUILDS } from '../../data/curated/presetBuilds'
import { useAppStore } from '../../hooks/useAppStore'
import { useMarketPrices } from '../../hooks/useMarketPrices'
import { UI_STRINGS, pickText } from '../../i18n/translations'
import type { CatalogMod, CatalogWarframe, CatalogWeapon, PresetBuild } from '../../types/warframe'
import { estimateBuildMarketCost } from '../../utils/marketCost'
import { BilingualTextLine } from '../common/BilingualLabel'
import { GearThumbnail, getModRarityAccentClass, PolarityGlyph } from '../common/WarframeIcons'

export function CuratedBuildsPanel() {
  const {
    lang,
    playerFilter,
    focusedId,
    setFocusedId,
    bookmarkedIds,
    toggleBookmark,
    openPresetInSimulator,
  } = useAppStore()
  const { snapshot, getItemPrice } = useMarketPrices()

  const [category, setCategory] = useState<'all' | 'warframe' | 'Primary' | 'Secondary' | 'Melee'>('all')
  const [filterText, setFilterText] = useState('')
  const [modsMap, setModsMap] = useState<Map<string, CatalogMod>>(new Map())
  const [gearImageMap, setGearImageMap] = useState<Map<string, string>>(new Map())
  const [variantChoice, setVariantChoice] = useState<Record<string, number>>({})

  useEffect(() => {
    Promise.all([
      import('../../data/generated/mods.json'),
      import('../../data/generated/warframes.json'),
      import('../../data/generated/weapons.json'),
    ]).then(([mod, wf, wp]) => {
      const m = new Map<string, CatalogMod>()
      for (const item of mod.default as unknown as CatalogMod[]) m.set(item.id, item)
      setModsMap(m)

      const imgs = new Map<string, string>()
      for (const frame of wf.default as unknown as CatalogWarframe[]) {
        if (frame.imageName) imgs.set(frame.id, frame.imageName)
      }
      for (const weapon of wp.default as unknown as CatalogWeapon[]) {
        if (weapon.imageName) imgs.set(weapon.id, weapon.imageName)
      }
      setGearImageMap(imgs)
    })
  }, [])

  const filtered = useMemo(() => {
    const q = filterText.trim().toLowerCase()
    return PRESET_BUILDS.filter((b) => {
      if (focusedId && b.id === focusedId) return true
      if (category === 'warframe' && b.itemKind !== 'warframe') return false
      if (['Primary', 'Secondary', 'Melee'].includes(category) && b.weaponCategory !== category) return false
      if (!q) return true
      return [b.name.zh, b.name.en, ...b.aliases].join(' ').toLowerCase().includes(q)
    })
  }, [category, filterText, focusedId])

  const pickDefaultVariantIndex = (build: PresetBuild): number => {
    if (build.id in variantChoice) return variantChoice[build.id]
    if (playerFilter.stage === 'early') {
      const idx = build.variants.findIndex((v) => v.tier === 'starter')
      if (idx >= 0) return idx
    } else if (playerFilter.stage === 'steel_path') {
      const idx = build.variants.findIndex((v) => v.tier === 'endgame')
      if (idx >= 0) return idx
    }
    return 0
  }

  const renderModPill = (modId: string | null, slotTag?: string) => {
    if (!modId) {
      return (
        <div className="flex min-h-[54px] items-center justify-center rounded-xl border border-dashed border-border/60 bg-surface/40 px-2 py-1.5 text-[11px] text-ink-muted">
          {slotTag ? `${slotTag} · ` : ''}{lang === 'zh' ? '自由槽' : 'Flex'}
        </div>
      )
    }
    const mod = modsMap.get(modId)
    const price = getItemPrice(modId)
    return (
      <div className={`flex min-h-[54px] flex-col justify-between rounded-xl border border-border bg-surface px-2.5 py-1.5 ${getModRarityAccentClass(mod)}`}>
        <div className="flex items-center justify-between gap-1">
          {slotTag ? (
            <span className="text-[10px] font-bold uppercase text-orokin">{slotTag}</span>
          ) : (
            <span className="text-[10px] text-ink-muted">{mod?.rarity ?? 'Mod'}</span>
          )}
          <div className="flex items-center gap-1.5">
            {price && (
              <a
                href={`https://warframe.market/items/${price.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                title={lang === 'zh' ? 'warframe.market 參考均價（點擊前往）' : 'warframe.market reference price'}
                className="rounded bg-orokin/15 px-1 font-mono text-[10px] font-bold text-orokin-bright hover:underline"
              >
                ~{price.avgPlat}p
              </a>
            )}
            {mod && (
              <span className="inline-flex items-center gap-0.5 font-mono text-[10px] font-bold text-void">
                <span>{mod.maxDrain}</span>
                <PolarityGlyph polarity={mod.polarity} className="h-3 w-3" />
              </span>
            )}
          </div>
        </div>
        <div className="mt-0.5 truncate text-xs font-semibold text-ink">
          {mod ? (lang === 'zh' ? mod.nameZh : mod.nameEn) : modId}
        </div>
        {mod && mod.nameZh !== mod.nameEn && (
          <div className="truncate text-[10px] text-ink-muted">
            {lang === 'zh' ? mod.nameEn : mod.nameZh}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {focusedId && (
        <div className="flex items-center justify-between rounded-xl border border-orokin/40 bg-orokin/10 px-3 py-2 text-xs">
          <span className="text-orokin-bright">
            {lang === 'zh' ? '已定位搜尋的精選配卡。' : 'Focused on selected build guide.'}
          </span>
          <button
            type="button"
            onClick={() => setFocusedId(null)}
            className="rounded-lg border border-orokin/50 px-2.5 py-1 font-semibold text-orokin-bright"
          >
            {lang === 'zh' ? '顯示全部配卡' : 'Show All Builds'}
          </button>
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: lang === 'zh' ? '全部裝備' : 'All' },
            { id: 'warframe', label: lang === 'zh' ? '戰甲 Warframes' : 'Warframes' },
            { id: 'Primary', label: lang === 'zh' ? '主要武器 Primary' : 'Primary' },
            { id: 'Secondary', label: lang === 'zh' ? '次要武器 Secondary' : 'Secondary' },
            { id: 'Melee', label: lang === 'zh' ? '近戰 Melee' : 'Melee' },
          ].map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setFocusedId(null)
                setCategory(c.id as typeof category)
              }}
              className={`rounded-xl border px-3 py-1.5 text-xs font-medium ${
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
          placeholder={lang === 'zh' ? '搜尋戰甲/武器（如：貓甲 / Torid）' : 'Filter builds...'}
          className="w-full sm:w-64 rounded-xl border border-border bg-surface px-3 py-2 text-xs text-ink placeholder:text-ink-muted focus:border-orokin focus:outline-none"
        />
      </div>

      {/* Curated Build Cards */}
      <div className="space-y-4">
        {filtered.map((build) => {
          const vIdx = pickDefaultVariantIndex(build)
          const variant = build.variants[vIdx] ?? build.variants[0]
          const isBookmarked = bookmarkedIds.includes(build.id)
          const marketCost = estimateBuildMarketCost({
            itemId: build.itemId,
            modIds: [variant.auraOrStanceId, variant.exilusId, ...variant.modIds],
            snapshot,
          })

          return (
            <article key={build.id} className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-3.5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="flex items-center gap-2.5 text-base sm:text-lg font-bold text-ink">
                    <GearThumbnail
                      imageName={gearImageMap.get(build.itemId)}
                      category={build.itemKind === 'warframe' ? 'warframe' : build.weaponCategory ?? 'Primary'}
                      sizeClass="h-10 w-10"
                    />
                    <BilingualTextLine text={build.name} inline />
                  </h2>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {build.roleTags.map((tag) => (
                      <span
                        key={tag.en}
                        className="rounded-md border border-border bg-surface px-2 py-0.5 text-[11px] text-void"
                      >
                        {pickText(tag, lang)}
                      </span>
                    ))}
                    {marketCost.totalPlat > 0 && (
                      <span
                        title={
                          lang === 'zh'
                            ? '依據 warframe.market 熱門 Mod 與 Prime 套組均價加總'
                            : 'Estimated total from warframe.market Prime set & tracked Mod snapshots'
                        }
                        className="inline-flex items-center gap-1 rounded-md border border-orokin/40 bg-orokin/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-orokin-bright"
                      >
                        <Coins className="h-3 w-3" aria-hidden="true" />
                        <span>
                          {lang === 'zh'
                            ? `市場參考估價 ~${marketCost.totalPlat}p`
                            : `Est. Market ~${marketCost.totalPlat}p`}
                        </span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openPresetInSimulator(build, variant)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-orokin px-3 py-1.5 text-xs font-semibold text-on-orokin hover:bg-orokin-bright"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{pickText(UI_STRINGS.actions.openSimulator, lang)}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleBookmark(build.id)}
                    aria-label="Bookmark build"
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

              {/* Variant Switcher */}
              {build.variants.length > 1 && (
                <div className="flex flex-wrap gap-1.5">
                  {build.variants.map((v, idx) => (
                    <button
                      key={v.label.en}
                      type="button"
                      onClick={() => setVariantChoice((prev) => ({ ...prev, [build.id]: idx }))}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        vIdx === idx
                          ? 'border-void bg-void/15 text-void'
                          : 'border-border bg-surface text-ink-muted hover:text-ink'
                      }`}
                    >
                      {pickText(v.label, lang)}
                    </button>
                  ))}
                </div>
              )}

              {/* 8+2 Mod Grid */}
              <div className="space-y-2">
                {(build.itemKind === 'warframe' || build.weaponCategory === 'Melee' || variant.exilusId) && (
                  <div className="grid grid-cols-2 gap-2 sm:max-w-md">
                    {(build.itemKind === 'warframe' || build.weaponCategory === 'Melee') &&
                      renderModPill(
                        variant.auraOrStanceId,
                        build.itemKind === 'warframe' ? (lang === 'zh' ? '光環' : 'Aura') : (lang === 'zh' ? '架式' : 'Stance')
                      )}
                    {renderModPill(variant.exilusId, lang === 'zh' ? '特殊功能' : 'Exilus')}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {variant.modIds.map((mId, i) => (
                    <div key={`${build.id}-${vIdx}-${i}`}>{renderModPill(mId)}</div>
                  ))}
                </div>
              </div>

              {/* Arcanes / Shards / Helminth */}
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs">
                <div className="rounded-xl border border-border/70 bg-surface/60 p-2.5">
                  <div className="font-semibold text-orokin-bright mb-1">
                    {lang === 'zh' ? '賦能 & 推薦配置' : 'Arcanes & Setup'}
                  </div>
                  <ul className="space-y-0.5 text-ink-muted">
                    {variant.arcanes.map((a) => (
                      <li key={a.en}>• {pickText(a, lang)}</li>
                    ))}
                    {variant.helminth && (
                      <li className="text-void">• Helminth: {pickText(variant.helminth, lang)}</li>
                    )}
                  </ul>
                </div>

                {variant.archonShards && (
                  <div className="rounded-xl border border-border/70 bg-surface/60 p-2.5">
                    <div className="font-semibold text-void mb-1">
                      {lang === 'zh' ? '執政官源力石推薦' : 'Archon Shards'}
                    </div>
                    <ul className="space-y-0.5 text-ink-muted">
                      {variant.archonShards.map((s) => (
                        <li key={s.en}>• {pickText(s, lang)}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Synergy Breakdown */}
              <div className="rounded-xl border border-border/60 bg-surface/80 p-3 text-xs leading-relaxed text-ink">
                <div className="flex items-center gap-1.5 font-bold text-orokin mb-1">
                  <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{lang === 'zh' ? '核心機制與操作要點' : 'Core Synergy & Playstyle'}</span>
                </div>
                <p className="text-ink-muted">{pickText(variant.synergySummary, lang)}</p>
              </div>

              {/* Budget Substitute Mods Accordion */}
              {marketCost.pricedItems.length > 0 && (
                <details className="wf-accordion rounded-xl border border-border/70 bg-surface/60">
                  <summary className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-ink hover:text-orokin-bright">
                    <ChevronRight className="wf-chevron h-4 w-4 text-orokin" aria-hidden="true" />
                    <span>
                      {lang === 'zh'
                        ? `白金估價明細（~${marketCost.totalPlat}p · ${marketCost.pricedItems.length} 項可交易快照）`
                        : `Platinum Cost Breakdown (~${marketCost.totalPlat}p across ${marketCost.pricedItems.length} items)`}
                    </span>
                  </summary>
                  <div className="border-t border-border/50 p-3 flex flex-wrap gap-1.5 text-xs">
                    {marketCost.pricedItems.map((pi) => (
                      <a
                        key={`${pi.kind}-${pi.id}`}
                        href={`https://warframe.market/items/${pi.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-2 py-1 text-[11px] hover:border-orokin"
                      >
                        <span className="text-ink">{pi.id}</span>
                        <span className="font-mono font-bold text-orokin-bright">~{pi.avgPlat}p</span>
                      </a>
                    ))}
                  </div>
                </details>
              )}

              {variant.substitutes.length > 0 && (
                <details className="wf-accordion rounded-xl border border-border/70 bg-surface/60">
                  <summary className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-ink hover:text-orokin-bright">
                    <ChevronRight className="wf-chevron h-4 w-4 text-orokin" aria-hidden="true" />
                    <span>
                      {lang === 'zh'
                        ? `缺卡怎麼辦？下位替代 Mod 建議 (${variant.substitutes.length})`
                        : `Budget Substitute Mods (${variant.substitutes.length})`}
                    </span>
                  </summary>
                  <div className="border-t border-border/50 p-3 space-y-2 text-xs">
                    {variant.substitutes.map((sub) => {
                      const orig = modsMap.get(sub.originalModId)
                      const rep = modsMap.get(sub.substituteModId)
                      return (
                        <div key={sub.originalModId} className="rounded-lg border border-border/50 bg-card p-2">
                          <div className="font-semibold text-ink">
                            {orig ? (lang === 'zh' ? orig.nameZh : orig.nameEn) : sub.originalModId}
                            <span className="mx-1.5 text-orokin">→</span>
                            <span className="text-success">
                              {rep ? (lang === 'zh' ? rep.nameZh : rep.nameEn) : sub.substituteModId}
                            </span>
                          </div>
                          <p className="mt-0.5 text-ink-muted">{pickText(sub.reason, lang)}</p>
                        </div>
                      )
                    })}
                  </div>
                </details>
              )}
            </article>
          )
        })}
      </div>
    </div>
  )
}
