import { useCallback, useEffect, useState } from 'react'
import type { WorldstateData, WorldstateFissure } from '../types/warframe'

const API_URL = 'https://api.warframestat.us/pc/?language=en'

function formatCountdown(expiryIso?: string): string {
  if (!expiryIso) return '--:--'
  const diffMs = new Date(expiryIso).getTime() - Date.now()
  if (!Number.isFinite(diffMs) || diffMs <= 0) return '00:00'
  const totalSec = Math.floor(diffMs / 1000)
  const days = Math.floor(totalSec / 86400)
  const hours = Math.floor((totalSec % 86400) / 3600)
  const mins = Math.floor((totalSec % 3600) / 60)
  const secs = totalSec % 60
  if (days > 0) return `${days}d ${hours}h`
  if (hours > 0) return `${hours}h ${String(mins).padStart(2, '0')}m`
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

// Deterministic fallback Orb Vallis cycle (~26m40s full cycle: 6m40s Warm, 20m Cold)
function computeVallisFallback(): { state: string; timeLeft: string; isWarm: boolean } {
  const anchor = 1542396600 // known Vallis cycle start epoch
  const cycleLen = 1600
  const warmLen = 400
  const nowSec = Math.floor(Date.now() / 1000)
  const elapsed = ((nowSec - anchor) % cycleLen + cycleLen) % cycleLen
  const isWarm = elapsed < warmLen
  const remaining = isWarm ? warmLen - elapsed : cycleLen - elapsed
  const mins = Math.floor(remaining / 60)
  const secs = remaining % 60
  return {
    state: isWarm ? 'warm' : 'cold',
    timeLeft: `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`,
    isWarm,
  }
}

function buildFallbackWorldstate(): WorldstateData {
  const vallis = computeVallisFallback()
  return {
    cetusCycle: { state: 'day', timeLeft: '--:--', isDay: true },
    vallisCycle: vallis,
    cambionCycle: { state: 'fass', timeLeft: '--:--' },
    fissures: [],
    sortie: null,
    archonHunt: null,
    voidTrader: null,
    lastUpdated: Date.now(),
    isFallback: true,
  }
}

export function useWorldstate() {
  const [data, setData] = useState<WorldstateData>(() => buildFallbackWorldstate())
  const [loading, setLoading] = useState(true)
  const [tick, setTick] = useState(0)

  const fetchWorldstate = useCallback(async () => {
    setLoading(true)
    const controller = new AbortController()
    const timer = window.setTimeout(() => controller.abort(), 8000)
    try {
      const res = await fetch(API_URL, { signal: controller.signal })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const raw = (await res.json()) as Record<string, any>

      const fissures: WorldstateFissure[] = Array.isArray(raw.fissures)
        ? raw.fissures
            .filter((f: any) => !f.expired)
            .map((f: any) => ({
              id: String(f.id ?? `${f.node}-${f.tier}`),
              node: String(f.node ?? ''),
              missionType: String(f.missionType ?? ''),
              tier: String(f.tier ?? 'Lith'),
              tierNum: Number(f.tierNum ?? 1),
              enemy: String(f.enemy ?? ''),
              eta: String(f.eta ?? ''),
              expiry: String(f.expiry ?? ''),
              isHard: Boolean(f.isHard),
              isStorm: Boolean(f.isStorm),
            }))
            .sort((a: WorldstateFissure, b: WorldstateFissure) => a.tierNum - b.tierNum)
        : []

      setData({
        cetusCycle: {
          state: String(raw.cetusCycle?.state ?? 'day'),
          timeLeft: String(raw.cetusCycle?.timeLeft ?? '--:--'),
          expiry: raw.cetusCycle?.expiry,
          isDay: Boolean(raw.cetusCycle?.isDay),
        },
        vallisCycle: {
          state: String(raw.vallisCycle?.state ?? 'cold'),
          timeLeft: String(raw.vallisCycle?.timeLeft ?? '--:--'),
          expiry: raw.vallisCycle?.expiry,
          isWarm: Boolean(raw.vallisCycle?.isWarm),
        },
        cambionCycle: {
          state: String(raw.cambionCycle?.state ?? raw.cambionCycle?.active ?? 'fass'),
          timeLeft: String(raw.cambionCycle?.timeLeft ?? '--:--'),
          expiry: raw.cambionCycle?.expiry,
        },
        fissures,
        sortie: raw.sortie
          ? {
              boss: String(raw.sortie.boss ?? ''),
              faction: String(raw.sortie.faction ?? ''),
              eta: String(raw.sortie.eta ?? ''),
              variants: Array.isArray(raw.sortie.variants)
                ? raw.sortie.variants.map((v: any) => ({
                    missionType: String(v.missionType ?? ''),
                    modifier: String(v.modifier ?? ''),
                    node: String(v.node ?? ''),
                  }))
                : [],
            }
          : null,
        archonHunt: raw.archonHunt
          ? {
              boss: String(raw.archonHunt.boss ?? ''),
              eta: String(raw.archonHunt.eta || formatCountdown(raw.archonHunt.expiry)),
              missions: Array.isArray(raw.archonHunt.missions)
                ? raw.archonHunt.missions.map((m: any) => ({
                    type: String(m.type ?? ''),
                    node: String(m.node ?? ''),
                  }))
                : [],
            }
          : null,
        voidTrader: raw.voidTrader
          ? {
              active: Boolean(raw.voidTrader.active),
              location: String(raw.voidTrader.location ?? 'Relay'),
              startString: String(raw.voidTrader.startString ?? ''),
              endString: String(raw.voidTrader.endString ?? ''),
              character: String(raw.voidTrader.character ?? "Baro Ki'Teer"),
            }
          : null,
        lastUpdated: Date.now(),
        isFallback: false,
      })
    } catch {
      setData((prev) => (prev.fissures.length > 0 ? { ...prev, isFallback: true } : buildFallbackWorldstate()))
    } finally {
      window.clearTimeout(timer)
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchWorldstate()
    const poll = window.setInterval(() => {
      void fetchWorldstate()
    }, 60_000)
    const countdown = window.setInterval(() => {
      setTick((t) => t + 1)
    }, 1000)
    return () => {
      window.clearInterval(poll)
      window.clearInterval(countdown)
    }
  }, [fetchWorldstate])

  // Recompute live countdown strings every second without mutating API payload
  void tick
  const liveData: WorldstateData = {
    ...data,
    cetusCycle: {
      ...data.cetusCycle,
      timeLeft: data.cetusCycle.expiry ? formatCountdown(data.cetusCycle.expiry) : data.cetusCycle.timeLeft,
    },
    vallisCycle: {
      ...data.vallisCycle,
      timeLeft: data.vallisCycle.expiry
        ? formatCountdown(data.vallisCycle.expiry)
        : computeVallisFallback().timeLeft,
    },
    cambionCycle: {
      ...data.cambionCycle,
      timeLeft: data.cambionCycle.expiry ? formatCountdown(data.cambionCycle.expiry) : data.cambionCycle.timeLeft,
    },
    fissures: data.fissures.map((f) => ({
      ...f,
      eta: f.expiry ? formatCountdown(f.expiry) : f.eta,
    })),
  }

  return { worldstate: liveData, loading, refresh: fetchWorldstate }
}
