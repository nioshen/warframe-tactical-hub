import { BOSS_GUIDES } from '../data/curated/bosses'
import { ELEMENT_COMBOS, FACTION_WEAKNESSES } from '../data/curated/elements'
import { PRESET_BUILDS } from '../data/curated/presetBuilds'
import { RELIC_ERA_GUIDES } from '../data/curated/relics'
import { RESOURCE_GUIDES } from '../data/curated/resources'
import type {
  CatalogWarframe,
  CatalogWeapon,
  MainTab,
  GuidesSubTab,
  BuildsSubMode,
  ToolsSubTab,
} from '../types/warframe'

export type SearchResultKind = 'resource' | 'boss' | 'relic' | 'preset' | 'element' | 'weekly' | 'warframe' | 'weapon'

export interface SearchResult {
  id: string
  kind: SearchResultKind
  titleZh: string
  titleEn: string
  subtitleZh: string
  subtitleEn: string
  tab: MainTab
  guidesSubTab?: GuidesSubTab
  buildsMode?: BuildsSubMode
  toolsSubTab?: ToolsSubTab
  targetId: string
  score: number
}

function normalize(text: string): string {
  return text.trim().toLowerCase()
}

function scoreMatch(queryTokens: string[], fields: (string | undefined)[]): number {
  const joined = normalize(fields.filter(Boolean).join(' | '))
  if (!joined) return 0

  const fullQuery = queryTokens.join(' ')
  if (joined === fullQuery) return 100

  let total = 0
  for (const token of queryTokens) {
    if (!joined.includes(token)) return 0
    if (fields[0] && normalize(fields[0]).startsWith(token)) total += 35
    else if (fields[1] && normalize(fields[1]).startsWith(token)) total += 35
    else total += 20
  }
  return total
}

