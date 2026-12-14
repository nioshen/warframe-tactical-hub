import type { BilingualText } from '../../types/warframe'

export interface DuviriWeaponEntry {
  weaponId: string
  name: BilingualText
  category: 'Primary' | 'Secondary' | 'Melee'
  isMetaPick?: boolean
}

export interface DuviriWeekSchedule {
  weekLetter: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H'
  weekNum: number
  title: BilingualText
  weapons: DuviriWeaponEntry[]
}

export const DUVIRI_INCARNON_WEEKS: DuviriWeekSchedule[] = [
  {
    weekLetter: 'A',
    weekNum: 1,
    title: { zh: '第 1 週 (Week A · 元祖經典)', en: 'Week 1 (Rotation A)' },
    weapons: [
      { weaponId: 'braton-prime', name: { zh: '伯拉頓 Braton', en: 'Braton' }, category: 'Primary' },
      { weaponId: 'lato', name: { zh: '拉托 Lato', en: 'Lato' }, category: 'Secondary' },
      { weaponId: 'skana', name: { zh: '空刃 Skana', en: 'Skana' }, category: 'Melee' },
      { weaponId: 'paris-prime', name: { zh: '帕里斯 Paris', en: 'Paris' }, category: 'Primary' },
      { weaponId: 'kunai', name: { zh: '苦無 Kunai', en: 'Kunai' }, category: 'Secondary' },
    ],
  },
  {
    weekLetter: 'B',
    weekNum: 2,
    title: { zh: '第 2 週 (Week B · 狂野霰彈)', en: 'Week 2 (Rotation B)' },
    weapons: [
      { weaponId: 'boar-prime', name: { zh: '野豬 Boar', en: 'Boar' }, category: 'Primary', isMetaPick: true },
      { weaponId: 'gammacor', name: { zh: '咖瑪腕甲槍 Gammacor', en: 'Gammacor' }, category: 'Secondary' },
      { weaponId: 'angstrum', name: { zh: '安格斯壯 Angstrum', en: 'Angstrum' }, category: 'Secondary' },
      { weaponId: 'gorgon', name: { zh: '蛇髮女妖 Gorgon', en: 'Gorgon' }, category: 'Primary' },
      { weaponId: 'anku', name: { zh: '奪魂死鐮 Anku', en: 'Anku' }, category: 'Melee' },
    ],
  },
  {
    weekLetter: 'C',
    weekNum: 3,
    title: { zh: '第 3 週 (Week C · 爆傷全能週)', en: 'Week 3 (Rotation C)' },
    weapons: [
      { weaponId: 'bo-prime', name: { zh: '玻之武杖 Bo', en: 'Bo' }, category: 'Melee' },
      { weaponId: 'latron-prime', name: { zh: '拉特昂 Latron', en: 'Latron' }, category: 'Primary', isMetaPick: true },
      { weaponId: 'furis', name: { zh: '盜賊 Furis', en: 'Furis' }, category: 'Secondary', isMetaPick: true },
      { weaponId: 'furax', name: { zh: '弗拉克斯 Furax', en: 'Furax' }, category: 'Melee' },
      { weaponId: 'strun-prime', name: { zh: '斯特朗 Strun', en: 'Strun' }, category: 'Primary', isMetaPick: true },
    ],
  },
  {
    weekLetter: 'D',
    weekNum: 4,
    title: { zh: '第 4 週 (Week D · 假紫卡與重擊)', en: 'Week 4 (Rotation D)' },
    weapons: [
      { weaponId: 'lex-prime', name: { zh: '雷克斯 Lex', en: 'Lex' }, category: 'Secondary', isMetaPick: true },
      { weaponId: 'sancti-magistar', name: { zh: '執法者 Magistar', en: 'Magistar' }, category: 'Melee', isMetaPick: true },
      { weaponId: 'boltor-prime', name: { zh: '螺釘步槍 Boltor', en: 'Boltor' }, category: 'Primary' },
      { weaponId: 'bronco-prime', name: { zh: '野馬 Bronco', en: 'Bronco' }, category: 'Secondary' },
      { weaponId: 'ceramic-dagger', name: { zh: '陶瓷匕首 Ceramic Dagger', en: 'Ceramic Dagger' }, category: 'Melee', isMetaPick: true },
    ],
  },
  {
    weekLetter: 'E',
    weekNum: 5,
    title: { zh: '第 5 週 (Week E · 托里德神武週!)', en: 'Week 5 (Rotation E · S-Tier!)' },
    weapons: [
      { weaponId: 'torid', name: { zh: '托里德 Torid', en: 'Torid' }, category: 'Primary', isMetaPick: true },
      { weaponId: 'dual-toxocyst', name: { zh: '雙子毒囊 Dual Toxocyst', en: 'Dual Toxocyst' }, category: 'Secondary', isMetaPick: true },
      { weaponId: 'dual-ichor', name: { zh: '雙子巴薩克/靈液 Dual Ichor', en: 'Dual Ichor' }, category: 'Melee', isMetaPick: true },
      { weaponId: 'miter', name: { zh: '米特爾 Miter', en: 'Miter' }, category: 'Primary' },
      { weaponId: 'atomos', name: { zh: '原子礦融砲 Atomos', en: 'Atomos' }, category: 'Secondary' },
    ],
  },
  {
    weekLetter: 'F',
    weekNum: 6,
    title: { zh: '第 6 週 (Week F · 伯斯頓掃圖)', en: 'Week 6 (Rotation F)' },
    weapons: [
      { weaponId: 'ack-brunt', name: { zh: '認知 & 衝擊 Ack & Brunt', en: 'Ack & Brunt' }, category: 'Melee' },
      { weaponId: 'soma-prime', name: { zh: '月神 Soma', en: 'Soma' }, category: 'Primary' },
      { weaponId: 'vasto-prime', name: { zh: '瓦斯托 Vasto', en: 'Vasto' }, category: 'Secondary' },
      { weaponId: 'nami-solo', name: { zh: '海波單劍 Nami Solo', en: 'Nami Solo' }, category: 'Melee' },
      { weaponId: 'burston-prime', name: { zh: '伯斯頓 Burston', en: 'Burston' }, category: 'Primary', isMetaPick: true },
    ],
  },
  {
    weekLetter: 'G',
    weekNum: 7,
    title: { zh: '第 7 週 (Week G · 小黑三件套)', en: 'Week 7 (Rotation G)' },
    weapons: [
      { weaponId: 'zylok-prime', name: { zh: '齊洛克 Zylok', en: 'Zylok' }, category: 'Secondary' },
      { weaponId: 'sibear', name: { zh: '西伯利亞冰錘 Sibear', en: 'Sibear' }, category: 'Melee' },
      { weaponId: 'dread', name: { zh: '恐懼 Dread', en: 'Dread' }, category: 'Primary' },
      { weaponId: 'despair', name: { zh: '絕望 Despair', en: 'Despair' }, category: 'Secondary' },
      { weaponId: 'hate', name: { zh: '憎恨 Hate', en: 'Hate' }, category: 'Melee', isMetaPick: true },
    ],
  },
  {
    weekLetter: 'H',
    weekNum: 8,
    title: { zh: '第 8 週 (Week H · 蓮花與雙匕)', en: 'Week 8 (Rotation H)' },
    weapons: [
      { weaponId: 'dera-vandal', name: { zh: '德拉 Dera', en: 'Dera' }, category: 'Primary' },
      { weaponId: 'sybaris-prime', name: { zh: '席芭莉絲 Sybaris', en: 'Sybaris' }, category: 'Primary' },
      { weaponId: 'cestra', name: { zh: '錫斯特 Cestra', en: 'Cestra' }, category: 'Secondary' },
      { weaponId: 'sicarus-prime', name: { zh: '暗殺者 Sicarus', en: 'Sicarus' }, category: 'Secondary' },
      { weaponId: 'okina-prime', name: { zh: '翁 Okina', en: 'Okina' }, category: 'Melee', isMetaPick: true },
    ],
  },
]

const ANCHOR_MONDAY_UTC_MS = Date.UTC(2024, 9, 7, 0, 0, 0) // 2024-10-07T00:00:00Z (Week H debut cycle)
const WEEK_MS = 7 * 24 * 60 * 60 * 1000

export interface DuviriRotationStatus {
  currentWeek: DuviriWeekSchedule
  nextWeek: DuviriWeekSchedule
  allWeeks: DuviriWeekSchedule[]
  currentIndex: number
}

export function getDuviriCircuitRotation(date: Date = new Date()): DuviriRotationStatus {
  const weeksElapsed = Math.floor((date.getTime() - ANCHOR_MONDAY_UTC_MS) / WEEK_MS)
  const len = DUVIRI_INCARNON_WEEKS.length
  const currentIndex = (((7 + weeksElapsed) % len) + len) % len
  const nextIndex = (currentIndex + 1) % len

  return {
    currentWeek: DUVIRI_INCARNON_WEEKS[currentIndex],
    nextWeek: DUVIRI_INCARNON_WEEKS[nextIndex],
    allWeeks: DUVIRI_INCARNON_WEEKS,
    currentIndex,
  }
}
