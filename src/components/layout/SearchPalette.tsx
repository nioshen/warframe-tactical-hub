import { useEffect, useMemo, useState } from 'react'
import { CalendarCheck2, Search, ArrowRight, Compass, Swords, Cpu, Flame } from 'lucide-react'
import { useAppStore } from '../../hooks/useAppStore'
import { UI_STRINGS, pickText } from '../../i18n/translations'
import type { CatalogWarframe, CatalogWeapon } from '../../types/warframe'
import { searchHub, type SearchResult } from '../../utils/search'
import { ModalDialog } from '../common/ModalDialog'

export function SearchPalette() {
  const {
    lang,
    isSearchOpen,
    setSearchOpen,
    setActiveTab,
    setGuidesSubTab,
    setBuildsMode,
    setToolsSubTab,
    setFocusedId,
    setSimulatorDraft,
  } = useAppStore()

  const [query, setQuery] = useState('')
  const [extras, setExtras] = useState<{ warframes: CatalogWarframe[]; weapons: CatalogWeapon[] }>()

  useEffect(() => {
    if (!isSearchOpen || extras) return
    Promise.all([
      import('../../data/generated/warframes.json'),
      import('../../data/generated/weapons.json'),
    ]).then(([wf, wp]) => {
      setExtras({
        warframes: wf.default as unknown as CatalogWarframe[],
        weapons: wp.default as unknown as CatalogWeapon[],
      })
    })
  }, [isSearchOpen, extras])

  const results = useMemo(() => {
    if (!query.trim()) return []
    return searchHub(query, extras, 20)
  }, [query, extras])

  const handleSelect = (res: SearchResult) => {
    setActiveTab(res.tab)
    if (res.guidesSubTab) setGuidesSubTab(res.guidesSubTab)
    if (res.buildsMode) setBuildsMode(res.buildsMode)
    if (res.toolsSubTab) setToolsSubTab(res.toolsSubTab)

    if (res.targetId.startsWith('warframe:') || res.targetId.startsWith('weapon:')) {
      const [kind, id] = res.targetId.split(':')
      setSimulatorDraft({
        itemId: id,
        itemKind: kind === 'warframe' ? 'warframe' : 'weapon',
        name: lang === 'zh' ? res.titleZh : res.titleEn,
        hasPotato: true,
        auraOrStanceId: null,
        exilusId: null,
        slotModIds: Array(8).fill(null),
        slotPolarities: Array(8).fill(null),
      })
      setFocusedId(null)
    } else {
      setFocusedId(res.targetId)
    }
    setSearchOpen(false)
    setQuery('')
  }

  const kindIcon = (kind: SearchResult['kind']) => {
    if (kind === 'resource' || kind === 'relic') return <Compass className="h-4 w-4 text-void" aria-hidden="true" />
    if (kind === 'boss') return <Swords className="h-4 w-4 text-danger" aria-hidden="true" />
    if (kind === 'element') return <Flame className="h-4 w-4 text-amber-400" aria-hidden="true" />
    if (kind === 'weekly') return <CalendarCheck2 className="h-4 w-4 text-orokin-bright" aria-hidden="true" />
    return <Cpu className="h-4 w-4 text-orokin" aria-hidden="true" />
  }

  return (
    <ModalDialog
      open={isSearchOpen}
      onClose={() => setSearchOpen(false)}
      title={lang === 'zh' ? '全站雙語秒搜 (Ctrl+K)' : 'Bilingual Quick Search (Ctrl+K)'}
      subtitle={
        lang === 'zh'
          ? '支援繁體中文、英文原名、社區俗稱（如：三傻、貓甲、電池、Torid）'
          : 'Search English, Traditional Chinese, or aliases (Cell, Eidolon, Khora, Torid)'
      }
      variant="sheet"
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.preventDefault()
                setSearchOpen(false)
              }
            }}
            placeholder={pickText(UI_STRINGS.searchPlaceholder, lang)}
            className="w-full rounded-xl border border-border bg-surface py-2.5 pl-10 pr-4 text-sm text-ink placeholder:text-ink-muted focus:border-orokin focus:outline-none"
          />
        </div>

        {!query.trim() && (
          <div className="rounded-xl border border-border/60 bg-card/50 p-3 text-xs text-ink-muted">
            <p className="font-semibold text-ink mb-2">
              {lang === 'zh' ? '熱門快速查詢關鍵字：' : 'Popular Quick Queries:'}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {['奧羅金電池', 'Orokin Cell', '三傻', '大蜘蛛', 'Apollo', 'Torid', 'Laetum', '貓甲', 'Endo', 'Virus / Viral'].map(
                (tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setQuery(tag.split(' / ')[0])}
                    className="rounded-lg border border-border bg-surface px-2.5 py-1 text-xs text-ink hover:border-orokin"
                  >
                    {tag}
                  </button>
                )
              )}
            </div>
          </div>
        )}

        {query.trim() && results.length === 0 && (
          <p className="py-6 text-center text-sm text-ink-muted">
            {lang === 'zh' ? '找不到符合的攻略或圖鑑項目，請嘗試簡短中英文關鍵字。' : 'No matching guides or items found.'}
          </p>
        )}

        {results.length > 0 && (
          <ul className="divide-y divide-border/50 rounded-xl border border-border bg-card">
            {results.map((res) => (
              <li key={res.id}>
                <button
                  type="button"
                  onClick={() => handleSelect(res)}
                  className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left hover:bg-card-hover"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface">
                      {kindIcon(res.kind)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">
                        {lang === 'zh' ? res.titleZh : res.titleEn}
                        {res.titleZh !== res.titleEn && (
                          <span className="ml-2 text-xs font-normal text-ink-muted">
                            {lang === 'zh' ? res.titleEn : res.titleZh}
                          </span>
                        )}
                      </p>
                      <p className="truncate text-xs text-ink-muted">
                        {lang === 'zh' ? res.subtitleZh : res.subtitleEn}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </ModalDialog>
  )
}
