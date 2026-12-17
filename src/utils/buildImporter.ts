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

const CJK_RE = /[\u4e00-\u9fff]/

export function ocrNormalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/1/g, 'l')
    .replace(/0/g, 'o')
    .replace(/\|/g, 'l')
    .replace(/rn/g, 'm')
    .replace(/[’'`".,:;_()[\]]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function levenshtein(a: string, b: string): number {
  const m = a.length
  const n = b.length
  if (m === 0) return n
  if (n === 0) return m
  let prev = Array.from({ length: n + 1 }, (_, j) => j)
  for (let i = 1; i <= m; i++) {
    const curr = [i]
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost)
    }
    prev = curr
  }
  return prev[n]
}

export function ocrSimilarity(a: string, b: string): number {
  const na = ocrNormalize(a)
  const nb = ocrNormalize(b)
  if (!na || !nb) return 0
  if (na === nb) return 1
  const maxLen = Math.max(na.length, nb.length)
  return 1 - levenshtein(na, nb) / maxLen
}

function matchAsciiBoundary(haystack: string, needle: string): boolean {
  const idx = haystack.indexOf(needle)
  if (idx < 0) return false
  const before = idx === 0 ? ' ' : haystack[idx - 1]
  const after = idx + needle.length >= haystack.length ? ' ' : haystack[idx + needle.length]
  return !/[a-z0-9]/.test(before) && !/[a-z0-9]/.test(after)
}

function bestContainedMatchLength(line: string, candidates: string[]): number {
  const lineOcr = ocrNormalize(line)
  if (!lineOcr) return 0
  let best = 0
  for (const rawCand of candidates) {
    const c = ocrNormalize(rawCand)
    if (!c) continue
    const isCjk = CJK_RE.test(c)
    if (isCjk ? c.length < 2 : c.length < 5) continue
    const matched = isCjk ? lineOcr.includes(c) : matchAsciiBoundary(lineOcr, c)
    if (matched && c.length > best) {
      best = c.length
    }
  }
  return best
}

function bestFuzzyScore(token: string, candidates: string[]): number {
  const nt = ocrNormalize(token)
  const isCjk = CJK_RE.test(nt)
  if (isCjk ? nt.length < 2 : nt.length < 5) return 0
  let best = 0
  for (const cand of candidates) {
    const nc = ocrNormalize(cand)
    if (!nc) continue
    const minLen = isCjk ? 2 : 5
    if (nc.length < minLen) continue
    const sim = ocrSimilarity(nt, nc)
    const threshold = isCjk ? 0.75 : 0.8
    if (sim >= threshold && sim > best) {
      best = sim
    }
  }
  return best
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

  // OCR fuzzy fallback for item header tokens >= 5 chars (or CJK >= 3 chars)
  const fuzzyCheckLen = CJK_RE.test(n) ? n.length >= 3 : n.length >= 5
  if (fuzzyCheckLen) {
    let bestScore = 0
    let bestHit: { kind: 'warframe'; item: CatalogWarframe } | { kind: 'weapon'; item: CatalogWeapon } | null = null
    for (const wf of warframes) {
      const score = bestFuzzyScore(token, [wf.nameEn, wf.nameZh, ...wf.aliases])
      if (score > bestScore) {
        bestScore = score
        bestHit = { kind: 'warframe', item: wf }
      }
    }
    for (const wp of weapons) {
      const score = bestFuzzyScore(token, [wp.nameEn, wp.nameZh, ...wp.aliases])
      if (score > bestScore) {
        bestScore = score
        bestHit = { kind: 'weapon', item: wp }
      }
    }
    if (bestHit) return bestHit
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

  let bestContainLen = 0
  let bestContainArc: CatalogArcane | null = null
  for (const arc of arcanes) {
    const len = bestContainedMatchLength(n, [arc.name.en, arc.name.zh])
    if (len > bestContainLen) {
      bestContainLen = len
      bestContainArc = arc
    }
  }
  if (bestContainArc) return bestContainArc

  let bestScore = 0
  let bestArc: CatalogArcane | null = null
  for (const arc of arcanes) {
    const score = bestFuzzyScore(token, [arc.name.en, arc.name.zh])
    if (score > bestScore) {
      bestScore = score
      bestArc = arc
    }
  }
  return bestArc
}

function findExactModInPool(n: string, pool: CatalogMod[]): CatalogMod | null {
  for (const m of pool) {
    if (
      m.id === n ||
      norm(m.nameEn) === n ||
      norm(m.nameZh) === n ||
      m.aliases.some((a) => norm(a) === n)
    ) {
      return m
    }
  }
  return null
}

function findContainedModInPool(n: string, pool: CatalogMod[]): CatalogMod | null {
  let bestLen = 0
  let bestMod: CatalogMod | null = null
  for (const m of pool) {
    const len = bestContainedMatchLength(n, [m.nameEn, m.nameZh, ...m.aliases])
    if (len > bestLen) {
      bestLen = len
      bestMod = m
    }
  }
  return bestMod
}

function findFuzzyModInPool(token: string, pool: CatalogMod[]): CatalogMod | null {
  let bestScore = 0
  let bestMod: CatalogMod | null = null
  for (const m of pool) {
    const score = bestFuzzyScore(token, [m.nameEn, m.nameZh, ...m.aliases])
    if (score > bestScore) {
      bestScore = score
      bestMod = m
    }
  }
  return bestMod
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
  const exactPrimary = findExactModInPool(n, searchPool)
  if (exactPrimary) return exactPrimary

  if (searchPool !== mods) {
    const exactFallback = findExactModInPool(n, mods)
    if (exactFallback) return exactFallback
  }

  const containPrimary = findContainedModInPool(n, searchPool)
  if (containPrimary) return containPrimary

  if (searchPool !== mods) {
    const containFallback = findContainedModInPool(n, mods)
    if (containFallback) return containFallback
  }

  const fuzzyPrimary = findFuzzyModInPool(token, searchPool)
  if (fuzzyPrimary) return fuzzyPrimary

  if (searchPool !== mods) {
    return findFuzzyModInPool(token, mods)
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
