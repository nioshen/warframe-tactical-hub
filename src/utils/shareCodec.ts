import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string'
import type {
  CustomRivenConfig,
  EquippedArchonShard,
  Polarity,
  SavedBuild,
} from '../types/warframe'

export interface SharedBuildPayload {
  v: 1
  n: string // name
  i: string // itemId
  k: 'w' | 'g' // warframe vs gear/weapon
  p: 0 | 1 // potato
  a: string | null // auraOrStanceId
  ap?: Polarity | null // auraPolarityOverride
  e: string | null // exilusId
  m: (string | null)[] // 8 slotModIds
  sp: (Polarity | null)[] // 8 slotPolarities
  ar?: (string | null)[] // arcaneIds
  ms?: 0 | 1 // maxStacks
  rv?: CustomRivenConfig | null // custom riven
  sh?: (EquippedArchonShard | null)[] // archon shards
  inc?: Record<string, string> // incarnon evolution selections
}

export function encodeBuildToParam(build: Omit<SavedBuild, 'id' | 'updatedAt'>): string {
  const payload: SharedBuildPayload = {
    v: 1,
    n: build.name.slice(0, 60),
    i: build.itemId,
    k: build.itemKind === 'warframe' ? 'w' : 'g',
    p: build.hasPotato ? 1 : 0,
    a: build.auraOrStanceId,
    ap: build.auraPolarityOverride ?? null,
    e: build.exilusId,
    m: build.slotModIds.slice(0, 8),
    sp: build.slotPolarities.slice(0, 8),
    ar: build.arcaneIds,
    ms: build.maxStacks ? 1 : 0,
    rv: build.riven ?? undefined,
    sh: build.archonShards ?? undefined,
    inc: build.incarnonChoices && Object.keys(build.incarnonChoices).length > 0 ? build.incarnonChoices : undefined,
  }
  return compressToEncodedURIComponent(JSON.stringify(payload))
}

export function decodeBuildFromParam(param: string): Omit<SavedBuild, 'id' | 'updatedAt'> | null {
  try {
    const json = decompressFromEncodedURIComponent(param)
    if (!json) return null
    const parsed = JSON.parse(json) as Partial<SharedBuildPayload>
    if (parsed.v !== 1 || !parsed.i || !Array.isArray(parsed.m)) return null

    const pad8 = <T,>(arr: T[] | undefined, fallback: T): T[] =>
      Array.from({ length: 8 }, (_, idx) => (arr && idx < arr.length ? arr[idx] : fallback))

    return {
      name: typeof parsed.n === 'string' && parsed.n.trim() ? parsed.n : 'Shared Build',
      itemId: parsed.i,
      itemKind: parsed.k === 'w' ? 'warframe' : 'weapon',
      hasPotato: parsed.p === 1,
      auraOrStanceId: parsed.a ?? null,
      auraPolarityOverride: parsed.ap ?? null,
      exilusId: parsed.e ?? null,
      slotModIds: pad8(parsed.m, null),
      slotPolarities: pad8(parsed.sp, null),
      arcaneIds: Array.isArray(parsed.ar) ? parsed.ar : [],
      maxStacks: parsed.ms === 1,
      riven: parsed.rv ?? null,
      archonShards: Array.isArray(parsed.sh) ? parsed.sh : undefined,
      incarnonChoices:
        parsed.inc && typeof parsed.inc === 'object' && !Array.isArray(parsed.inc)
          ? parsed.inc
          : undefined,
    }
  } catch {
    return null
  }
}
