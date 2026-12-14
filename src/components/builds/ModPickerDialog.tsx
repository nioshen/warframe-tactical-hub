import { useMemo, useState } from 'react'
import { AlertTriangle, Search, Trash2 } from 'lucide-react'
import { useAppStore } from '../../hooks/useAppStore'
import type { CatalogMod, Polarity } from '../../types/warframe'
import { getModConflict, isModCompatibleWithItem, POLARITY_LABELS } from '../../utils/simulator'
import { ModalDialog } from '../common/ModalDialog'
import { getModRarityAccentClass, PolarityGlyph } from '../common/WarframeIcons'

interface ModPickerDialogProps {
  open: boolean
  onClose: () => void
  itemKind: 'warframe' | 'weapon'
  weaponCategory?: 'Primary' | 'Secondary' | 'Melee'
  weaponClass?: string
  slotMode: 'aura' | 'stance' | 'exilus' | 'normal'
  allMods: CatalogMod[]
  equippedModIds: (string | null)[]
  currentModId: string | null
  onSelectMod: (modId: string | null) => void
}

export function ModPickerDialog({
  open,
  onClose,
  itemKind,
  weaponCategory,
  weaponClass,
  slotMode,
  allMods,
  equippedModIds,
  currentModId,
  onSelectMod,
}: ModPickerDialogProps) {
  const { lang } = useAppStore()
  const [query, setQuery] = useState('')
  const [polFilter, setPolFilter] = useState<'all' | Polarity>('all')

  const compatibleMods = useMemo(() => {
    const q = query.trim().toLowerCase()
    return allMods
      .filter((m) => {
        if (slotMode === 'aura') return m.slotType === 'aura'
        if (slotMode === 'stance') return m.slotType === 'stance'
        if (slotMode === 'exilus') {
          return m.slotType === 'exilus' && isModCompatibleWithItem(m, itemKind, weaponCategory, weaponClass)
        }
        if (m.slotType === 'aura' || m.slotType === 'stance') return false
        return isModCompatibleWithItem(m, itemKind, weaponCategory, weaponClass)
      })
      .filter((m) => (polFilter === 'all' ? true : m.polarity === polFilter))
      .filter((m) => {
        if (!q) return true
        return [m.nameZh, m.nameEn, ...m.aliases, ...m.statsTextEn]
          .join(' ')
          .toLowerCase()
          .includes(q)
      })
      .slice(0, 60)
  }, [allMods, slotMode, itemKind, weaponCategory, weaponClass, polFilter, query])

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={lang === 'zh' ? '選擇 Mod 卡片' : 'Select Mod'}
      subtitle={
        slotMode === 'aura'
          ? (lang === 'zh' ? '光環槽（吻合極性提供雙倍容量加成）' : 'Aura Slot (Matching polarity doubles bonus)')
          : slotMode === 'stance'
            ? (lang === 'zh' ? '架式槽（提供額外容量加成）' : 'Stance Slot (Grants bonus capacity)')
            : slotMode === 'exilus'
              ? (lang === 'zh' ? '特殊功能槽（僅限功能型 Mod）' : 'Exilus Utility Slot')
              : (lang === 'zh' ? '輸入中英文名稱或屬性（例如：暴擊 / Crit / 鍍金）' : 'Search EN/ZH mod name or stat')
      }
      variant="sheet"
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
            <input
              type="search"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={lang === 'zh' ? '搜尋 Mod（如：膛線 / Serration / 盲怒）' : 'Search Mod name or stat...'}
              className="w-full rounded-xl border border-border bg-surface py-2 pl-9 pr-3 text-sm text-ink focus:border-orokin focus:outline-none"
            />
          </div>

          {currentModId && (
            <button
              type="button"
              onClick={() => {
                onSelectMod(null)
                onClose()
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-danger/50 bg-danger/10 px-3 py-2 text-xs font-semibold text-danger hover:bg-danger/20"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>{lang === 'zh' ? '卸下' : 'Remove'}</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['all', 'madurai', 'vazarin', 'naramon', 'zenurik', 'umbra'] as const).map((pol) => (
            <button
              key={pol}
              type="button"
              onClick={() => setPolFilter(pol)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium ${
                polFilter === pol
                  ? 'border-orokin bg-orokin text-on-orokin font-semibold'
                  : 'border-border bg-card text-ink-muted hover:text-ink'
              }`}
            >
              {pol === 'all' ? (
                <span>{lang === 'zh' ? '全部極性' : 'All'}</span>
              ) : (
                <>
                  <PolarityGlyph polarity={pol} className="h-3.5 w-3.5" />
                  <span className="sr-only">{POLARITY_LABELS[pol].en}</span>
                </>
              )}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {compatibleMods.map((mod) => {
            const conflictWith =
              mod.id === currentModId ? null : getModConflict(mod.id, equippedModIds)

            return (
              <button
                key={mod.id}
                type="button"
                disabled={Boolean(conflictWith)}
                onClick={() => {
                  onSelectMod(mod.id)
                  onClose()
                }}
                className={`flex flex-col justify-between rounded-xl border p-3 text-left transition-colors ${getModRarityAccentClass(mod)} ${
                  conflictWith
                    ? 'cursor-not-allowed border-border/40 bg-surface/40 opacity-55'
                    : mod.id === currentModId
                      ? 'border-orokin bg-orokin/10'
                      : 'border-border bg-card hover:border-orokin hover:bg-card-hover'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold text-ink">
                      {lang === 'zh' ? mod.nameZh : mod.nameEn}
                    </div>
                    {mod.nameZh !== mod.nameEn && (
                      <div className="truncate text-[11px] text-ink-muted">
                        {lang === 'zh' ? mod.nameEn : mod.nameZh}
                      </div>
                    )}
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-border bg-surface px-2 py-0.5 font-mono text-xs font-bold text-void">
                    <span>{mod.maxDrain}</span>
                    <PolarityGlyph polarity={mod.polarity} className="h-3 w-3" />
                  </span>
                </div>

                <div className="mt-2 space-y-0.5 text-[11px] text-ink-muted">
                  {mod.statsTextEn.slice(0, 3).map((line) => (
                    <div key={line} className="truncate">{line.replace(/\\n/g, ' ')}</div>
                  ))}
                </div>

                {conflictWith && (
                  <div className="mt-1.5 flex items-center gap-1 text-[11px] text-amber-700 dark:text-amber-300">
                    <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>{lang === 'zh' ? `與已裝備卡衝突 (${conflictWith})` : `Conflicts with ${conflictWith}`}</span>
                  </div>
                )}
              </button>
            )
          })}
        </div>
      </div>
    </ModalDialog>
  )
}
