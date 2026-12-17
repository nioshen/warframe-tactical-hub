import type { ResourceGuide } from '../types/warframe'
import { ocrNormalize, ocrSimilarity } from './buildImporter'

export interface ParsedResourceMatch {
  resource: ResourceGuide
  detectedCount: number
  rawLine: string
}

const CJK_RE = /[\u4e00-\u9fff]/
const COUNT_TOKEN_RE = /(?:^|[\s:x×(\[])((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?)\s*([kK])?(?=$|[\s)\],])/g

export function extractCountFromText(text: string): number | null {
  const matches = [...text.matchAll(COUNT_TOKEN_RE)]
  if (matches.length === 0) return null
  const last = matches[matches.length - 1]
  const rawNum = last[1].replace(/,/g, '')
  const val = Number.parseFloat(rawNum) * (last[2] ? 1000 : 1)
  if (!Number.isFinite(val) || val < 0) return null
  return Math.round(val)
}

function stripCountsToLabel(line: string): string {
  return line
    .replace(COUNT_TOKEN_RE, ' ')
    .replace(/[x×:()[\]|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function matchGuide(line: string, guides: ResourceGuide[]): ResourceGuide | null {
  const label = stripCountsToLabel(line)
  if (!label) return null
  const normLabel = label.toLowerCase().trim()

  // Pass 1: exact or substring match against names and aliases (prefer longest match)
  let bestContainLen = 0
  let bestContainGuide: ResourceGuide | null = null
  for (const guide of guides) {
    const candidates = [guide.name.en, guide.name.zh, ...guide.aliases]
    for (const rawCand of candidates) {
      const c = rawCand.toLowerCase().trim()
      if (!c) continue
      const isCjk = CJK_RE.test(c)
      if (isCjk ? c.length < 2 : c.length < 4) continue
      if (normLabel.includes(c) && c.length > bestContainLen) {
        bestContainLen = c.length
        bestContainGuide = guide
      }
    }
  }
  if (bestContainGuide) return bestContainGuide

  // Pass 2: OCR fuzzy fallback against primary bilingual names
  const ocrLabel = ocrNormalize(label)
  const isCjk = CJK_RE.test(ocrLabel)
  if (isCjk ? ocrLabel.length < 2 : ocrLabel.length < 5) return null

  let bestScore = 0
  let bestGuide: ResourceGuide | null = null
  for (const guide of guides) {
    const threshold = isCjk ? 0.75 : 0.8
    for (const cand of [guide.name.en, guide.name.zh]) {
      const nc = ocrNormalize(cand)
      if (!nc || (isCjk ? nc.length < 2 : nc.length < 4)) continue
      const sim = ocrSimilarity(ocrLabel, nc)
      if (sim >= threshold && sim > bestScore) {
        bestScore = sim
        bestGuide = guide
      }
    }
  }
  return bestGuide
}

export function parseResourceInventoryText(
  rawText: string,
  guides: ResourceGuide[]
): ParsedResourceMatch[] {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0)

  const results: ParsedResourceMatch[] = []
  const seenIds = new Set<string>()

  for (let i = 0; i < lines.length; i++) {
    const guide = matchGuide(lines[i], guides)
    if (!guide || seenIds.has(guide.id)) continue

    let detectedCount = extractCountFromText(lines[i])
    let rawLine = lines[i]

    if (detectedCount === null && i + 1 < lines.length && !matchGuide(lines[i + 1], guides)) {
      const nextCount = extractCountFromText(lines[i + 1])
      if (nextCount !== null) {
        detectedCount = nextCount
        rawLine = `${lines[i]} ${lines[i + 1]}`
      }
    }

    if (detectedCount !== null) {
      seenIds.add(guide.id)
      results.push({ resource: guide, detectedCount, rawLine })
    }
  }

  return results
}
