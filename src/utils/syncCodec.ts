import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string'
import type {
  FarmingTodoItem,
  Language,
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
}

export const QR_SAFE_CHAR_LIMIT = 1800

export function encodeSyncPayload(
  state: UserSyncState,
  includeBuilds = true
): { code: string; trimmedBuilds: boolean } {
  const buildPayload = (withBuilds: boolean): string =>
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
      })
    )

  const fullCode = buildPayload(includeBuilds)
  if (!includeBuilds || fullCode.length <= QR_SAFE_CHAR_LIMIT) {
    return { code: fullCode, trimmedBuilds: false }
  }
  return { code: buildPayload(false), trimmedBuilds: true }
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
  }
}
