import { useEffect, useState, type ReactNode } from 'react'
import { Crosshair, Shield, Swords, Target } from 'lucide-react'
import type { CatalogMod, Polarity } from '../../types/warframe'

export const WFCD_CDN_BASE = 'https://cdn.jsdelivr.net/gh/WFCD/warframe-items@master/data/img/'

export function PolarityGlyph({
  polarity,
  className = 'h-3.5 w-3.5',
}: {
  polarity: Polarity | null | undefined
  className?: string
}) {
  if (!polarity) {
    return (
      <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
        <circle cx="8" cy="8" r="5" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 2" opacity="0.65" />
      </svg>
    )
  }

  switch (polarity) {
    case 'madurai': // V blade
      return (
        <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
          <path d="M3 3.5L8 13L13 3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M5.5 3.5L8 8.2L10.5 3.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity="0.55" />
        </svg>
      )
    case 'vazarin': // D shield
      return (
        <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
          <path d="M4.5 3H8.5C11.5 3 13 5 13 8C13 11 11.5 13 8.5 13H4.5V3Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M7 5.5H8.3C9.9 5.5 10.6 6.6 10.6 8C10.6 9.4 9.9 10.5 8.3 10.5H7" stroke="currentColor" strokeWidth="1.2" opacity="0.55" />
        </svg>
      )
    case 'naramon': // — dash
      return (
        <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
          <path d="M2.5 8H13.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M5 5.5H11" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" opacity="0.55" />
        </svg>
      )
    case 'zenurik': // = twin waves/bars
      return (
        <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
          <path d="M3 5.5H13M3 10.5H13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <circle cx="8" cy="8" r="1.1" fill="currentColor" />
        </svg>
      )
    case 'unairu': // R / crescent ward
      return (
        <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
          <path d="M4 13V3.5H8.5C10.4 3.5 11.5 4.6 11.5 6.2C11.5 7.8 10.4 8.8 8.5 8.8H4M8.2 8.8L12 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'penjaga': // Y sentinel fork
      return (
        <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
          <path d="M3.5 3.5L8 8.2L12.5 3.5M8 8.2V13.2" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'umbra': // Umbral crescent + spire
      return (
        <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
          <path d="M4 4V9.2C4 11.6 5.8 13.2 8 13.2C10.2 13.2 12 11.6 12 9.2V4" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M8 2.5V8.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      )
    case 'aura': // ★ star
      return (
        <svg viewBox="0 0 16 16" fill="currentColor" className={className} aria-hidden="true">
          <path d="M8 1.8L9.8 5.6L14 6.2L11 9.1L11.7 13.3L8 11.3L4.3 13.3L5 9.1L2 6.2L6.2 5.6L8 1.8Z" />
        </svg>
      )
    case 'universal': // Omni diamond star
      return (
        <svg viewBox="0 0 16 16" fill="none" className={className} aria-hidden="true">
          <path d="M8 1.8L10.1 5.9L14.2 8L10.1 10.1L8 14.2L5.9 10.1L1.8 8L5.9 5.9L8 1.8Z" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.25" />
        </svg>
      )
  }
}

const ELEMENT_ALIASES: [string, string[]][] = [
  ['corrosive', ['corrosive', '腐蝕']],
  ['magnetic', ['magnetic', '磁力']],
  ['radiation', ['radiation', '輻射']],
  ['viral', ['viral', '病毒']],
  ['blast', ['blast', '爆炸']],
  ['gas', ['gas', '毒氣']],
  ['electricity', ['electricity', 'electric', '電擊']],
  ['toxin', ['toxin', '毒素']],
  ['heat', ['heat', '火焰']],
  ['cold', ['cold', '冰凍']],
  ['impact', ['impact', '衝擊']],
  ['puncture', ['puncture', '穿刺']],
  ['slash', ['slash', '切割']],
  ['void', ['void', '虛空']],
]

export function resolveElementKey(raw: string): string | null {
  const lower = raw.toLowerCase()
  for (const [key, terms] of ELEMENT_ALIASES) {
    if (terms.some((t) => lower.includes(t))) return key
  }
  return null
}

const ELEMENT_COLOR_CLASSES: Record<string, string> = {
  heat: 'text-orange-600 dark:text-orange-400',
  cold: 'text-sky-600 dark:text-sky-400',
  electricity: 'text-violet-600 dark:text-violet-400',
  toxin: 'text-emerald-600 dark:text-emerald-400',
  viral: 'text-fuchsia-600 dark:text-fuchsia-400',
  corrosive: 'text-lime-600 dark:text-lime-400',
  magnetic: 'text-indigo-600 dark:text-indigo-400',
  radiation: 'text-amber-600 dark:text-amber-300',
  gas: 'text-teal-600 dark:text-teal-300',
  blast: 'text-rose-600 dark:text-rose-400',
  impact: 'text-slate-600 dark:text-slate-300',
  puncture: 'text-cyan-700 dark:text-cyan-300',
  slash: 'text-red-600 dark:text-red-400',
  void: 'text-sky-500 dark:text-cyan-300',
}

export function ElementIcon({
  element,
  className = 'h-3.5 w-3.5',
}: {
  element: string
  className?: string
}) {
  const key = resolveElementKey(element) ?? 'void'
  const color = ELEMENT_COLOR_CLASSES[key] ?? 'text-orokin'
  const cls = `${className} ${color} shrink-0`

  const glyphs: Record<string, ReactNode> = {
    heat: (
      <path
        d="M8.5 2C8.5 2 12 4.8 12 8.2C12 10.8 10.2 13 8 13C5.8 13 4 11 4 8.6C4 6.8 5.2 5.2 6.2 4.3C6 5.8 6.8 6.8 7.5 7C7 5.1 7.6 3.2 8.5 2Z"
        fill="currentColor"
      />
    ),
    cold: (
      <>
        <path d="M8 2V14M2.8 5L13.2 11M13.2 5L2.8 11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="8" cy="8" r="1.4" fill="currentColor" />
      </>
    ),
    electricity: (
      <path d="M9.5 1.8L4 8.6H8L6.5 14.2L12 7.4H8L9.5 1.8Z" fill="currentColor" />
    ),
    toxin: (
      <>
        <path d="M8 2.2C10.5 5 12 7.2 12 9.4C12 11.7 10.2 13.5 8 13.5C5.8 13.5 4 11.7 4 9.4C4 7.2 5.5 5 8 2.2Z" stroke="currentColor" strokeWidth="1.6" fill="currentColor" fillOpacity="0.25" />
        <circle cx="8" cy="9.6" r="1.5" fill="currentColor" />
      </>
    ),
    viral: (
      <>
        <circle cx="8" cy="8" r="3" stroke="currentColor" strokeWidth="1.6" fill="currentColor" fillOpacity="0.2" />
        <path d="M8 2.2V5M8 11V13.8M2.2 8H5M11 8H13.8M3.9 3.9L5.8 5.8M10.2 10.2L12.1 12.1M12.1 3.9L10.2 5.8M5.8 10.2L3.9 12.1" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      </>
    ),
    corrosive: (
      <>
        <path d="M3 4.5H13L11.2 11.5C10.9 12.6 9.6 13.5 8 13.5C6.4 13.5 5.1 12.6 4.8 11.5L3 4.5Z" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.22" />
        <circle cx="6.8" cy="8" r="1" fill="currentColor" />
        <circle cx="9.6" cy="9.6" r="1" fill="currentColor" />
      </>
    ),
    magnetic: (
      <path d="M4.5 3.5V8.5C4.5 10.7 6 12.2 8 12.2C10 12.2 11.5 10.7 11.5 8.5V3.5M4.5 5.5H6.5M9.5 5.5H11.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    ),
    radiation: (
      <>
        <circle cx="8" cy="8" r="1.6" fill="currentColor" />
        <path d="M8 8L5.3 3.2A5.5 5.5 0 0 1 10.7 3.2L8 8ZM8 8L13.3 9.2A5.5 5.5 0 0 1 10.7 12.8L8 8ZM8 8L5.3 12.8A5.5 5.5 0 0 1 2.7 9.2L8 8Z" fill="currentColor" fillOpacity="0.75" />
      </>
    ),
    gas: (
      <>
        <path d="M4.5 11.5C3.1 11.5 2.2 10.5 2.2 9.2C2.2 8 3.1 7.1 4.2 7C4.7 5.2 6.3 4 8.2 4C10.4 4 12.1 5.5 12.4 7.4C13.3 7.7 13.8 8.5 13.8 9.5C13.8 10.6 12.9 11.5 11.7 11.5H4.5Z" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.22" />
      </>
    ),
    blast: (
      <path d="M8 1.8L9.6 5.5L13.6 4.2L11.2 7.6L14.2 10.4L10.1 10.6L9.4 14.2L7.2 11L3.3 12.6L4.9 8.8L1.8 6.5L5.8 5.7L8 1.8Z" fill="currentColor" />
    ),
    impact: (
      <path d="M4.5 4.5H11.5L13 8L11.5 11.5H4.5L3 8L4.5 4.5Z" stroke="currentColor" strokeWidth="1.7" fill="currentColor" fillOpacity="0.22" />
    ),
    puncture: (
      <path d="M2.5 13.5L13.5 2.5M13.5 2.5H8.5M13.5 2.5V7.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    ),
    slash: (
      <path d="M3 12.5C5.5 7 9 4.5 13.2 3.2C11.2 6.8 8.5 9.8 4.2 13L3 12.5Z" fill="currentColor" />
    ),
    void: (
      <path d="M8 2L13 8L8 14L3 8L8 2Z" stroke="currentColor" strokeWidth="1.6" fill="currentColor" fillOpacity="0.25" />
    ),
  }

  return (
    <svg viewBox="0 0 16 16" fill="none" className={cls} aria-hidden="true">
      {glyphs[key] ?? glyphs.void}
    </svg>
  )
}

export function ElementBadge({
  label,
  variant = 'neutral',
  className = '',
}: {
  label: string
  variant?: 'weakness' | 'resistance' | 'neutral'
  className?: string
}) {
  const key = resolveElementKey(label)
  const tone =
    variant === 'weakness'
      ? 'border-success/35 bg-success/10 text-success'
      : variant === 'resistance'
        ? 'border-danger/35 bg-danger/10 text-danger'
        : 'border-orokin/40 bg-orokin/10 text-ink'

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${tone} ${className}`}
    >
      {key && <ElementIcon element={key} className="h-3.5 w-3.5" />}
      <span>{label}</span>
    </span>
  )
}

export function GearCategoryIcon({
  category,
  className = 'h-3.5 w-3.5',
}: {
  category: 'warframe' | 'Primary' | 'Secondary' | 'Melee'
  className?: string
}) {
  switch (category) {
    case 'warframe':
      return <Shield className={className} aria-hidden="true" />
    case 'Primary':
      return <Crosshair className={className} aria-hidden="true" />
    case 'Secondary':
      return <Target className={className} aria-hidden="true" />
    case 'Melee':
      return <Swords className={className} aria-hidden="true" />
  }
}

export function GearThumbnail({
  imageName,
  category,
  sizeClass = 'h-9 w-9',
}: {
  imageName?: string | null
  category: 'warframe' | 'Primary' | 'Secondary' | 'Melee'
  sizeClass?: string
}) {
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [imageName])

  return (
    <span
      className={`${sizeClass} shrink-0 inline-flex items-center justify-center overflow-hidden rounded-lg border border-orokin/40 bg-surface p-0.5 text-orokin-bright`}
    >
      {imageName && !failed ? (
        <img
          src={`${WFCD_CDN_BASE}${encodeURIComponent(imageName)}`}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="h-full w-full object-contain"
        />
      ) : (
        <GearCategoryIcon category={category} className="h-4 w-4" />
      )}
    </span>
  )
}

export function getModRarityAccentClass(mod: CatalogMod | null | undefined): string {
  if (!mod) return ''
  const upperName = mod.nameEn.toUpperCase()
  const upperRarity = mod.rarity.toUpperCase()
  if (
    upperName.includes('PRIMED ') ||
    upperName.includes('GALVANIZED ') ||
    upperName.includes('UMBRAL ') ||
    upperName.includes('SACRIFICIAL ') ||
    upperName.includes('ARCHON ') ||
    upperRarity === 'LEGENDARY'
  ) {
    return 'border-l-[3px] border-l-sky-400'
  }
  if (upperRarity === 'RARE') {
    return 'border-l-[3px] border-l-amber-400'
  }
  if (upperRarity === 'UNCOMMON') {
    return 'border-l-[3px] border-l-slate-400'
  }
  return 'border-l-[3px] border-l-amber-700'
}