export function searchHub(
  rawQuery: string,
  catalogExtras?: { warframes?: CatalogWarframe[]; weapons?: CatalogWeapon[] },
  limit = 24
): SearchResult[] {
  const q = normalize(rawQuery)
  if (!q) return []
  const tokens = q.split(/\s+/).filter(Boolean)
  if (tokens.length === 0) return []

  const results: SearchResult[] = []

  for (const res of RESOURCE_GUIDES) {
    const score = scoreMatch(tokens, [
      res.name.zh,
      res.name.en,
      ...res.aliases,
      res.starterMethod.planet.zh,
      res.starterMethod.planet.en,
      res.endgameMethod.node.en,
    ])
    if (score > 0) {
      results.push({
        id: `res:${res.id}`,
        kind: 'resource',
        titleZh: res.name.zh,
        titleEn: res.name.en,
        subtitleZh: `資源農點 · ${res.endgameMethod.planet.zh}`,
        subtitleEn: `Resource · ${res.endgameMethod.planet.en}`,
        tab: 'guides',
        guidesSubTab: 'resources',
        targetId: res.id,
        score: score + 10,
      })
    }
  }

  for (const boss of BOSS_GUIDES) {
    const score = scoreMatch(tokens, [
      boss.name.zh,
      boss.name.en,
      ...boss.aliases,
      boss.location.zh,
      boss.location.en,
      ...boss.weaknesses,
    ])
    if (score > 0) {
      results.push({
        id: `boss:${boss.id}`,
        kind: 'boss',
        titleZh: boss.name.zh,
        titleEn: boss.name.en,
        subtitleZh: `Boss 攻略 · 弱 ${boss.weaknesses.join('/')}`,
        subtitleEn: `Boss Guide · Weak: ${boss.weaknesses.join('/')}`,
        tab: 'guides',
        guidesSubTab: 'bosses',
        targetId: boss.id,
        score: score + 10,
      })
    }
  }

  for (const relic of RELIC_ERA_GUIDES) {
    const score = scoreMatch(tokens, [
      relic.name.zh,
      relic.name.en,
      relic.era,
      ...relic.aliases,
      relic.bestSoloNode.node.zh,
      relic.bestSoloNode.node.en,
      relic.bestSquadNode.node.zh,
    ])
    if (score > 0) {
      results.push({
        id: `relic:${relic.era}`,
        kind: 'relic',
        titleZh: relic.name.zh,
        titleEn: relic.name.en,
        subtitleZh: `遺物農點 · ${relic.bestSoloNode.node.zh}`,
        subtitleEn: `Relic Farm · ${relic.bestSoloNode.node.en}`,
        tab: 'guides',
        guidesSubTab: 'relics',
        targetId: relic.era,
        score: score + 8,
      })
    }
  }

  for (const preset of PRESET_BUILDS) {
    const score = scoreMatch(tokens, [
      preset.name.zh,
      preset.name.en,
      preset.itemId,
      ...preset.aliases,
    ])
    if (score > 0) {
      results.push({
        id: `preset:${preset.id}`,
        kind: 'preset',
        titleZh: preset.name.zh,
        titleEn: preset.name.en,
        subtitleZh: `精選配卡 · ${preset.roleTags[0]?.zh ?? ''}`,
        subtitleEn: `Curated Build · ${preset.roleTags[0]?.en ?? ''}`,
        tab: 'builds',
        buildsMode: 'curated',
        targetId: preset.id,
        score: score + 12,
      })
    }
  }

  for (const el of ELEMENT_COMBOS) {
    const score = scoreMatch(tokens, [el.name.zh, el.name.en, ...el.inputs, el.bestAgainst.zh])
    if (score > 0) {
      results.push({
        id: `el:${el.id}`,
        kind: 'element',
        titleZh: el.name.zh,
        titleEn: el.name.en,
        subtitleZh: `元素合成 · ${el.inputs.join(' + ')}`,
        subtitleEn: `Element · ${el.inputs.join(' + ')}`,
        tab: 'tools',
        toolsSubTab: 'elements',
        targetId: el.id,
        score: score + 4,
      })
    }
  }

  for (const fac of FACTION_WEAKNESSES) {
    const score = scoreMatch(tokens, [fac.faction.zh, fac.faction.en, ...fac.weaknesses])
    if (score > 0) {
      results.push({
        id: `fac:${fac.id}`,
        kind: 'element',
        titleZh: fac.faction.zh,
        titleEn: fac.faction.en,
        subtitleZh: `派系弱點 · ${fac.recommendedCombo.zh}`,
        subtitleEn: `Faction Weakness · ${fac.recommendedCombo.en}`,
        tab: 'tools',
        toolsSubTab: 'elements',
        targetId: fac.id,
        score: score + 4,
      })
    }
  }

  const valenceScore = scoreMatch(tokens, [
    '赤毒 / 信條 / Coda 60% 效價融合計算機',
    'Valence Fusion 60% Calculator',
    '融合',
    '屬性融合',
    'Coda 融合',
    '赤毒融合',
    '信條融合',
    '60%',
  ])
  if (valenceScore > 0) {
    results.push({
      id: 'tool:valence-fusion',
      kind: 'element',
      titleZh: '赤毒 / 信條 / Coda 60% 效價融合計算機',
      titleEn: 'Kuva / Tenet / Coda 60% Valence Fusion Calculator',
      subtitleZh: '工具 · 試算最佳融合順序與還需幾把滿 60%（52.8% 一發滿）',
      subtitleEn: 'Tools · Optimal fusion order & fodder count to 60%',
      tab: 'tools',
      toolsSubTab: 'elements',
      targetId: 'valence-fusion',
      score: valenceScore + 8,
    })
  }

  const weeklyEntries = [
    {
      id: 'weekly-1999-hex',
      titleZh: '《1999》霍瓦尼亞 ＆ 六人組集團速查',
      titleEn: 'Warframe: 1999 Höllvania & The Hex Guide',
      subtitleZh: '工具 · 1999 賦能、Cyte-09、Coda 武器、Scaldra/Techrot 弱點',
      subtitleEn: 'Tools · Hex Syndicate, Coda weapons, Scaldra/Techrot weaknesses',
      fields: [
        '1999',
        '六人組',
        '霍瓦尼亞',
        'The Hex',
        'Höllvania',
        'Hollvania',
        'Cyte-09',
        'Coda',
        'Scaldra',
        'Techrot',
        '熾蛇軍',
        '科腐',
        'POM-2',
      ],
    },
    {
      id: 'weekly-reset-omnia',
      titleZh: '每週重置清單 ＆ 萬能虛空裂縫 (Omnia)',
      titleEn: 'Weekly Reset Checklist & Omnia Fissures',
      subtitleZh: '工具 · 執政官/無盡迴廊/衰退室打勾清單 ＋ 虛空連湧萬能裂縫',
      subtitleEn: 'Tools · Weekly checklist (UTC Mon reset) & Omnia multi-farm nodes',
      fields: [
        '週常',
        '每週重置',
        'Weekly Reset',
        '萬能裂縫',
        'Omnia Fissure',
        'Omnia',
        '虛空連湧',
        'Void Cascade',
        'Iron Wake',
        'Bird 3',
        'Teshin',
        'EDA',
      ],
    },
  ]

  for (const w of weeklyEntries) {
    const score = scoreMatch(tokens, [w.titleZh, w.titleEn, ...w.fields])
    if (score > 0) {
      results.push({
        id: `weekly:${w.id}`,
        kind: 'weekly',
        titleZh: w.titleZh,
        titleEn: w.titleEn,
        subtitleZh: w.subtitleZh,
        subtitleEn: w.subtitleEn,
        tab: 'tools',
        toolsSubTab: 'weekly',
        targetId: w.id,
        score: score + 9,
      })
    }
  }

  if (catalogExtras?.warframes) {
    for (const wf of catalogExtras.warframes) {
      const score = scoreMatch(tokens, [wf.nameZh, wf.nameEn, ...wf.aliases])
      if (score > 0) {
        results.push({
          id: `wf:${wf.id}`,
          kind: 'warframe',
          titleZh: wf.nameZh,
          titleEn: wf.nameEn,
          subtitleZh: `戰甲模擬器 · HP ${wf.health} / 護甲 ${wf.armor}`,
          subtitleEn: `Simulator · HP ${wf.health} / Armor ${wf.armor}`,
          tab: 'builds',
          buildsMode: 'simulator',
          targetId: `warframe:${wf.id}`,
          score,
        })
      }
    }
  }

  if (catalogExtras?.weapons) {
    for (const wp of catalogExtras.weapons) {
      const score = scoreMatch(tokens, [wp.nameZh, wp.nameEn, ...wp.aliases, wp.category])
      if (score > 0) {
        results.push({
          id: `wp:${wp.id}`,
          kind: 'weapon',
          titleZh: wp.nameZh,
          titleEn: wp.nameEn,
          subtitleZh: `武器模擬器 (${wp.category}) · 傷 ${wp.baseDamage}`,
          subtitleEn: `Simulator (${wp.category}) · DMG ${wp.baseDamage}`,
          tab: 'builds',
          buildsMode: 'simulator',
          targetId: `weapon:${wp.id}`,
          score,
        })
      }
    }
  }

  return results
    .sort((a, b) => b.score - a.score || a.titleEn.localeCompare(b.titleEn))
    .slice(0, limit)
}
