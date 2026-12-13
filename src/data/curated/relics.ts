import type { RelicEraGuide } from '../../types/warframe'

export const RELIC_ERA_GUIDES: RelicEraGuide[] = [
  {
    era: 'Lith',
    name: { zh: '古紀遺物（Lith）', en: 'Lith Relics' },
    aliases: ['古紀', 'lith', 'hepit', 't1', '虛空捕捉'],
    bestSoloNode: {
      node: { zh: 'Hepit（虛空捕捉）', en: 'Hepit (Void Capture)' },
      planet: { zh: '虛空 Void', en: 'Void' },
      planetKey: 'Void',
      missionType: { zh: '單人極速捕捉（100% 古紀遺物）', en: 'Capture (100% Lith Drop)' },
      avgTime: { zh: '45 - 60 秒 / 場', en: '45 - 60 sec / run' },
      note: {
        zh: '全遊戲最快古紀農點！結算獎勵池 100% 為隨機古紀遺物（不含阿耶）。用 Volt / Titania / Wukong 跑圖一分鐘一顆。',
        en: 'Fastest guaranteed Lith Relic farm in Warframe! 100% Lith drop table on completion.',
      },
    },
    bestSquadNode: {
      node: { zh: 'Olympus（火星中斷）或 Hepit 單刷各自開', en: 'Olympus (Mars Disruption)' },
      planet: { zh: '火星 Mars', en: 'Mars' },
      planetKey: 'Mars',
      missionType: { zh: '中斷 Disruption（可鎖 B 輪防歪）', en: 'Disruption (Rotation B/C)' },
      avgTime: { zh: '約 2.5 分鐘 / 輪', en: '~2.5 min / round' },
      note: {
        zh: '若是想「鎖定最新出庫/未入庫古紀核桃」或單刷邊打邊聊天，選擇中斷模式；若追求極限顆數，Hepit 單刷更快！',
        en: 'Use Olympus if you want endless rounds without loading screens; otherwise Hepit solo speedruns are unbeatable.',
      },
    },
    voidTraceTip: {
      zh: '組隊開「光輝遺物（Radshare）」時，建議在招募頻道喊 `H [Lith X1] Radshare 2/4` 湊滿四人同開，稀有金檔機率由 10% 暴增至 34.4%！',
      en: 'Always run 4-player Radshares (`H [Lith X1] Radshare`) for Gold/Rare drops—jumps your odds from 10% to 34.4% per run.',
    },
  },
  {
    era: 'Meso',
    name: { zh: '前紀遺物（Meso）', en: 'Meso Relics' },
    aliases: ['前紀', 'meso', 'ukko', 'olympus', 'io', 't2'],
    bestSoloNode: {
      node: { zh: 'Ukko（虛空捕捉）', en: 'Ukko (Void Capture)' },
      planet: { zh: '虛空 Void', en: 'Void' },
      planetKey: 'Void',
      missionType: { zh: '捕捉（50% 前紀 / 50% 中紀）', en: 'Capture (50% Meso / 50% Neo)' },
      avgTime: { zh: '50 - 70 秒 / 場', en: '50 - 70 sec / run' },
      note: {
        zh: '1 分鐘內穩定雙收前紀與中紀遺物（另有約 6% 機率給阿耶 Aya），單刷效率無敵。',
        en: 'Sub-minute capture giving a 50/50 split of Meso & Neo Relics (plus ~6% Aya chance).',
      },
    },
    bestSquadNode: {
      node: { zh: 'Olympus（火星中斷 C 輪）或 Io（木星防禦 A 輪）', en: 'Olympus (Mars) / Io (Jupiter)' },
      planet: { zh: '火星 Mars / 木星 Jupiter', en: 'Mars / Jupiter' },
      planetKey: 'Mars',
      missionType: { zh: '中斷（純前紀） / 10 波防禦', en: 'Disruption (Pure Meso) / Defense' },
      avgTime: { zh: '2.5 分鐘 / 輪', en: '2.5 min / round' },
      note: {
        zh: '火星 Olympus 第 3 輪起全部守住 4 導管（C 輪）有 100% 前紀遺物！想順便刷奧席金屬與生物質則選木星 Io 10 波撤。',
        en: 'Olympus Rotation C drops Meso exclusively; Io (Waves 1-10) is great if you also need Oxium.',
      },
    },
    voidTraceTip: {
      zh: '缺虛空光體（Void Traces）時，直接裝備「資源數量加成卡」與召喚貓（Smeeta/Retriever）刷鋼韌抓捕或防禦裂縫，一場可多拿雙倍光體！',
      en: 'Resource Boosters double Void Traces earned when cracking relics!',
    },
  },
  {
    era: 'Neo',
    name: { zh: '中紀遺物（Neo）', en: 'Neo Relics' },
    aliases: ['中紀', 'neo', 'ukko', 'ur', '天王星中斷', 't3'],
    bestSoloNode: {
      node: { zh: 'Ukko（虛空捕捉）或 Ur（天王星中斷）', en: 'Ukko (Void) / Ur (Uranus Disruption)' },
      planet: { zh: '虛空 Void / 天王星 Uranus', en: 'Void / Uranus' },
      planetKey: 'Uranus',
      missionType: { zh: '捕捉（50% 中紀） / 中斷（純中紀）', en: 'Capture / Disruption' },
      avgTime: { zh: '60 秒 / 場（Ukko）', en: '60s (Ukko) or 2.5m/round (Ur)' },
      note: {
        zh: '只要純中紀遺物不歪前紀：推薦天王星中斷 Ur（第 1 輪守 4 根就進 B 輪開始純給中紀），同時順帶刷「高斯（Gauss）」組件與高機率阿耶！',
        en: 'Run Ur (Uranus) from Round 1+ for pure Neo Relics (plus Acceltra/Akarius/Aya) or Ukko for speed.',
      },
    },
    bestSquadNode: {
      node: { zh: 'Ur（天王星中斷組隊）', en: 'Ur (Uranus Disruption Squad)' },
      planet: { zh: '天王星 Uranus', en: 'Uranus' },
      planetKey: 'Uranus',
      missionType: { zh: '多人中斷（輪替表見下）', en: 'Squad Disruption' },
      avgTime: { zh: '2 分鐘 / 輪', en: '2 min / round' },
      note: {
        zh: '組隊分頭插鑰匙、1 名玩家負責帶 Magus Lockdown 控住並秒殺爆破使（Demolisher），一小時可輕鬆刷出 25+ 顆指定紀元遺物。',
        en: 'Split conduit keys and burst Demolishers with Magus Lockdown + Viral/Heat primaries.',
      },
    },
    conduitTable: [
      { round: { zh: '第 1-2 輪', en: 'Round 1-2' }, conduits: { zh: '守住 3-4 根導管', en: '3-4 Conduits' }, rotation: 'B / C (Pure Neo)' },
      { round: { zh: '第 3 輪起', en: 'Round 3+' }, conduits: { zh: '僅守住 2 根（或 3 根以上維持 B/C 皆中紀）', en: '2+ Conduits' }, rotation: 'B / C (Pure Neo + Aya)' },
    ],
    voidTraceTip: {
      zh: '若在開放「單人無遺物」刷光體（不帶核桃進場）也是允許的！但開荒期建議隨便帶一顆重複的銅檔古紀核桃進場，順便換 15-45 杜卡德金幣或隊友的白金部件！',
      en: 'Always equip any junk Lith/Meso relic when farming Void Traces in public Fissures—you get free Ducats or teammate rare drops!',
    },
  },
  {
    era: 'Axi',
    name: { zh: '後紀遺物（Axi）', en: 'Axi Relics' },
    aliases: ['後紀', 'axi', 'apollo', '月球中斷', 't4'],
    bestSoloNode: {
      node: { zh: 'Apollo（月球中斷）', en: 'Apollo (Lua Disruption)' },
      planet: { zh: '月球 Lua', en: 'Lua' },
      planetKey: 'Lua',
      missionType: { zh: '中斷（全遊戲最神後紀農點）', en: 'Disruption (Best Axi Node)' },
      avgTime: { zh: '2.5 - 3 分鐘 / 輪', en: '2.5 - 3 min / round' },
      note: {
        zh: '【必背秘訣】從第 4 輪（Round 4）起，為了只拿 100% 純後紀遺物而不掉出月球獎章（Lua Lens），請故意只守住 2 根導管（鎖定 B 輪）！',
        en: 'PRO TIP: On Round 4+, intentionally defend only 2 conduits (let 2 fail) to stay on Rotation B for 100% Axi Relics (avoids Lua Lens dilution)!',
      },
    },
    bestSquadNode: {
      node: { zh: 'Apollo（月球中斷 4 人速刷團）', en: 'Apollo (Lua Disruption Squad)' },
      planet: { zh: '月球 Lua', en: 'Lua' },
      planetKey: 'Lua',
      missionType: { zh: '四人分工中斷', en: '4-Player Split Disruption' },
      avgTime: { zh: '1.5 - 2 分鐘 / 輪', en: '1.5 - 2 min / round' },
      note: {
        zh: '第 1 輪：守 4 根（B輪）；第 2 輪：守 4 根（B輪）；第 3 輪：守 3 根以上（B輪）；第 4 輪起：只守 2 根（鎖死 B 輪每 2 分鐘一顆後紀）！',
        en: 'R1: 4 conduits, R2: 4 conduits, R3: 3 conduits, R4+: 2 conduits = non-stop Rotation B Axi Relics!',
      },
    },
    conduitTable: [
      { round: { zh: '第 1 輪 (R1)', en: 'Round 1' }, conduits: { zh: '守住 4 根導管', en: '4 Conduits' }, rotation: 'B (Pure Axi)' },
      { round: { zh: '第 2 輪 (R2)', en: 'Round 2' }, conduits: { zh: '守住 4 根導管', en: '4 Conduits' }, rotation: 'B (Pure Axi)' },
      { round: { zh: '第 3 輪 (R3)', en: 'Round 3' }, conduits: { zh: '守住 2-3 根導管', en: '2-3 Conduits' }, rotation: 'B (Pure Axi)' },
      { round: { zh: '第 4 輪起 (R4+)', en: 'Round 4+' }, conduits: { zh: '只守 2 根（放爆 2 根）', en: 'ONLY 2 Conduits' }, rotation: 'B (100% Axi, No Lens)' },
    ],
    voidTraceTip: {
      zh: '後紀遺物常包含最值錢的戰甲金檔部件！開組光輝團時注意看隊友左上角是否都已裝備「光輝（Radiant）」標記再倒數開打。',
      en: 'Always verify all 4 squadmates equipped the Radiant [Axi] relic in the top-left HUD before starting the countdown!',
    },
  },
  {
    era: 'Aya',
    name: { zh: '阿耶（Aya / 兌換 Prime 重生遺物）', en: 'Aya (Prime Resurgence)' },
    aliases: ['aya', '阿耶', 'prime重生', '瓦奇婭', 'varzia', '聖裝重生'],
    bestSoloNode: {
      node: { zh: 'Hepit / Ukko（虛空捕捉）', en: 'Hepit / Ukko (Void Capture)' },
      planet: { zh: '虛空 Void', en: 'Void' },
      planetKey: 'Void',
      missionType: { zh: '極速捕捉（約 6-8% 機率，但極快）', en: 'Fast Capture (~6-8% chance per 50s)' },
      avgTime: { zh: '50 秒 / 場', en: '50 sec / run' },
      note: {
        zh: '單人想無壓力邊刷核桃邊抽阿耶首選 Ukko；若想專刷最高時薪阿耶，請看右側開放世界 T5 賞金。',
        en: 'Great passive Aya while farming Meso/Neo relics solo; for max Aya/hour, run Open World Tier 5 Bounties.',
      },
    },
    bestSquadNode: {
      node: { zh: '火衛二魔胎之境 T5 賞金 / 地球希圖斯 T5 賞金', en: 'Deimos Cambion Drift T5 / Cetus T5 Bounty' },
      planet: { zh: '火衛二 Deimos / 地球 Earth', en: 'Deimos / Earth' },
      planetKey: 'Deimos',
      missionType: { zh: '開放世界最高階 5 階段賞金', en: 'Tier 5 Open World Bounty' },
      avgTime: { zh: '8 - 10 分鐘 / 輪（平均 2-3 顆阿耶）', en: '8 - 10 min / run (avg 2-3 Aya)' },
      note: {
        zh: '每完成一個賞金階段都有約 25-50% 機率直接掉落 1 顆阿耶！推薦組隊配 Volt / Mesa / Nova 加速清理火衛二或金星 T5 賞金。',
        en: 'Each bounty stage rolls ~25-50% Aya! Speedrun Deimos Brute Force or Fortuna T5 with Volt/Mesa/Nova.',
      },
    },
    voidTraceTip: {
      zh: '拿到阿耶後前往軌道飛行器商店「Prime 重生（Varzia）」直接 1:1 兌換當期絕版出庫 Prime 遺物，是免費取得絕版 Prime 裝備的唯一管道！',
      en: 'Spend Aya at Varzia (Market -> Prime Resurgence) 1:1 for vaulted Prime Relics!',
    },
  },
]
