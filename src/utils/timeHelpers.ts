export function getArgonDecayCountdown(now: Date = new Date()): {
  hours: number
  minutes: number
  isUrgent: boolean
  textZh: string
  textEn: string
} {
  const nextUtcMidnight = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1,
    0,
    0,
    0
  )
  const diffMs = Math.max(0, nextUtcMidnight - now.getTime())
  const totalMins = Math.floor(diffMs / 60_000)
  const hours = Math.floor(totalMins / 60)
  const minutes = totalMins % 60
  const isUrgent = hours < 3
  return {
    hours,
    minutes,
    isUrgent,
    textZh: `距每日 08:00 減半剩 ${hours}h ${String(minutes).padStart(2, '0')}m`,
    textEn: `${hours}h ${String(minutes).padStart(2, '0')}m until 00:00 UTC decay`,
  }
}

export function parseCycleProgress(timeLeft: string, totalMinutes: number): number | null {
  if (!timeLeft || totalMinutes <= 0) return null
  const clean = timeLeft.trim()
  if (!clean || clean === '--:--') return null

  let remMinutes: number | null = null
  const hm = clean.match(/(\d+)\s*h\s*(\d+)\s*m/i)
  const ms = clean.match(/(\d+)\s*m\s*(\d+)\s*s/i)
  const colon = clean.match(/^(\d+):(\d+)$/)
  const minsOnly = clean.match(/^(\d+)\s*m$/i)

  if (hm) {
    remMinutes = Number(hm[1]) * 60 + Number(hm[2])
  } else if (ms) {
    remMinutes = Number(ms[1]) + Number(ms[2]) / 60
  } else if (colon) {
    remMinutes = Number(colon[1]) + Number(colon[2]) / 60
  } else if (minsOnly) {
    remMinutes = Number(minsOnly[1])
  }

  if (remMinutes === null || !Number.isFinite(remMinutes)) return null
  const elapsed = Math.max(0, totalMinutes - remMinutes)
  return Math.max(0, Math.min(100, Math.round((elapsed / totalMinutes) * 100)))
}
