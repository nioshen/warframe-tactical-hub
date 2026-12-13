import type { ArchonShardBonusDef, ArchonShardColor, BilingualText, EquippedArchonShard } from '../../types/warframe'

export interface ArchonShardColorMeta {
  color: ArchonShardColor
  name: BilingualText
  dotClass: string
  borderClass: string
  bonuses: ArchonShardBonusDef[]
}

export const ARCHON_SHARD_CATALOG: ArchonShardColorMeta[] = [
  {
    color: 'crimson',
    name: { zh: '深紅 (Crimson)', en: 'Crimson' },
    dotClass: 'bg-rose-500',
    borderClass: 'border-rose-500/50 text-rose-600 dark:text-rose-300',
    bonuses: [
      { id: 'str', label: { zh: '技能強度', en: 'Ability Strength' }, normalVal: 10, tauVal: 15, statKey: 'abilityStrength', unit: '%' },
      { id: 'dur', label: { zh: '技能持續時間', en: 'Ability Duration' }, normalVal: 10, tauVal: 15, statKey: 'abilityDuration', unit: '%' },
      { id: 'melee_cd', label: { zh: '近戰暴擊傷害', en: 'Melee Crit Damage' }, normalVal: 25, tauVal: 37.5, unit: '%' },
      { id: 'primary_sc', label: { zh: '主要武器觸發率', en: 'Primary Status Chance' }, normalVal: 25, tauVal: 37.5, unit: '%' },
    ],
  },
  {
    color: 'amber',
    name: { zh: '琥珀 (Amber)', en: 'Amber' },
    dotClass: 'bg-amber-400',
    borderClass: 'border-amber-500/50 text-amber-700 dark:text-amber-300',
    bonuses: [
      { id: 'cast', label: { zh: '施法速度', en: 'Casting Speed' }, normalVal: 25, tauVal: 37.5, unit: '%' },
      { id: 'init_energy', label: { zh: '開場能量填充', en: 'Max Energy Filled on Spawn' }, normalVal: 30, tauVal: 45, unit: '%' },
      { id: 'parkour', label: { zh: '跑酷速度', en: 'Parkour Velocity' }, normalVal: 15, tauVal: 22.5, unit: '%' },
      { id: 'orb_eff', label: { zh: '能量球效率', en: 'Effectiveness on Energy Orbs' }, normalVal: 50, tauVal: 75, unit: '%' },
    ],
  },
  {
    color: 'azure',
    name: { zh: '蔚藍 (Azure)', en: 'Azure' },
    dotClass: 'bg-sky-400',
    borderClass: 'border-sky-500/50 text-sky-700 dark:text-sky-300',
    bonuses: [
      { id: 'hp', label: { zh: '生命值上限', en: 'Max Health' }, normalVal: 150, tauVal: 225, statKey: 'flatHealth', unit: '' },
      { id: 'shield', label: { zh: '護盾容量', en: 'Shield Capacity' }, normalVal: 150, tauVal: 225, statKey: 'flatShield', unit: '' },
      { id: 'armor', label: { zh: '基礎護甲值', en: 'Armor' }, normalVal: 150, tauVal: 225, statKey: 'flatArmor', unit: '' },
      { id: 'energy', label: { zh: '能量上限', en: 'Max Energy' }, normalVal: 50, tauVal: 75, statKey: 'flatEnergy', unit: '' },
    ],
  },
  {
    color: 'violet',
    name: { zh: '紫晶 (Violet)', en: 'Violet' },
    dotClass: 'bg-purple-500',
    borderClass: 'border-purple-500/50 text-purple-700 dark:text-purple-300',
    bonuses: [
      { id: 'violet_melee_cd', label: { zh: '近戰暴擊傷害（500能量翻倍）', en: 'Melee Crit Damage (2x at 500+ Energy)' }, normalVal: 25, tauVal: 37.5, unit: '%' },
      { id: 'violet_equil', label: { zh: '生命/能量球轉換（均衡點效果）', en: 'Equilibrium Orb Conversion' }, normalVal: 20, tauVal: 30, unit: '%' },
      { id: 'violet_elec', label: { zh: '主要武器電擊傷加成', en: 'Primary Electricity Damage' }, normalVal: 30, tauVal: 45, unit: '%' },
    ],
  },
  {
    color: 'topaz',
    name: { zh: '黃玉 (Topaz)', en: 'Topaz' },
    dotClass: 'bg-orange-400',
    borderClass: 'border-orange-500/50 text-orange-700 dark:text-orange-300',
    bonuses: [
      { id: 'topaz_sec_cc', label: { zh: '火焰擊殺累加次要暴擊率（上限）', en: 'Secondary Crit on Heat Kill (Cap)' }, normalVal: 50, tauVal: 75, unit: '%' },
      { id: 'topaz_rad', label: { zh: '對輻射狀態敵人技能傷加成', en: 'Ability Dmg vs Radiation-affected' }, normalVal: 10, tauVal: 15, unit: '%' },
      { id: 'topaz_shield', label: { zh: '爆炸異常回復護盾', en: 'Regenerate Shields on Blast Status' }, normalVal: 5, tauVal: 7.5, unit: '' },
    ],
  },
  {
    color: 'emerald',
    name: { zh: '翡翠 (Emerald)', en: 'Emerald' },
    dotClass: 'bg-emerald-400',
    borderClass: 'border-emerald-500/50 text-emerald-700 dark:text-emerald-300',
    bonuses: [
      { id: 'em_corr', label: { zh: '腐蝕異常最大疊層上限', en: 'Max Stacks of Corrosive Status' }, normalVal: 2, tauVal: 3, unit: '' },
      { id: 'em_corr_dmg', label: { zh: '對腐蝕狀態敵人技能傷加成', en: 'Ability Dmg vs Corrosive-affected' }, normalVal: 10, tauVal: 15, unit: '%' },
      { id: 'em_tox', label: { zh: '毒素異常傷害提升', en: 'Toxin Status Damage' }, normalVal: 30, tauVal: 45, unit: '%' },
    ],
  },
]

export function getShardColorMeta(color: ArchonShardColor): ArchonShardColorMeta {
  return ARCHON_SHARD_CATALOG.find((c) => c.color === color) ?? ARCHON_SHARD_CATALOG[0]
}

export function resolveShardEffects(shards: (EquippedArchonShard | null)[]): {
  numericEffects: Record<string, number>
  utilityNotes: BilingualText[]
} {
  const numericEffects: Record<string, number> = {}
  const utilityTotals = new Map<string, { label: BilingualText; total: number; unit: '%' | '' }>()

  for (const shard of shards) {
    if (!shard) continue
    const colorMeta = getShardColorMeta(shard.color)
    const bonus = colorMeta.bonuses.find((b) => b.id === shard.bonusId)
    if (!bonus) continue
    const val = shard.tauforged ? bonus.tauVal : bonus.normalVal

    if (bonus.statKey) {
      const scaled = bonus.unit === '%' ? val / 100 : val
      numericEffects[bonus.statKey] = (numericEffects[bonus.statKey] ?? 0) + scaled
    } else {
      const prev = utilityTotals.get(bonus.id)
      utilityTotals.set(bonus.id, {
        label: bonus.label,
        total: (prev?.total ?? 0) + val,
        unit: bonus.unit,
      })
    }
  }

  const utilityNotes: BilingualText[] = Array.from(utilityTotals.values()).map((entry) => ({
    zh: `+${entry.total}${entry.unit} ${entry.label.zh}`,
    en: `+${entry.total}${entry.unit} ${entry.label.en}`,
  }))

  return { numericEffects, utilityNotes }
}
