import type {
  CatalogArcane,
  CatalogMod,
  CatalogWarframe,
  CatalogWeapon,
} from '../types/warframe'
import { getModConflict, isModCompatibleWithItem } from './simulator'

export interface ParsedCommunityBuild {
  itemKind: 'warframe' | 'weapon'
  itemId: string | null
  itemNameZh: string | null
  itemNameEn: string | null
  auraOrStanceId: string | null
  exilusId: string | null
  slotModIds: (string | null)[]
  arcaneIds: (string | null)[]
  matchedCount: number
  unmatchedLines: string[]
  detectedFromUrl: boolean
}

function norm(s: string): string {
  return s
    .toLowerCase()
    .replace(/[’'`"]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function cleanToken(raw: string): string {
  return raw
    .replace(/^\s*(?:[-*•]+|\d+[.)]|\[[xX ]\])\s*/, '')
    .replace(/\s*[\(\[]\s*(?:r\d+|max|rank\s*\d+|forma|\d+\s*[vd\-=]?)\s*[\)\]]\s*$/gi, '')
    .replace(/\s+(?:r\d+|rank\s*\d+)\s*$/gi, '')
    .trim()
}

function findItemBySlugOrText(
  token: string,
  warframes: CatalogWarframe[],
  weapons: CatalogWeapon[]
): { kind: 'warframe'; item: CatalogWarframe } | { kind: 'weapon'; item: CatalogWeapon } | null {
  const n = norm(token)
  const slugified = n.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  if (!n) return null

  for (const wf of warframes) {
    if (
      wf.id === slugified ||
      norm(wf.nameEn) === n ||
      norm(wf.nameZh) === n ||
      wf.aliases.some((a) => norm(a) === n)
    ) {
      return { kind: 'warframe', item: wf }
    }
  }
  for (const wp of weapons) {
    if (
      wp.id === slugified ||
      norm(wp.nameEn) === n ||
      norm(wp.nameZh) === n ||
      wp.aliases.some((a) => norm(a) === n)
    ) {
      return { kind: 'weapon', item: wp }
    }
  }

  // Fallback for Overframe slugs like "torid-incarnon" or "revenant-prime-steel-path"
  if (slugified.includes('-')) {
    const allItems: (
      | { kind: 'warframe'; item: CatalogWarframe }
      | { kind: 'weapon'; item: CatalogWeapon }
    )[] = [
      ...warframes.map((item) => ({ kind: 'warframe' as const, item })),
      ...weapons.map((item) => ({ kind: 'weapon' as const, item })),
    ]
    const sorted = allItems.sort((a, b) => b.item.id.length - a.item.id.length)
    for (const entry of sorted) {
      if (slugified === entry.item.id || slugified.startsWith(`${entry.item.id}-`)) {
        return entry
      }
    }
  }
  return null
}

function findBestArcane(token: string, arcanes: CatalogArcane[]): CatalogArcane | null {
  const n = norm(token)
  if (!n) return null
  for (const arc of arcanes) {
    if (
      arc.id === n ||
      arc.slug.replace(/_/g, ' ') === n ||
      norm(arc.name.en) === n ||
      norm(arc.name.zh) === n
    ) {
      return arc
    }
  }
  return null
}

function findBestMod(
  token: string,
  mods: CatalogMod[],
  item: { kind: 'warframe'; item: CatalogWarframe } | { kind: 'weapon'; item: CatalogWeapon } | null
): CatalogMod | null {
  const n = norm(token)
  if (!n) return null

  const candidates = item
    ? mods.filter((m) =>
        item.kind === 'warframe'
          ? isModCompatibleWithItem(m, 'warframe')
          : isModCompatibleWithItem(m, 'weapon', item.item.category, item.item.weaponClass)
      )
    : mods

  const searchPool = candidates.length > 0 ? candidates : mods
  for (const m of searchPool) {
    if (
      m.id === n ||
      norm(m.nameEn) === n ||
      norm(m.nameZh) === n ||
      m.aliases.some((a) => norm(a) === n)
    ) {
      return m
    }
  }

  // Secondary check across full mod pool in case item wasn't compatible or undetected
  if (candidates !== mods) {
    for (const m of mods) {
      if (
        m.id === n ||
        norm(m.nameEn) === n ||
        norm(m.nameZh) === n ||
        m.aliases.some((a) => norm(a) === n)
      ) {
        return m
      }
    }
  }

  return null
}

export function parseCommunityBuildText(
  rawText: string,
  catalog: {
    warframes: CatalogWarframe[]
    weapons: CatalogWeapon[]
    mods: CatalogMod[]
    arcanes: CatalogArcane[]
  }
): ParsedCommunityBuild {
  const trimmed = rawText.trim()
  let detectedItem:
    | { kind: 'warframe'; item: CatalogWarframe }
    | { kind: 'weapon'; item: CatalogWeapon }
    | null = null
  let detectedFromUrl = false

  // Detect Overframe URLs
  const overframeMatch = trimmed.match(
    /overframe\.gg\/(?:build\/\d+|items\/arsenal\/\d+)\/([a-z0-9-]+)/i
  )
  if (overframeMatch) {
    const slugMatch = findItemBySlugOrText(
      overframeMatch[1],
      catalog.warframes,
      catalog.weapons
    )
    if (slugMatch) {
      detectedItem = slugMatch
      detectedFromUrl = true
    }
  }

  const lines = trimmed
    .split(/[\r\n,，/|·;]+/)
    .map((l) => cleanToken(l))
    .filter((l) => l.length > 0 && !/^https?:\/\//i.test(l))

  let auraOrStanceId: string | null = null
  let exilusId: string | null = null
  const slotModIds: (string | null)[] = Array(8).fill(null)
  const arcaneIds: (string | null)[] = []
  const unmatchedLines: string[] = []
  let matchedCount = 0

  for (const line of lines) {
    // Check if this line explicitly identifies the Warframe or Weapon
    if (!detectedItem) {
      const itemHit = findItemBySlugOrText(line, catalog.warframes, catalog.weapons)
      if (itemHit) {
        detectedItem = itemHit
        continue
      }
    } else {
      const dupItem = findItemBySlugOrText(line, catalog.warframes, catalog.weapons)
      if (dupItem && dupItem.item.id === detectedItem.item.id) {
        continue
      }
    }

    const arcHit = findBestArcane(line, catalog.arcanes)
    if (arcHit) {
      const maxArcanes = detectedItem?.kind === 'weapon' ? 1 : 2
      if (!arcaneIds.includes(arcHit.id) && arcaneIds.length < maxArcanes) {
        arcaneIds.push(arcHit.id)
        matchedCount += 1
      }
      continue
    }

    const modHit = findBestMod(line, catalog.mods, detectedItem)
    if (modHit) {
      if (modHit.slotType === 'aura' || modHit.slotType === 'stance') {
        if (!auraOrStanceId) {
          auraOrStanceId = modHit.id
          matchedCount += 1
        }
        continue
      }

      if (modHit.slotType === 'exilus' && !exilusId) {
        exilusId = modHit.id
        matchedCount += 1
        continue
      }

      if (!getModConflict(modHit.id, slotModIds)) {
        const emptyIdx = slotModIds.findIndex((id) => id === null)
        if (emptyIdx >= 0) {
          slotModIds[emptyIdx] = modHit.id
          matchedCount += 1
        }
      }
      continue
    }

    unmatchedLines.push(line)
  }

  const maxArcanes = detectedItem?.kind === 'weapon' ? 1 : 2
  while (arcaneIds.length < maxArcanes) arcaneIds.push(null)

  return {
    itemKind: detectedItem?.kind ?? 'warframe',
    itemId: detectedItem?.item.id ?? null,
    itemNameZh: detectedItem ? detectedItem.item.nameZh : null,
    itemNameEn: detectedItem ? detectedItem.item.nameEn : null,
    auraOrStanceId,
    exilusId,
    slotModIds,
    arcaneIds,
    matchedCount,
    unmatchedLines,
    detectedFromUrl,
  }
}
