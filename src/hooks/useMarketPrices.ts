import { useEffect, useState } from 'react'
import type { MarketItemPrice, MarketSnapshot } from '../types/warframe'

let cachedSnapshot: MarketSnapshot | null = null

export function useMarketPrices() {
  const [snapshot, setSnapshot] = useState<MarketSnapshot | null>(cachedSnapshot)

  useEffect(() => {
    if (cachedSnapshot) return
    import('../data/generated/market.json')
      .then((mod) => {
        cachedSnapshot = mod.default as unknown as MarketSnapshot
        setSnapshot(cachedSnapshot)
      })
      .catch(() => {})
  }, [])

  const getItemPrice = (id: string | null): MarketItemPrice | null => {
    if (!id || !snapshot) return null
    return snapshot.items[id] ?? null
  }

  return {
    snapshot,
    primeSets: snapshot?.primeSets ?? [],
    getItemPrice,
    updatedAt: snapshot?.updatedAt ?? null,
  }
}
