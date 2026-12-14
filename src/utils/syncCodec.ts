import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string'
import type {
  FarmingTodoItem,
  Language,
  MasteryMap,
  MasteryStatus,
  PlayerStateFilter,
  SavedBuild,
  ThemeMode,
} from '../types/warframe'

export interface UserSyncState {
  v: 1
  lang: Language
  theme: ThemeMode
  playerFilter: PlayerStateFilter
  farmingList: FarmingTodoItem[]
  bookmarkedIds: string[]
  completedRoadmapIds: string[]
  savedBuilds: SavedBuild[]
  masteryMap?: MasteryMap
}

export const QR_SAFE_CHAR_LIMIT = 1800

function encodeMasteryCompact(map?: MasteryMap): Record<string, 'm' | 'o' | 'w'> | undefined {
  if (!map) return undefined
  const out: Record<string, 'm' | 'o' | 'w'> = {}
  for (const [k, v] of Object.entries(map)) {
    if (v === 'mastered') out[k] = 'm'
    else if (v === 'owned') out[k] = 'o'
    else if (v === 'wish') out[k] = 'w'
  }
  return Object.keys(out).length > 0 ? out : undefined
}

function decodeMasteryCompact(raw?: Record<string, string>): MasteryMap | undefined {
  if (!raw || typeof raw !== 'object') return undefined
  const out: MasteryMap = {}
  for (const [k, v] of Object.entries(raw)) {
    if (v === 'm' || v === 'mastered') out[k] = 'mastered'
    else if (v === 'o' || v === 'owned') out[k] = 'owned'
    else if (v === 'w' || v === 'wish') out[k] = 'wish'
  }
  return Object.keys(out).length > 0 ? out : undefined
}

export function encodeSyncPayload(
  state: UserSyncState,
  includeBuilds = true
): { code: string; trimmedBuilds: boolean } {
  const buildPayload = (withBuilds: boolean, withMastery: boolean): string =>
    compressToEncodedURIComponent(
      JSON.stringify({
        v: 1,
        l: state.lang,
        t: state.theme,
        pf: state.playerFilter,
        fl: state.farmingList,
        bm: state.bookmarkedIds,
        rm: state.completedRoadmapIds,
        sb: withBuilds ? state.savedBuilds : [],
        mm: withMastery ? encodeMasteryCompact(state.masteryMap) : undefined,
      })
    )

  const fullCode = buildPayload(includeBuilds, true)
  if (!includeBuilds || fullCode.length <= QR_SAFE_CHAR_LIMIT) {
    return { code: fullCode, trimmedBuilds: false }
  }
  const withoutBuilds = buildPayload(false, true)
  if (withoutBuilds.length <= QR_SAFE_CHAR_LIMIT) {
    return { code: withoutBuilds, trimmedBuilds: true }
  }
  return { code: buildPayload(false, false), trimmedBuilds: true }
}

export function decodeSyncPayload(raw: string): UserSyncState | null {
  try {
    const trimmed = raw.trim()
    // Support either full URL (?sync=...) or raw compressed code or raw JSON
    let code = trimmed
    if (trimmed.startsWith('http')) {
      const url = new URL(trimmed)
      code = url.searchParams.get('sync') ?? ''
    }
    if (code.startsWith('{')) {
      const parsedJson = JSON.parse(code) as Partial<UserSyncState>
      if (parsedJson.v !== 1 || !Array.isArray(parsedJson.farmingList)) return null
      return parsedJson as UserSyncState
    }

    const json = decompressFromEncodedURIComponent(code)
    if (!json) return null
    const d = JSON.parse(json) as {
      v: number
      l?: Language
      t?: ThemeMode
      pf?: PlayerStateFilter
      fl?: FarmingTodoItem[]
      bm?: string[]
      rm?: string[]
      sb?: SavedBuild[]
      mm?: Record<string, string>
    }
    if (d.v !== 1) return null

    return {
      v: 1,
      lang: d.l === 'en' ? 'en' : 'zh',
      theme: d.t === 'light' ? 'light' : 'dark',
      playerFilter: d.pf ?? { stage: 'early', party: 'solo', hasLootFrame: false },
      farmingList: Array.isArray(d.fl) ? d.fl : [],
      bookmarkedIds: Array.isArray(d.bm) ? d.bm : [],
      completedRoadmapIds: Array.isArray(d.rm) ? d.rm : [],
      savedBuilds: Array.isArray(d.sb) ? d.sb : [],
      masteryMap: decodeMasteryCompact(d.mm),
    }
  } catch {
    return null
  }
}

export function mergeUserData(
  current: UserSyncState,
  incoming: UserSyncState,
  mode: 'merge' | 'overwrite'
): UserSyncState {
  if (mode === 'overwrite') {
    return incoming
  }

  const todoMap = new Map<string, FarmingTodoItem>()
  for (const item of current.farmingList) todoMap.set(item.id, item)
  for (const item of incoming.farmingList) {
    const existing = todoMap.get(item.id)
    if (!existing) {
      todoMap.set(item.id, item)
    } else {
      todoMap.set(item.id, {
        ...existing,
        current: Math.max(existing.current, item.current),
        target: Math.max(existing.target, item.target),
        done: existing.done || item.done,
      })
    }
  }

  const buildMap = new Map<string, SavedBuild>()
  for (const b of current.savedBuilds) buildMap.set(b.id, b)
  for (const b of incoming.savedBuilds) {
    const existing = buildMap.get(b.id)
    if (!existing || b.updatedAt > existing.updatedAt) {
      buildMap.set(b.id, b)
    }
  }

  const statusRank: Record<MasteryStatus, number> = { wish: 1, owned: 2, mastered: 3 }
  const mergedMastery: MasteryMap = { ...(current.masteryMap ?? {}) }
  for (const [key, incStatus] of Object.entries(incoming.masteryMap ?? {})) {
    const curStatus = mergedMastery[key]
    if (!curStatus || statusRank[incStatus] > statusRank[curStatus]) {
      mergedMastery[key] = incStatus
    }
  }

  return {
    v: 1,
    lang: current.lang,
    theme: current.theme,
    playerFilter: incoming.playerFilter ?? current.playerFilter,
    farmingList: Array.from(todoMap.values()),
    bookmarkedIds: Array.from(new Set([...current.bookmarkedIds, ...incoming.bookmarkedIds])),
    completedRoadmapIds: Array.from(
      new Set([...current.completedRoadmapIds, ...incoming.completedRoadmapIds])
    ),
    savedBuilds: Array.from(buildMap.values()),
    masteryMap: Object.keys(mergedMastery).length > 0 ? mergedMastery : undefined,
  }
}
