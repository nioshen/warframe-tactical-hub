import type { PresetBuild } from '../../types/warframe'

export const PRESET_BUILDS: PresetBuild[] = [
  {
    id: 'build-revenant-prime',
    itemId: 'revenant-prime',
    itemKind: 'warframe',
    name: { zh: 'Revenant Prime · 全能不死之王', en: 'Revenant Prime · Immortal Mesmer' },
    aliases: ['夜靈甲', '不死甲', 'revenant', '催眠護盾', '執政官'],
    roleTags: [
      { zh: '全遊戲最穩生存', en: 'Immortal Tank' },
      { zh: '執政官/鋼韌單刷', en: 'Archon / SP Solo' },
    ],
    variants: [
      {
        tier: 'starter',
        label: { zh: '開荒平民無極化版', en: 'Starter Budget (0-Forma)' },
        auraOrStanceId: 'dreamer-s-bond',
        exilusId: null,
        modIds: [
          'augur-secrets',
          'transient-fortitude',
          'intensify',
          'continuity',
          'streamline',
          'flow',
          'stretch',
          'mesmer-shield',
        ],
        arcanes: [
          { zh: '充沛（低階即可） / 任意實用賦能', en: 'Arcane Energize (or any utility)' },
        ],
        synergySummary: {
          zh: '核心只有一句話：「堆高技能強度撐高 2 技《催眠皮膚》層數」！開局按 2 技直接獲得 15+ 層絕對無敵與免控場，裝上集團卡「催眠護盾」還能分享給隊友 5 層，完全不需要撐血量或護甲！',
          en: 'Stack Ability Strength to maximize Mesmer Skin charges! Mesmer Shield also shares 5 invulnerability charges with squadmates—no Health or Armor mods needed.',
        },
        substitutes: [
          {
            originalModId: 'transient-fortitude',
            substituteModId: 'augur-message',
            reason: { zh: '尚未刷出龍門腐敗卡時，先以基礎強度與持久撐住 2 技續航', en: 'Replace with Duration/Augur mods until you farm Deimos Vaults' },
          },
          {
            originalModId: 'mesmer-shield',
            substituteModId: 'equilibrium',
            reason: { zh: '若單人刷圖還沒買集團卡，可用均衡點維持能量不斷檔', en: 'Use Equilibrium for energy sustain in solo play if lacking Augment' },
          },
        ],
      },
      {
        tier: 'endgame',
        label: { zh: '鋼韌畢業・全隊無敵吼叫流', en: 'Steel Path Endgame · Roar Mesmer' },
        auraOrStanceId: 'growing-power',
        exilusId: 'power-drift',
        modIds: [
          'blind-rage',
          'transient-fortitude',
          'umbral-intensify',
          'precision-intensify',
          'primed-continuity',
          'primed-flow',
          'rolling-guard',
          'mesmer-shield',
        ],
        arcanes: [
          { zh: '蛻變・增強 (Molt Augmented)', en: 'Molt Augmented' },
          { zh: '充沛 (Arcane Energize)', en: 'Arcane Energize' },
        ],
        archonShards: [
          { zh: '3 顆 Tau 紅石（技能強度）＋ 2 顆 Tau 黃石（施法速度）', en: '3x Tau Crimson (Strength) + 2x Tau Amber (Casting Speed)' },
        ],
        helminth: { zh: '4 技替換為「戰吼 Roar」（或 1 技奴僕視習慣替換）', en: 'Subsume Roar over 4th (Danse Macabre)' },
        synergySummary: {
          zh: '極限強度配置（配紅石與蛻變增強可突破 350%+ 強度），一次 2 技超過 22 層催眠護盾＋超過 +100% 全武器雙重加成 Roar，同時配備翻滾防護應對層數耗盡重開的安全空窗。',
          en: 'Pushes 350%+ Strength for 22+ Mesmer charges and massive Roar weapon buff; Rolling Guard covers the brief recast window.',
        },
        substitutes: [
          {
            originalModId: 'precision-intensify',
            substituteModId: 'augur-secrets',
            reason: { zh: '若將 Roar 移植到 4 技則必裝精準聚精會神（+90% 4技強度）；若未移植則改回預言秘密', en: 'Swap to Augur Secrets if not running Roar on the 4th slot' },
          },
          {
            originalModId: 'rolling-guard',
            substituteModId: 'stretch',
            reason: { zh: '尚未有仲裁翻滾防護時可用延伸或流線補位', en: 'Use Stretch or Streamline before unlocking Arbitrations' },
          },
        ],
      },
    ],
  },
  {
    id: 'build-wisp-prime',
    itemId: 'wisp-prime',
    itemKind: 'warframe',
    name: { zh: 'Wisp Prime · 花壇全方位輔助', en: 'Wisp Prime · High-Strength Reservoir' },
    aliases: ['花甲', '鬼甲', 'wisp', '加速花', '補血花'],
    roleTags: [
      { zh: '攻速/射速/補血/控場', en: 'Speed + Healing + Shock CC' },
      { zh: '全模式萬用輔助', en: 'Universal Squad Buffer' },
    ],
    variants: [
      {
        tier: 'starter',
        label: { zh: '開荒平民三合一花壇流', en: 'Starter Budget Reservoir' },
        auraOrStanceId: 'corrosive-projection',
        exilusId: 'power-drift',
        modIds: [
          'intensify',
          'transient-fortitude',
          'augur-secrets',
          'continuity',
          'flow',
          'streamline',
          'stretch',
          'fused-reservoir',
        ],
        arcanes: [{ zh: '蛻變・增強（可在扎日曼直接刷/買）', en: 'Molt Augmented' }],
        synergySummary: {
          zh: '核心圍繞 1 技三色花壇（紅加血上限回血、綠加移動與攻速射速、藍電弧自動控場），帶上「融合儲藏庫」只需按一次就全放！跳躍空中被動隱身讓開荒間諜／救人極為安全。',
          en: 'Fused Reservoir drops all 3 motes in one cast, boosting squad HP, Fire Rate/Attack Speed, and Shock CC.',
        },
        substitutes: [
          {
            originalModId: 'fused-reservoir',
            substituteModId: 'augur-message',
            reason: { zh: '還沒換集團卡也能玩，只是開局需要依序切 1 技放三次花', en: 'Still works fine without the Augment—just cycle and place the 3 motes manually' },
          },
        ],
      },
      {
        tier: 'endgame',
        label: { zh: '鋼韌極限強度・戰吼增幅流', en: 'Steel Path Endgame · High-Str Roar' },
        auraOrStanceId: 'growing-power',
        exilusId: 'fused-reservoir',
        modIds: [
          'blind-rage',
          'umbral-intensify',
          'transient-fortitude',
          'augur-secrets',
          'primed-continuity',
          'primed-flow',
          'equilibrium',
          'adaptation',
        ],
        arcanes: [
          { zh: '蛻變・增強 (Molt Augmented)', en: 'Molt Augmented' },
          { zh: '充沛 (Arcane Energize) / 復仇 (Avenger)', en: 'Arcane Energize / Avenger' },
        ],
        archonShards: [
          { zh: '3 顆 Tau 紅石（強度）＋ 2 顆黃石（施法速度）', en: '3x Crimson (Strength) + 2x Amber (Cast Speed)' },
        ],
        helminth: { zh: '4 技替換為「戰吼 Roar」或「滋養 Nourish」', en: 'Subsume Roar or Nourish over 4th (Sol Gate)' },
        synergySummary: {
          zh: '高強度不僅讓生命花補血與射速 Buff 翻倍，更能大幅放大 3 技「裂口湧流（Breach Surge）」的追蹤傷害倍率，兼顧輔助與秒殺群怪能力。',
          en: 'High Strength scales Haste/Vitality motes, Breach Surge damage multiplier, and Roar/Nourish team buffs.',
        },
        substitutes: [
          {
            originalModId: 'umbral-intensify',
            substituteModId: 'intensify',
            reason: { zh: '未投入暗影極化時使用一般聚精會神（或執政官聚精會神完美觸發！生命花回血可觸發執政官強度加成！）', en: 'Archon Intensify triggers consistently from Vitality Mote healing!' },
          },
        ],
      },
    ],
  },
  {
    id: 'build-khora-prime',
    itemId: 'khora-prime',
    itemKind: 'warframe',
    name: { zh: 'Khora Prime · 貪奪穹頂打寶暨百萬長鞭', en: 'Khora Prime · Loot Dome & Whipclaw' },
    aliases: ['貓甲', 'khora', '打寶', '貪奪', '電池', '長鞭'],
    roleTags: [
      { zh: '資源掉落核心打寶甲', en: 'Top Resource Farmer' },
      { zh: '鋼韌千萬爆擊長鞭', en: 'Steel Path Whipclaw DPS' },
    ],
    variants: [
      {
        tier: 'starter',
        label: { zh: '開荒打寶控場網流', en: 'Starter Pilfering Loot Farm' },
        auraOrStanceId: 'corrosive-projection',
        exilusId: 'cunning-drift',
        modIds: [
          'pilfering-strangledome',
          'stretch',
          'overextended',
          'streamline',
          'fleeting-expertise',
          'continuity',
          'flow',
          'vitality',
        ],
        arcanes: [{ zh: '任意回藍／防禦賦能', en: 'Any Energy / Defense Arcane' }],
        synergySummary: {
          zh: '組隊刷電池、碲、生物質必備！「貪奪穹頂」讓被 4 技網住殺死的敵人額外擁有 +65% 戰利品掉落檢定。注意別堆太大過 200% 範圍以免敵人卡在牆外不進門。',
          en: 'Pilfering Strangledome grants +65% extra loot drops on netted enemies. Keep Range ~175-200% so mobs do not snag behind walls.',
        },
        substitutes: [
          {
            originalModId: 'fleeting-expertise',
            substituteModId: 'augur-reach',
            reason: { zh: '若沒有彈指瞬技，先以簡化＋川流＋Z專維持 4 技消耗', en: 'Use Streamline + Zenurik if Fleeting Expertise is missing' },
          },
        ],
      },
      {
        tier: 'endgame',
        label: { zh: '鋼韌打寶＋雙集團卡長鞭清圖流', en: 'Steel Path Loot + Accumulating Whipclaw' },
        auraOrStanceId: 'brief-respite',
        exilusId: 'cunning-drift',
        modIds: [
          'pilfering-strangledome',
          'accumulating-whipclaw',
          'overextended',
          'stretch',
          'primed-continuity',
          'equilibrium',
          'primed-flow',
          'rolling-guard',
        ],
        arcanes: [
          { zh: '充沛 (Arcane Energize)', en: 'Arcane Energize' },
          { zh: '狂怒 (Arcane Fury) / 復仇 (Avenger)', en: 'Arcane Fury / Avenger' },
        ],
        archonShards: [
          { zh: '4-5 顆紫晶源力石（近戰爆擊傷害）或 紅石（近戰爆傷）', en: 'Violet Archon Shards (Melee Crit Damage)' },
        ],
        helminth: { zh: '3 技替換為「滋養 Nourish」或「棄置/暗影拉怪 Ensnare」', en: 'Subsume Nourish over 3rd (Venari keeps reviving via passive!)' },
        synergySummary: {
          zh: '雙集團卡全都要！「累積長鞭」最高直接提供 +350% 獨立技能傷害，搭配 1 技打中穹頂會同時傳導傷害給網內所有敵人，瞬間清場並觸發雙倍掉寶。',
          en: 'Whipclaw hits one netted enemy to spread damage to every enemy in the dome while Accumulating Whipclaw stacks +350% dmg.',
        },
        substitutes: [
          {
            originalModId: 'brief-respite',
            substituteModId: 'steel-charge',
            reason: { zh: '不需要極限盾門保命時，鋼鐵充能加更多近戰傷害與容量', en: 'Steel Charge adds Melee damage and extra mod capacity' },
          },
        ],
      },
    ],
  },
  {
    id: 'build-nekros-prime',
    itemId: 'nekros-prime',
    itemKind: 'warframe',
    name: { zh: 'Nekros Prime · 褻瀆摸屍打寶首選', en: 'Nekros Prime · Despoil Loot Farmer' },
    aliases: ['摸屍', '死靈', 'nekros', '褻瀆', '打寶'],
    roleTags: [
      { zh: '單刷/組隊第一打寶甲', en: '#1 Solo & Squad Loot Frame' },
      { zh: '54% 機率摸取屍體', en: '+54% Extra Corpse Loot' },
    ],
    variants: [
      {
        tier: 'starter',
        label: { zh: '開荒平民生命摸屍流（免能量）', en: 'Starter Despoil Health Tank' },
        auraOrStanceId: 'corrosive-projection',
        exilusId: 'cunning-drift',
        modIds: [
          'despoil',
          'equilibrium',
          'vitality',
          'stretch',
          'overextended',
          'steel-fiber',
          'streamline',
          'continuity',
        ],
        arcanes: [{ zh: '無需求（靠均衡點撿血球無限回血回藍）', en: 'None required (Equilibrium sustains HP & Energy)' }],
        synergySummary: {
          zh: '核心組合「掠奪（Despoil）＋ 均衡點（Equilibrium）」！3 技褻瀆改成扣微量生命而非耗藍，摸出的大量血球再由均衡點轉成海量能量與補血，開荒刷材料極度省心。',
          en: 'Despoil converts Desecrate cost to negligible Health, while Equilibrium turns the spawned Health Orbs into endless Energy.',
        },
        substitutes: [
          {
            originalModId: 'overextended',
            substituteModId: 'augur-reach',
            reason: { zh: '還沒打到過度延展前先用預言通靈撐 3 技範圍', en: 'Use Augur Reach until Overextended drops from Vaults' },
          },
        ],
      },
      {
        tier: 'endgame',
        label: { zh: '鋼韌減傷 90% 幽影摸屍（配剝甲幽暗）', en: 'Steel Path Shield of Shadows + Gloom/Pillage' },
        auraOrStanceId: 'corrosive-projection',
        exilusId: 'primed-sure-footed',
        modIds: [
          'despoil',
          'shield-of-shadows',
          'equilibrium',
          'adaptation',
          'overextended',
          'stretch',
          'umbral-intensify',
          'blind-rage',
        ],
        arcanes: [
          { zh: '祝福 (Arcane Blessing)', en: 'Arcane Blessing' },
          { zh: '生機 / 充沛 (Energize / Grace)', en: 'Arcane Energize / Guardian' },
        ],
        helminth: { zh: '1 技替換為「Gloom 幽暗」（減速吸血）或「Terrify 原生全剝甲」', en: 'Subsume Gloom or Nourish over 1st (keep 2nd Terrify for Armor Strip)' },
        synergySummary: {
          zh: '「幽影之護」配 214% 以上強度即可達 90% 減傷上限，搭配「適應」與 2 技恐嚇 100% 剝甲（僅需 167% 強度）可在鋼韌生存單刷摸屍數小時不倒！記得攜帶高切割武器將敵人切塊以摸取兩次！',
          en: '214%+ Strength caps Shield of Shadows at 90% DR, while Terrify strips 100% armor at 167% Str. Bring Slash weapons to bisect corpses for double Desecrate rolls!',
        },
        substitutes: [
          {
            originalModId: 'primed-sure-footed',
            substituteModId: 'cunning-drift',
            reason: { zh: '未滿 400 天登入拿到頂天立地 Prime 前可用 4 技召喚期間的防擊倒或靈巧竄升替代', en: 'Shield of Shadows itself grants knockdown immunity while shadows are tethered!' },
          },
        ],
      },
    ],
  },
  {
    id: 'build-saryn-prime',
    itemId: 'saryn-prime',
    itemKind: 'warframe',
    name: { zh: 'Saryn Prime · 雙屬性武器增傷暨全圖毒瘟', en: 'Saryn Prime · Weapons Platform & Spores' },
    aliases: ['毒媽', 'saryn', '腐蝕毒', '聖殿刷經驗', '增傷'],
    roleTags: [
      { zh: '全遊戲頂尖武器增傷', en: 'Top Weapon Buffer' },
      { zh: '聖殿突襲/清圖王者', en: 'ESO & Map Nuke' },
    ],
    variants: [
      {
        tier: 'starter',
        label: { zh: '聖殿突襲範圍傳毒流', en: 'Starter ESO Spore Nuke' },
        auraOrStanceId: 'corrosive-projection',
        exilusId: 'cunning-drift',
        modIds: [
          'overextended',
          'stretch',
          'augur-reach',
          'intensify',
          'continuity',
          'streamline',
          'flow',
          'vitality',
        ],
        arcanes: [{ zh: '任意防護賦能', en: 'Any defensive Arcane' }],
        synergySummary: {
          zh: '範圍最大化（265%+）讓 1 技孢子感染半個地圖，開 3 技猛毒附魔射擊帶孢子敵人即可自動擴散並剝甲，刷專精與洗武器經驗極快。',
          en: 'Max Range spreads Spores across rooms; Toxic Lash pops spores reliably on any shot.',
        },
        substitutes: [
          {
            originalModId: 'overextended',
            substituteModId: 'augur-secrets',
            reason: { zh: '前期缺少過度延展時用延伸＋預言通靈先撐 175% 範圍即可', en: 'Stretch + Augur Reach handles normal Star Chart easily' },
          },
        ],
      },
      {
        tier: 'endgame',
        label: { zh: '鋼韌頂級雙附魔「猛毒劑量 + Roar」武器平台', en: 'Steel Path Venom Dose + Roar Platform' },
        auraOrStanceId: 'brief-respite',
        exilusId: 'primed-sure-footed',
        modIds: [
          'venom-dose',
          'blind-rage',
          'umbral-intensify',
          'transient-fortitude',
          'primed-continuity',
          'stretch',
          'primed-flow',
          'rolling-guard',
        ],
        arcanes: [
          { zh: '蛻變・增強 (Molt Augmented)', en: 'Molt Augmented' },
          { zh: '充沛 (Arcane Energize)', en: 'Arcane Energize' },
        ],
        archonShards: [
          { zh: '2 顆綠石（腐蝕疊層 +4 → 14 層 100% 全剝甲）＋ 2 紅強度', en: '2x Emerald Shards (Full Corrosive Strip) + 2x Crimson (Strength)' },
        ],
        helminth: { zh: '4 技替換為「戰吼 Roar」或「陰暗 Gloom」', en: 'Subsume Roar over 4th (Miasma)' },
        synergySummary: {
          zh: '同時開啟「1 技長按（猛毒劑量＋200%+ 腐蝕傷）＋ 3 技（額外毒素實傷且必觸毒異常）＋ 4 技 Roar」，三種獨立增傷互相乘算，搭配兩顆綠石達成全場腐蝕滿層 100% 剝甲！',
          en: 'Stacks Venom Dose (Corrosive) + Toxic Lash (Toxin) + Roar (Faction) simultaneously, melting Steel Path enemies and Bosses.',
        },
        substitutes: [
          {
            originalModId: 'rolling-guard',
            substituteModId: 'adaptation',
            reason: { zh: '喜歡輕鬆站擼可用適應配 2 技蛻皮回血集團卡', en: 'Use Adaptation + Regenerative Molt for comfy tanking' },
          },
        ],
      },
    ],
  },
  {
    id: 'build-volt-prime',
    itemId: 'volt-prime',
    itemKind: 'warframe',
    name: { zh: 'Volt Prime · 跑圖/三傻/大蜘蛛/電盾全能王', en: 'Volt Prime · Speedrun & Eidolon DPS' },
    aliases: ['電男', 'volt', '跑圖', '三傻', '核桃速刷'],
    roleTags: [
      { zh: '遺物捕捉極速跑圖', en: 'Fastest Relic Runner' },
      { zh: '三傻破盾主力', en: 'Eidolon Meta DPS' },
    ],
    variants: [
      {
        tier: 'starter',
        label: { zh: '極速跑圖開核桃 ＋ 4 技電容穩盾流', en: 'Starter Speed & Capacitance' },
        auraOrStanceId: 'sprint-boost',
        exilusId: 'power-drift',
        modIds: [
          'intensify',
          'transient-fortitude',
          'continuity',
          'streamline',
          'stretch',
          'flow',
          'capacitance',
          'redirection',
        ],
        arcanes: [{ zh: '任意實用賦能', en: 'Any Arcane' }],
        synergySummary: {
          zh: '2 技極速跑圖刷捕捉遺物一分鐘一場；打防禦／殲滅時放 4 技配集團卡「電容（Capacitance）」可持續為全隊補充超大額過載護盾！',
          en: 'High Speed for 50s Hepit/Ukko runs, while Capacitance keeps squad Overshields capped in combat.',
        },
        substitutes: [
          {
            originalModId: 'capacitance',
            substituteModId: 'equilibrium',
            reason: { zh: '尚未加入集團前先帶均衡點或護盾回復維持生存', en: 'Use Equilibrium or Fast Deflection before getting Capacitance' },
          },
        ],
      },
      {
        tier: 'boss',
        label: { zh: '夜靈三傻／鋼韌「電擊奇兵＋電盾」爆傷流', en: 'Eidolon & Steel Path Shock Trooper' },
        auraOrStanceId: 'corrosive-projection',
        exilusId: 'primed-sure-footed',
        modIds: [
          'shock-trooper',
          'primed-continuity',
          'narrow-minded',
          'umbral-intensify',
          'blind-rage',
          'primed-flow',
          'rolling-guard',
          'adaptation',
        ],
        arcanes: [
          { zh: '速攻 / 充沛 / 虛空歸零（防磁力波）', en: 'Arcane Nullifier (Eidolon) / Energize' },
        ],
        helminth: { zh: '4 技替換為「日月蝕 Eclipse」（三傻單刷）或「Roar」', en: 'Subsume Eclipse or Roar over 4th for Bosses' },
        synergySummary: {
          zh: '穿過 3 技「電盾」射擊自帶 +50% 電傷與 **+100% 最終暴擊傷害（對指揮官增幅器也有效！）**，長按 1 技電擊奇兵賦予武器大量電擊傷害與輻射合傷，三傻一槍破關節。',
          en: 'Electric Shield doubles Crit Multiplier for both Weapons and Operator Amps; Shock Trooper adds huge Electricity/Radiation damage.',
        },
        substitutes: [
          {
            originalModId: 'primed-sure-footed',
            substituteModId: 'power-drift',
            reason: { zh: '三傻建議靠盾牌或指揮官潛行防擊倒，沒頂天立地可用力量竄升', en: 'Use Power Drift if lacking Primed Sure Footed' },
          },
        ],
      },
    ],
  },
  {
    id: 'build-rhino-prime',
    itemId: 'rhino-prime',
    itemKind: 'warframe',
    name: { zh: 'Rhino Prime · 開荒戰神兼團隊雙倍吼叫', en: 'Rhino Prime · Iron Skin & Roar' },
    aliases: ['牛甲', '犀牛', 'rhino', '開荒', 'roar'],
    roleTags: [
      { zh: '免控免疫霸體', en: 'Status & Knockdown Immune' },
      { zh: '全武器/技能通用吼叫增傷', en: 'Universal Roar Multiplier' },
    ],
    variants: [
      {
        tier: 'starter',
        label: { zh: '開荒高甲戰吼流（零壓力）', en: 'Starter Iron Skin + Roar' },
        auraOrStanceId: 'corrosive-projection',
        exilusId: 'power-drift',
        modIds: [
          'intensify',
          'steel-fiber',
          'continuity',
          'streamline',
          'flow',
          'stretch',
          'augur-secrets',
          'iron-shrapnel',
        ],
        arcanes: [{ zh: '無需求', en: 'None required' }],
        synergySummary: {
          zh: '新手最強保護傘：2 技「鋼鐵皮膚」直接吃護甲與技能強度提供額外防禦且完全免疫擊倒與異常狀態；3 技戰吼讓自己和隊友武器技能全面增傷。',
          en: 'Iron Skin gives full knockdown/status immunity while Roar multiplies both weapon and DoT ability damage.',
        },
        substitutes: [
          {
            originalModId: 'iron-shrapnel',
            substituteModId: 'vitality',
            reason: { zh: '沒有集團卡（可手動引爆重置鋼鐵皮膚）時可用生命力或簡化', en: 'Replace Iron Shrapnel with Vitality or Constitution early on' },
          },
        ],
      },
      {
        tier: 'endgame',
        label: { zh: '鋼韌千萬超宏皮・滋養高強度流', en: 'Steel Path Multi-Million Overguard' },
        auraOrStanceId: 'growing-power',
        exilusId: 'power-drift',
        modIds: [
          'blind-rage',
          'umbral-intensify',
          'umbral-fiber',
          'transient-fortitude',
          'primed-continuity',
          'primed-flow',
          'iron-shrapnel',
          'equilibrium',
        ],
        arcanes: [
          { zh: '坦克 (Arcane Tanker) / 守護者 (Guardian)', en: 'Arcane Tanker / Guardian' },
          { zh: '蛻變・增強 (Molt Augmented)', en: 'Molt Augmented' },
        ],
        helminth: { zh: '4 技（或 1 技）替換為「Parasitic Armor 寄生護甲」或「Nourish 滋養」', en: 'Subsume Parasitic Armor or Nourish' },
        synergySummary: {
          zh: '開 2 技後的前 3 秒無敵吸收敵火期間越多傷害，轉換的超宏防護就越厚（輕易上百萬），鋼韌指數或高波防禦極為安穩；配「鋼鐵碎片」隨時手動引爆刷新護皮。',
          en: 'Absorb heavy enemy fire during the 3s Iron Skin invulnerability window for millions of Overguard; recast anytime via Iron Shrapnel.',
        },
        substitutes: [
          {
            originalModId: 'umbral-fiber',
            substituteModId: 'steel-fiber',
            reason: { zh: '未投入雙暗影極化時先用一般鋼鐵纖維', en: 'Use regular Steel Fiber to save Forma' },
          },
        ],
      },
    ],
  },
  {
    id: 'build-dante',
    itemId: 'dante',
    itemKind: 'warframe',
    name: { zh: 'Dante · 全隊超宏防護與切割引爆書師', en: 'Dante · Overguard & Tragedy Nuke' },
    aliases: ['但丁', '書甲', 'dante', '超宏防護', '實驗室'],
    roleTags: [
      { zh: '全隊數萬超宏護盾', en: 'Squad Overguard Generator' },
      { zh: '全圖異常引爆', en: 'Status Detonation Nuke' },
    ],
    variants: [
      {
        tier: 'endgame',
        label: { zh: '鋼韌全能輸出暨不死守護流', en: 'Steel Path All-Rounder (2-2-4 / 3-3-4)' },
        auraOrStanceId: 'growing-power',
        exilusId: 'power-drift',
        modIds: [
          'blind-rage',
          'umbral-intensify',
          'precision-intensify',
          'primed-continuity',
          'stretch',
          'primed-flow',
          'equilibrium',
          'augur-secrets',
        ],
        arcanes: [
          { zh: '蛻變・增強 (Molt Augmented)', en: 'Molt Augmented' },
          { zh: '充沛 (Arcane Energize)', en: 'Arcane Energize' },
        ],
        archonShards: [
          { zh: '2 顆 Tau 黃石（施法速度！）＋ 3 顆紅石（強度）', en: '2x Tau Amber (Casting Speed is HUGE!) + 3x Crimson (Strength)' },
        ],
        synergySummary: {
          zh: '連按 `2 → 2 → 4` 立即替全隊疊加 30,000+「凱旋」超宏防護並每秒擊殺自動續杯；連按 `3 → 3 → 4`（悲劇）立即引爆範圍內所有切割/火焰/毒素流血層數造成億萬秒傷！建議必插黃色施法速度石。',
          en: 'Cast 2-2-4 (Triumph) for 30k+ regenerating Overguard; cast 3-3-4 (Tragedy) to detonate all Slash/Heat/Toxin DoTs instantly.',
        },
        substitutes: [
          {
            originalModId: 'precision-intensify',
            substituteModId: 'transient-fortitude',
            reason: { zh: '精準聚精會神可直接大幅提高所有終曲（4 技）的護盾量與引爆倍率；沒有前用瞬時堅毅替代', en: 'Precision Intensify directly scales every Final Verse (4th); swap to Transient Fortitude if missing' },
          },
        ],
      },
    ],
  },
  {
    id: 'build-mesa-prime',
    itemId: 'mesa-prime',
    itemKind: 'warframe',
    name: { zh: 'Mesa Prime · 女槍和平使者極速掃蕩', en: 'Mesa Prime · Peacemaker Shredder' },
    aliases: ['女槍', 'mesa', '和平使者', '自動鎖頭'],
    roleTags: [
      { zh: '360°極速自瞄清場', en: 'Auto-Aim DPS Turret' },
      { zh: '賞金/裂縫/防禦霸主', en: 'Bounty & Defense Queen' },
    ],
    variants: [
      {
        tier: 'endgame',
        label: { zh: '鋼韌和平使者＋滋養高續航流', en: 'Steel Path Nourish Peacemaker' },
        auraOrStanceId: 'corrosive-projection',
        exilusId: 'mesa-s-waltz',
        modIds: [
          'primed-continuity',
          'narrow-minded',
          'transient-fortitude',
          'umbral-intensify',
          'fleeting-expertise',
          'primed-flow',
          'adaptation',
          'equilibrium',
        ],
        arcanes: [
          { zh: '速度 (Arcane Velocity) — 女槍雙槍射速直接翻倍神賦能！', en: 'Arcane Velocity (+120% Fire Rate to Regulators!)' },
          { zh: '充沛 (Arcane Energize) / 復仇 (Avenger)', en: 'Arcane Energize / Avenger' },
        ],
        archonShards: [
          { zh: '3-4 顆橘石（火焰異常殺敵加副手暴率）或 紅石（副手暴率）', en: 'Topaz Archon Shards (Secondary Crit Chance on Heat Kill) or Crimson' },
        ],
        helminth: { zh: '1 技替換為「滋養 Nourish」（完美解決耗藍並直接給雙槍掛上病毒屬性！）', en: 'Subsume Nourish over 1st for effortless Energy + Viral on Regulators' },
        synergySummary: {
          zh: '3 技碎裂護盾提供 95% 遠程減傷，加上「速度」賦能讓 4 技和平使者射速爆發；1 技移植 Nourish 後雙槍只要配「腐蝕＋火焰」就會自動變成「腐蝕＋病毒＋火焰」三合一毀天滅地！',
          en: '95% projectile DR from Shatter Shield + Arcane Velocity + Nourish gives Regulators Viral + Corrosive + Heat.',
        },
        substitutes: [
          {
            originalModId: 'mesa-s-waltz',
            substituteModId: 'preparation',
            reason: { zh: '習慣空中跳射切 4 技可改裝「預備」開場滿藍，或裝頂天立地 Prime', en: 'Use Preparation or Power Drift if you prefer aerial Peacemaker casting' },
          },
        ],
      },
    ],
  },
  {
    id: 'build-gauss-prime',
    itemId: 'gauss-prime',
    itemKind: 'warframe',
    name: { zh: 'Gauss Prime · 熱能抽離全圖核爆兼 100% 減傷', en: 'Gauss Prime · Thermal Sunder & Redline' },
    aliases: ['高斯', 'gauss', '跑男', '熱能', '電火'],
    roleTags: [
      { zh: '全地圖熱能核爆', en: 'Room-Wide Thermal Nuke' },
      { zh: '射速/裝填極限強化', en: 'Extreme Fire Rate Buff' },
    ],
    variants: [
      {
        tier: 'endgame',
        label: { zh: '鋼韌熱能全剝甲極速流', en: 'Steel Path Redline + Sunder' },
        auraOrStanceId: 'corrosive-projection',
        exilusId: 'power-drift',
        modIds: [
          'primed-continuity',
          'narrow-minded',
          'overextended',
          'stretch',
          'primed-flow',
          'fast-deflection',
          'thermal-transfer',
          'equilibrium',
        ],
        arcanes: [
          { zh: '神盾 (Arcane Aegis) — 配快速充能幾乎等同全程鎖血不死！', en: 'Arcane Aegis (with Fast Deflection = near immortal shield regen)' },
          { zh: '蛻變・效率 (Molt Efficiency)', en: 'Molt Efficiency' },
        ],
        synergySummary: {
          zh: '技能持續時間（Duration）直接決定 4 技超載的射速／近戰攻速加成上限與減傷！先點按 3 技（冰）再長按 3 技（火）觸發熱能爆炸，紅線滿表時直接 100% 剝除敵人護甲！裝上「快速充能」＋「神盾」甚至免靠護甲就能站鋼韌！',
          en: 'Duration scales Redline fire rate & Kinetic Plating DR. Tap then hold Thermal Sunder at full Redline for 100% Armor Strip + Blast nuke!',
        },
        substitutes: [
          {
            originalModId: 'thermal-transfer',
            substituteModId: 'augur-message',
            reason: { zh: '不需給團隊武器附魔時可換預言啟示延長 4 技持續', en: 'Swap for Augur Message to push Redline duration higher' },
          },
        ],
      },
    ],
  },
  {
    id: 'build-torid-incarnon',
    itemId: 'torid',
    itemKind: 'weapon',
    weaponCategory: 'Primary',
    name: { zh: 'Torid（靈化進化）· 鋼韌公認天花板毒雷射', en: 'Torid (Incarnon) · Chain Beam Meta' },
    aliases: ['托里德', 'torid', '靈化', '毒榴彈', '清圖神器'],
    roleTags: [
      { zh: '身體命中即充能靈化', en: 'Body-Shot Incarnon Charge' },
      { zh: '連鎖多目標腐蝕/病毒光束', en: 'Chaining Viral/Blast Beam' },
    ],
    variants: [
      {
        tier: 'endgame',
        label: { zh: '鋼韌畢業 病毒＋獵人切割通用版', en: 'Steel Path Viral + Hunter Munitions' },
        auraOrStanceId: null,
        exilusId: 'sinister-reach',
        modIds: [
          'galvanized-chamber',
          'galvanized-aptitude',
          'critical-delay',
          'vital-sense',
          'hunter-munitions',
          'rime-rounds',
          'vile-acceleration',
          'primed-firestorm',
        ],
        arcanes: [
          { zh: '主要・無情 (Primary Merciless) 或 主要・枯萎 (Blight)', en: 'Primary Merciless / Primary Blight' },
        ],
        synergySummary: {
          zh: 'Torid 原生帶純毒素，因此只需裝「白霜彈頭（冰）」就會自動與原生毒合成「病毒（Viral）」，省下一格位置！再配「獵人戰備」觸發無視護甲的切割流血與「卑劣加速」提高跳傷頻率，一發掃空整個走廊。',
          en: 'Innate Toxin combines with Rime Rounds alone to form Viral! Pair with Hunter Munitions for armor-bypassing Slash bleeds and Vile Acceleration for rapid beam ticks.',
        },
        substitutes: [
          {
            originalModId: 'galvanized-chamber',
            substituteModId: 'split-chamber',
            reason: { zh: '未解鎖仲裁時先用分裂膛室與膛線（補上基礎傷取代主要無情）', en: 'Use Split Chamber + Serration before unlocking Arbitrations & Primary Merciless' },
          },
          {
            originalModId: 'primed-firestorm',
            substituteModId: 'primed-shred',
            reason: { zh: '撕裂 Prime 可增加穿透與射速（注意：若直接同時插冰＋火會改合成「爆炸＋毒」流派！）', en: 'Primed Shred adds punch-through; note that adding Heat + Cold together forms Blast + Toxin instead!' },
          },
        ],
      },
      {
        tier: 'boss',
        label: { zh: '新版 爆炸＋毒素 AoE 清圖核爆流', en: 'Jade Shadows Blast + Toxin AoE' },
        auraOrStanceId: null,
        exilusId: 'sinister-reach',
        modIds: [
          'galvanized-chamber',
          'galvanized-aptitude',
          'critical-delay',
          'vital-sense',
          'rifle-elementalist',
          'rime-rounds',
          'hellfire',
          'vile-acceleration',
        ],
        arcanes: [
          { zh: '主要・枯萎 (Primary Blight) 或 主要・無情 (Merciless)', en: 'Primary Blight / Primary Merciless' },
        ],
        synergySummary: {
          zh: '利用武器原生毒素最後合成的機制：同時插上「冰＋火」會先合成「爆炸（Blast）」，並把武器原生毒素單獨保留下來！配合「步槍元素師」與「主要・枯萎」觸發極高頻率的範圍爆炸連鎖清怪。',
          en: 'Modded Cold + Heat combine into Blast while innate Toxin stays active separately—ideal for Rifle Elementalist + Primary Blight AoE detonations!',
        },
        substitutes: [
          {
            originalModId: 'rifle-elementalist',
            substituteModId: 'primed-firestorm',
            reason: { zh: '可用烈焰風暴 Prime 進一步擴大光束轉折與傷害範圍', en: 'Swap for Primed Firestorm or Bane faction mod' },
          },
        ],
      },
    ],
  },
  {
    id: 'build-laetum',
    itemId: 'laetum',
    itemKind: 'weapon',
    weaponCategory: 'Secondary',
    name: { zh: 'Laetum（奏凱）· 扎日曼非暴 2000% 增傷神手槍', en: 'Laetum · Devouring Attrition Boss Killer' },
    aliases: ['奏凱', 'laetum', '扎日曼', '執政官', '非暴流'],
    roleTags: [
      { zh: '執政官與王怪殺手', en: 'Boss & Archon Melt' },
      { zh: '50% 機率觸發 2000% 增傷', en: '2000% Non-Crit Multiplier' },
    ],
    variants: [
      {
        tier: 'starter',
        label: { zh: '開荒高性價比非暴流（免貴卡）', en: 'Starter Non-Crit Budget' },
        auraOrStanceId: null,
        exilusId: null,
        modIds: [
          'hornet-strike',
          'barrel-diffusion',
          'lethal-torrent',
          'pathogen-rounds',
          'deep-freeze',
          'heated-charge',
          'scorch',
          'anemic-agility',
        ],
        arcanes: [{ zh: '次要・無情 (Secondary Merciless)', en: 'Secondary Merciless' }],
        synergySummary: {
          zh: '靈化 5 階進化選擇「吞噬耗損（Devouring Attrition）：未暴擊的命中 50% 機率造成 +2000% 傷害」！因此**千萬不要裝任何增加暴擊率的卡**，全力堆多重射擊、射速與「病毒＋火焰」！',
          en: 'Pick Evolution V "Devouring Attrition": 50% chance for +2000% damage on non-crits! NEVER equip Crit Chance mods—stack Multishot, Fire Rate, and Viral + Heat.',
        },
        substitutes: [
          {
            originalModId: 'anemic-agility',
            substituteModId: 'pistol-pestilence',
            reason: { zh: '若無乏能敏捷可改用雙屬性毒卡拉高觸發', en: 'Swap for Pistol Pestilence to boost status chance' },
          },
        ],
      },
      {
        tier: 'endgame',
        label: { zh: '鋼韌畢業 鍍金極限多發射速流', en: 'Steel Path Endgame Galvanized' },
        auraOrStanceId: null,
        exilusId: null,
        modIds: [
          'galvanized-diffusion',
          'galvanized-shot',
          'lethal-torrent',
          'anemic-agility',
          'primed-heated-charge',
          'frostbite',
          'pistol-pestilence',
          'hornet-strike',
        ],
        arcanes: [
          { zh: '次要・無情 (Secondary Merciless) 或 疊層/瀑布閃焰', en: 'Secondary Merciless / Cascadia Flare' },
        ],
        synergySummary: {
          zh: '保留黃蜂蜇刺的原因：主要/次要賦能不穩定或打單體王（如執政官）無小怪疊層時，基礎傷依然能穩觸 2000% 乘法爆發；配「火焰裝填 Prime」讓火傷比重極高，配合瀑布閃焰瞬間疊滿 +480% 傷！',
          en: 'Hornet Strike keeps damage consistent on single-target Bosses where Merciless stacks decay; Primed Heated Charge + Cascadia Flare skyrockets Heat DPS.',
        },
        substitutes: [
          {
            originalModId: 'primed-heated-charge',
            substituteModId: 'heated-charge',
            reason: { zh: '尚未有火焰裝填 Prime 時可用普通版或焦痕（Scorch）代替', en: 'Use regular Heated Charge or Scorch until Baro brings Primed Heated Charge' },
          },
        ],
      },
    ],
  },
  {
    id: 'build-nataruk',
    itemId: 'nataruk',
    itemKind: 'weapon',
    weaponCategory: 'Primary',
    name: { zh: 'Nataruk（納塔魯克）· 主線免費神弓', en: 'Nataruk · Free Quest Red-Crit Bow' },
    aliases: ['納塔魯克', 'nataruk', '主線弓', '完美射擊', '紅爆弓'],
    roleTags: [
      { zh: '《新世之戰》免費贈送＋已自帶土豆', en: 'Free Quest Reward w/ Catalyst' },
      { zh: '無限彈藥紅爆擊穿刺波', en: 'Infinite Ammo Red-Crit Beam' },
    ],
    variants: [
      {
        tier: 'starter',
        label: { zh: '零極化開荒橫掃星圖版', en: 'Starter 0-Forma Star Chart' },
        auraOrStanceId: null,
        exilusId: null,
        modIds: [
          'serration',
          'split-chamber',
          'point-strike',
          'vital-sense',
          'speed-trigger',
          'malignant-force',
          'rime-rounds',
          'hunter-munitions',
        ],
        arcanes: [{ zh: '無需賦能即可輕鬆橫掃 100 級以前所有圖', en: 'Clears all Star Chart easily without Arcanes' }],
        synergySummary: {
          zh: '全遊戲最佛心的武器！完成《新世之戰》直接送且內建 Orokin 催化劑與 4 個極性槽，拉弓放開在「金色完美區間」射擊自帶 60% 基礎暴率與無限穿透，配病毒＋獵人戰備流血輕鬆砍穿前期鋼韌。',
          en: 'Comes pre-installed with Catalyst and 4 Madurai polarities! Releasing in the Perfect Shot sweet spot gives 60% base crit and infinite body punch-through.',
        },
        substitutes: [
          {
            originalModId: 'hunter-munitions',
            substituteModId: 'hellfire',
            reason: { zh: '尚未刷到獵人戰備前改裝地獄火形成病毒＋火', en: 'Use Hellfire for Viral + Heat if lacking Hunter Munitions' },
          },
        ],
      },
      {
        tier: 'endgame',
        label: { zh: '鋼韌畢業 鍍金雙爆切割流', en: 'Steel Path Galvanized Slash' },
        auraOrStanceId: null,
        exilusId: 'terminal-velocity',
        modIds: [
          'galvanized-chamber',
          'galvanized-aptitude',
          'critical-delay',
          'vital-sense',
          'hunter-munitions',
          'primed-cryo-rounds',
          'malignant-force',
          'vile-acceleration',
        ],
        arcanes: [{ zh: '主要・死首 (Primary Deadhead) 或 無情 (Merciless)', en: 'Primary Deadhead / Merciless' }],
        synergySummary: {
          zh: '弓箭吃滿「雙倍射速加成」！裝上卑劣加速（-15%傷可忽略）後蓄力速度翻倍，搭配「關鍵延遲＋死首賦能」輕鬆全場紅字爆擊跳出百萬切割流血。（Nataruk 對鍍金觸發為乘算倍率加成，傷害極度誇張！）',
          en: 'Bows get 2x Fire Rate bonus from Vile Acceleration, and Nataruk gets multiplicative damage scaling from Galvanized Aptitude!',
        },
        substitutes: [
          {
            originalModId: 'primed-cryo-rounds',
            substituteModId: 'rime-rounds',
            reason: { zh: '沒有低溫彈頭 Prime 可用白霜彈頭，同樣穩定出病毒且省極化', en: 'Rime Rounds saves capacity and adds extra Status Chance' },
          },
        ],
      },
    ],
  },
  {
    id: 'build-ignis-wraith',
    itemId: 'ignis-wraith',
    itemKind: 'weapon',
    weaponCategory: 'Primary',
    name: { zh: 'Ignis Wraith（伊格尼斯 亡魂）· 開荒自動噴火器', en: 'Ignis Wraith · Effortless Flamethrower' },
    aliases: ['噴火槍', 'ignis', '火槍', '開荒主武', '破箱'],
    roleTags: [
      { zh: '大範圍持續噴火破箱', en: 'Cone AoE & Crate Smasher' },
      { zh: 'MR9 氏族免費複製藍圖', en: 'Free MR9 Clan Dojo Blueprint' },
    ],
    variants: [
      {
        tier: 'starter',
        label: { zh: 'MR9 經典病毒火掃圖版', en: 'Starter Viral + Heat' },
        auraOrStanceId: null,
        exilusId: 'sinister-reach',
        modIds: [
          'serration',
          'split-chamber',
          'point-strike',
          'vital-sense',
          'malignant-force',
          'rime-rounds',
          'hellfire',
          'vile-acceleration',
        ],
        arcanes: [{ zh: '主要・無情 (Primary Merciless)', en: 'Primary Merciless' }],
        synergySummary: {
          zh: '注意：向氏族成員「免費索取藍圖」即可（MR9 可做，千萬別花白金買！）。自帶火焰屬性，配「冰＋毒」即可做出「病毒＋火焰」雙最強屬性，順便沿途燒光所有地圖箱子。',
          en: 'Get the blueprint FREE from any Rank 10+ Clan Dojo (never pay Plat!). Mod Viral + Heat for effortless Star Chart clearing.',
        },
        substitutes: [
          {
            originalModId: 'vile-acceleration',
            substituteModId: 'speed-trigger',
            reason: { zh: '初期用極速板機或重口徑都完全夠用', en: 'Speed Trigger works great if you lack Vile Acceleration' },
          },
        ],
      },
    ],
  },
  {
    id: 'build-cedo',
    itemId: 'cedo',
    itemKind: 'weapon',
    weaponCategory: 'Primary',
    name: { zh: 'Cedo（塞多）· 雙模式異況彈射霰彈槍', en: 'Cedo · Self-Priming Status Shotgun' },
    aliases: ['塞多', 'cedo', '異況霰彈', '飛盤槍'],
    roleTags: [
      { zh: '次要射擊全圖上 4 種異常', en: 'Alt-Fire Glaive Primes 4 Statuses' },
      { zh: '內建 +60% 異況倍傷被動', en: 'Built-in Condition Overload' },
    ],
    variants: [
      {
        tier: 'endgame',
        label: { zh: '鋼韌病毒＋腐蝕/切割 全能版', en: 'Steel Path Viral + Hunter Munitions' },
        auraOrStanceId: null,
        exilusId: null,
        modIds: [
          'galvanized-hell',
          'galvanized-savvy',
          'critical-deceleration',
          'primed-ravage',
          'toxic-barrage',
          'frigid-blast',
          'hunter-munitions',
          'shotgun-barrage',
        ],
        arcanes: [{ zh: '主要・無情 (Primary Merciless)', en: 'Primary Merciless' }],
        synergySummary: {
          zh: '滑鼠中鍵（次要射擊）會飛出一枚免費彈射飛盤，自動在敵群間反彈並掛滿冰/火/電/毒四種隨機異常，接著左鍵主射擊因為武器被動＋鍍金通曉，直接打出天文數字傷害！',
          en: 'Alt-fire launches a bouncing glaive that primes 4 basic elements across rooms—then primary fire obliterates targets via Cedo innate Condition Overload + Galvanized Savvy.',
        },
        substitutes: [
          {
            originalModId: 'primed-ravage',
            substituteModId: 'ravage',
            reason: { zh: '先用普通破滅＋地獄彈膛＋致命減速過渡，表現依然極強', en: 'Standard Ravage + Hells Chamber still shreds while building up' },
          },
        ],
      },
    ],
  },
  {
    id: 'build-xoris',
    itemId: 'xoris',
    itemKind: 'weapon',
    weaponCategory: 'Melee',
    name: { zh: 'Xoris（驅魔之刃）· 無限連擊電爆飛盤', en: 'Xoris · Infinite Combo Influence Glaive' },
    aliases: ['電餅', '飛盤', 'xoris', '驅魔之刃', '近戰影響'],
    roleTags: [
      { zh: '《僵局協議》免費主線神器', en: 'Free Quest Reward' },
      { zh: '重擊投擲 10m 強制電擊爆破', en: 'Forced Electric Detonation' },
    ],
    variants: [
      {
        tier: 'starter',
        label: { zh: '開荒單刷重擊投擲爆破流', en: 'Starter Heavy Throw Detonation' },
        auraOrStanceId: 'astral-twilight',
        exilusId: null,
        modIds: [
          'pressure-point',
          'killing-blow',
          'corrupt-charge',
          'true-steel',
          'organ-shatter',
          'volatile-quick-return',
          'fever-strike',
          'north-wind',
        ],
        arcanes: [{ zh: '近戰・影響 (Melee Influence) — 後期核心質變', en: 'Melee Influence (Endgame Spike)' }],
        synergySummary: {
          zh: '操作方式：長按近戰鍵丟出飛盤，飛到敵人堆頭頂時**按重擊鍵（預設滑鼠中鍵）凌空引爆**！必定觸發大範圍強制電擊，且裝上「腐敗充能」永遠維持 2x 連擊起跳！',
          en: 'Hold melee to throw, then press Heavy Attack mid-air to detonate! Volatile Quick Return boosts blast radius to nuke entire rooms.',
        },
        substitutes: [
          {
            originalModId: 'volatile-quick-return',
            substituteModId: 'reach',
            reason: { zh: '從火衛二隔離庫刷出不穩定快速收回前，可先插劍風或快速切擊', en: 'Farm Volatile Quick Return from Deimos Isolation Vaults ASAP; use Gladiator Might meanwhile' },
          },
        ],
      },
      {
        tier: 'endgame',
        label: { zh: '鋼韌電環核爆（近戰・影響 + 鍍金鋼鐵）', en: 'Steel Path Melee Influence Nuke' },
        auraOrStanceId: 'astral-twilight',
        exilusId: 'whirlwind',
        modIds: [
          'galvanized-steel',
          'galvanized-reflex',
          'galvanized-elementalist',
          'amalgam-organ-shatter',
          'killing-blow',
          'volatile-quick-return',
          'primed-pressure-point',
          'shocking-touch',
        ],
        arcanes: [
          { zh: '近戰・影響 (Melee Influence) — 觸發電擊異常把傷害擴散至 20m 全場！', en: 'Melee Influence (Spreads Electric procs to 20m!)' },
        ],
        synergySummary: {
          zh: '搭配火衛二實驗室「近戰・影響（Melee Influence）」賦能後，Xoris 強制電爆會立刻觸發賦能並將電擊異常與元素傷複製給 20 公尺內所有敵人，清鋼韌速度甚至超越戰刃 Prime！',
          en: 'Forced Electricity procs trigger Melee Influence every throw, spreading massive Electric DoTs across 20m!',
        },
        substitutes: [
          {
            originalModId: 'galvanized-steel',
            substituteModId: 'sacrificial-steel',
            reason: { zh: '犧牲斬鐵對重擊本身有雙倍暴率加成，與鍍金鋼鐵各有優勢皆可互替', en: 'Sacrificial Steel also gets 2x crit chance on heavy throws' },
          },
        ],
      },
    ],
  },
  {
    id: 'build-burston-prime',
    itemId: 'burston-prime',
    itemKind: 'weapon',
    weaponCategory: 'Primary',
    name: { zh: 'Burston Prime（靈化）· 600 發無限連射機槍', en: 'Burston Prime (Incarnon) · 600-Round Laser Rifle' },
    aliases: ['伯斯頓', 'burston', '靈化機槍', '步槍'],
    roleTags: [
      { zh: '全自動高火傷範圍爆發彈', en: '600-Round AoE Heat Rifle' },
      { zh: '鋼韌/執政官/碎片全能', en: 'All-Content Shredder' },
    ],
    variants: [
      {
        tier: 'endgame',
        label: { zh: '鋼韌靈化 病毒＋火焰極限射速流', en: 'Steel Path Incarnon Viral + Heat' },
        auraOrStanceId: null,
        exilusId: 'terminal-velocity',
        modIds: [
          'galvanized-chamber',
          'galvanized-aptitude',
          'critical-delay',
          'vital-sense',
          'malignant-force',
          'rime-rounds',
          'hellfire',
          'primed-shred',
        ],
        arcanes: [{ zh: '主要・無情 (Primary Merciless) 或 死首 (Deadhead)', en: 'Primary Merciless / Deadhead' }],
        synergySummary: {
          zh: '靈化變身後擁有高達 600 發全自動高射速火焰爆炸彈！僅需爆頭幾發就能變身並持續掃射數分鐘；裝上「撕裂 Prime」提升穿刺與射速體驗極佳。',
          en: 'Incarnon form grants a 600-round full-auto rifle with radial Heat blasts; Primed Shred adds fire rate & punch-through.',
        },
        substitutes: [
          {
            originalModId: 'primed-shred',
            substituteModId: 'vile-acceleration',
            reason: { zh: '未領到登入獎勵撕裂 Prime 時，用卑劣加速或鍍金準心皆可', en: 'Use Vile Acceleration or Shred until 200-day login Primed Shred' },
          },
        ],
      },
    ],
  },
  {
    id: 'build-rubico-prime',
    itemId: 'rubico-prime',
    itemKind: 'weapon',
    weaponCategory: 'Primary',
    name: { zh: 'Rubico Prime（絕路）· 三傻破關節專屬狙擊', en: 'Rubico Prime · Eidolon Limb Sniper' },
    aliases: ['絕路', 'rubico', '三傻狙擊', '夜靈狙擊'],
    roleTags: [
      { zh: '夜靈關節一槍秒殺', en: '1-Shot Eidolon Limbs' },
      { zh: '低連擊倍率門檻高暴傷', en: 'High Crit + Zoom Multiplier' },
    ],
    variants: [
      {
        tier: 'boss',
        label: { zh: '夜靈三傻純輻射極限爆擊流', en: 'Eidolon Pure Radiation Crit' },
        auraOrStanceId: null,
        exilusId: null,
        modIds: [
          'serration',
          'split-chamber',
          'point-strike',
          'vital-sense',
          'hellfire',
          'stormbringer',
          'hammer-shot',
          'vile-acceleration',
        ],
        arcanes: [{ zh: '主要・死首（加爆頭）或 雙槍破關不用賦能靠 Volt 盾', en: 'Primary Deadhead (or Volt Shield / Eclipse)' }],
        synergySummary: {
          zh: '打三傻**不能觸發鍍金卡殺敵疊層**！因此絕對不要裝鍍金膛室或主要無情，改回實打實的「膛線 + 分裂膛室 + 致命一擊 + 地獄火 + 暴風使者（輻射）」配 Volt 電盾一槍一個關節。',
          en: 'Eidolons have no trash mobs to stack Galvanized/Merciless mods! Use flat Serration, Split Chamber, Point Strike, and 90% Heat + Electricity for Radiation.',
        },
        substitutes: [
          {
            originalModId: 'hammer-shot',
            substituteModId: 'vigilante-armaments',
            reason: { zh: '沒有重錘射擊時用私法軍備增加額外 60% 多重射擊非常穩定', en: 'Vigilante Armaments boosts multishot reliably when lacking Hammer Shot' },
          },
        ],
      },
    ],
  },
  {
    id: 'build-kullervo',
    itemId: 'kullervo',
    itemKind: 'warframe',
    name: { zh: 'Kullervo · 億萬紅爆刀哥暨連鎖全圖斬', en: 'Kullervo · Red-Crit Melee & Collective Curse' },
    aliases: ['刀哥', 'kullervo', '近戰爆擊', '雙衍王境', '紅爆'],
    roleTags: [
      { zh: '1技瞬間賦予 +500% 固定近戰暴率', en: '+500% Flat Melee Crit Chance' },
      { zh: '3技連環詛咒全圖傳導傷害', en: 'Collective Curse Room Wipe' },
    ],
    variants: [
      {
        tier: 'endgame',
        label: { zh: '鋼韌畢業・超宏血牛 1-3 技清圖流', en: 'Steel Path Collective Curse + Heavy Slam' },
        auraOrStanceId: 'steel-charge',
        exilusId: 'power-drift',
        modIds: [
          'blind-rage',
          'umbral-intensify',
          'umbral-vitality',
          'umbral-fiber',
          'stretch',
          'primed-continuity',
          'equilibrium',
          'primed-flow',
        ],
        arcanes: [
          { zh: '近戰・狂怒 / 充沛 (Arcane Fury / Energize)', en: 'Arcane Fury / Energize' },
          { zh: '蛻變・增強 (Molt Augmented)', en: 'Molt Augmented' },
        ],
        archonShards: [
          { zh: '5 顆紫晶源力石（近戰暴擊傷害翻倍，滿能量直接翻倍至 +75%/顆）', en: '5x Violet Archon Shards (Double Melee Crit Damage!)' },
        ],
        synergySummary: {
          zh: '操作節奏：「2 技疊滿 20,000+ 超宏防護 → 3 技連線房間所有敵人 → 1 技瞬移重擊」！3 技會把你一刀砍出的數千萬紅爆重擊 100% 同步複製給所有被連線的敵人，全遊戲最爽快近戰戰甲！',
          en: 'Cast 2 for 20k+ Overguard -> 3 (Collective Curse) to link enemies -> 1 (Wrathful Advance) heavy attack to share millions of red-crit damage across the entire room!',
        },
        substitutes: [
          {
            originalModId: 'umbral-fiber',
            substituteModId: 'transient-fortitude',
            reason: { zh: '若不需暗影三件套撐血甲，直接換瞬時堅毅把強度推過 250% 讓 3 技傳導達 100%', en: 'Push Strength higher with Transient Fortitude so Collective Curse hits 100% damage transfer' },
          },
        ],
      },
    ],
  },
  {
    id: 'build-protea-prime',
    itemId: 'protea-prime',
    itemKind: 'warframe',
    name: { zh: 'Protea Prime · 無限補給砲台戰甲', en: 'Protea Prime · Blaze Artillery & Dispensary' },
    aliases: ['時間甲', '砲台', 'protea', '補血補藍', '火砲'],
    roleTags: [
      { zh: '自動追蹤高倍率火砲輸出', en: 'Scaling Heat Turrets' },
      { zh: '全隊無限紅藍彈藥補給站', en: 'Infinite Energy & Ammo Supply' },
    ],
    variants: [
      {
        tier: 'endgame',
        label: { zh: '鋼韌雙極化・4 技重擊渦流 / 全能砲台流', en: 'Steel Path Artillery + Roar/Gloom' },
        auraOrStanceId: 'corrosive-projection',
        exilusId: 'power-drift',
        modIds: [
          'primed-continuity',
          'narrow-minded',
          'stretch',
          'transient-fortitude',
          'umbral-intensify',
          'equilibrium',
          'primed-flow',
          'rolling-guard',
        ],
        arcanes: [
          { zh: '蛻變・增強 (Molt Augmented)', en: 'Molt Augmented' },
          { zh: '充沛 / 神盾 (Arcane Energize / Aegis)', en: 'Arcane Energize / Aegis' },
        ],
        helminth: { zh: '4 技替換為「Gloom 幽暗」（配聚怪）或「Roar 戰吼」（增幅火砲火焰異常）', en: 'Subsume Roar or Larva/Ensnare over 4th (or keep 4th with Temporal Erosion augment!)' },
        synergySummary: {
          zh: '被動技能每施放 3 次技能，第 4 次技能必定獲得 **+100% 技能強度**！卡好被動施放 2 技火砲（越射傷害越翻倍且必觸火焰異常），1 技長按發射護盾衛星提供長達 5 秒盾門保命，3 技搭配均衡點永不斷藍。',
          en: 'Cast 3 abilities then drop 2nd (Blaze Artillery) on the 4th cast for a free +100% Strength passive! Hold 1st for 5s Shield Gating immunity.',
        },
        substitutes: [
          {
            originalModId: 'rolling-guard',
            substituteModId: 'adaptation',
            reason: { zh: '1 技衛星護盾已提供超強容錯，亦可換成延伸讓砲台射程達 30m+', en: 'Swap for Archon Vitality (doubles Heat procs on Blaze Artillery!)' },
          },
        ],
      },
    ],
  },
  {
    id: 'build-nova-prime',
    itemId: 'nova-prime',
    itemKind: 'warframe',
    name: { zh: 'Nova Prime · 單鍵加減速雙切控場暨 2x 易傷', en: 'Nova Prime · Dual Speedva/Slowva + 2x Dmg' },
    aliases: ['諾娃', '加速甲', '減速甲', 'nova', '分子填充'],
    roleTags: [
      { zh: '點按減速 / 長按加速（重做後隨切！）', en: 'Tap Slow / Hold Speed (Reworked!)' },
      { zh: '全地圖敵人受到 200% 傷害', en: 'Global 2x Damage Taken' },
    ],
    variants: [
      {
        tier: 'endgame',
        label: { zh: '新版重做全能 90% 減傷加減速雙修流', en: 'Post-Rework Omni Speed/Slow Tank' },
        auraOrStanceId: 'corrosive-projection',
        exilusId: 'power-drift',
        modIds: [
          'primed-continuity',
          'narrow-minded',
          'umbral-intensify',
          'equilibrium',
          'primed-flow',
          'adaptation',
          'stretch',
          'augur-message',
        ],
        arcanes: [
          { zh: '蛻變・效率 (Molt Efficiency)', en: 'Molt Efficiency' },
          { zh: '充沛 / 護甲守護 (Energize / Guardian)', en: 'Arcane Energize / Guardian' },
        ],
        helminth: { zh: '3 技（或 2 技）可替換為「Nourish 滋養」— 新版 1 技粒子還自帶爆炸觸發！', en: 'Subsume Nourish or Roar over 2nd or 3rd' },
        synergySummary: {
          zh: '重做後 Nova 不再需要把強度壓到負數了！只要把**技能強度堆到 150%+**（配暗影聚精會神＋力量竄升即可），點按 4 技直接達上限 **75% 減速**（防禦/攔截/Boss），長按 4 技直接達上限 **75% 加速**（刷生存打寶/防禦極速清波），同時 1 技提供穩定 90% 血量減傷！',
          en: 'Post-rework Nova reaches max 75% Slow (tap 4) AND max 75% Speed (hold 4) at 150% Strength! High Duration maximizes 1st-ability 90% DR.',
        },
        substitutes: [
          {
            originalModId: 'adaptation',
            substituteModId: 'streamline',
            reason: { zh: '開荒期未取得適應時可帶簡化或生命力', en: 'Use Streamline or Vitality until Arbitrations unlock Adaptation' },
          },
        ],
      },
    ],
  },
  {
    id: 'build-xaku-prime',
    itemId: 'xaku-prime',
    itemKind: 'warframe',
    name: { zh: 'Xaku Prime · 偷槍自動砲台暨全圖震箱大師', en: 'Xaku Prime · Auto-Turret & Crate Breaker' },
    aliases: ['骨頭架', '偷槍', 'xaku', '破箱', '虛空傷'],
    roleTags: [
      { zh: '最高偷取 16 把自動追蹤虛空槍砲', en: '16 Auto-Aim Void Guns' },
      { zh: '4技 70m 破箱（刷扎日曼/氬結晶神技）', en: '70m AoE Crate Smasher' },
    ],
    variants: [
      {
        tier: 'endgame',
        label: { zh: '鋼韌滿級 100% 剝甲極限範圍自動砲台流', en: 'Steel Path 100% Armor Strip + Max Range' },
        auraOrStanceId: 'corrosive-projection',
        exilusId: 'cunning-drift',
        modIds: [
          'overextended',
          'stretch',
          'augur-reach',
          'blind-rage',
          'transient-fortitude',
          'primed-continuity',
          'primed-flow',
          'rolling-guard',
        ],
        arcanes: [
          { zh: '蛻變・增強 (Molt Augmented)', en: 'Molt Augmented' },
          { zh: '充沛 (Arcane Energize)', en: 'Arcane Energize' },
        ],
        synergySummary: {
          zh: '核心循環：按 4 技進入骨頭型態（**凍結 1/2/3 技的所有計時器！**），接著按 2 技偷取高達 15-16 把敵人武器變成跟隨肩砲自動秒殺隨敵人等級無限成長的怪；開 3 技（凝視）在 200% 強度下永久 100% 剝光周圍 30m 護甲！',
          en: 'Max Range gives 15+ Grasp of Lohk auto-aim Void guns; 200% Strength grants 100% permanent Gaze Armor Strip, and Vast Untime (4th) pauses all timers!',
        },
        substitutes: [
          {
            originalModId: 'rolling-guard',
            substituteModId: 'equilibrium',
            reason: { zh: '純跑圖破箱刷氬結晶／羽翎時可把盲怒與翻滾防護換成簡化＋天賦加快施法與省藍', en: 'For crate-breaking runs (Void/Zariman), drop Blind Rage for Streamline + Natural Talent' },
          },
        ],
      },
    ],
  },
  {
    id: 'build-phenmor',
    itemId: 'phenmor',
    itemKind: 'weapon',
    weaponCategory: 'Primary',
    name: { zh: 'Phenmor（芬莫爾）· 扎日曼非暴 2000% 機槍', en: 'Phenmor · 2000% Non-Crit Incarnon LMG' },
    aliases: ['芬莫爾', 'phenmor', '扎日曼', '執政官', '非暴流'],
    roleTags: [
      { zh: '靈化進化未暴擊 +2000% 傷害', en: 'Devouring Attrition (+2000% Dmg)' },
      { zh: '對傷害衰減 Boss 表現頂級', en: 'Archon & Attenuation Melter' },
    ],
    variants: [
      {
        tier: 'endgame',
        label: { zh: '鋼韌 / 執政官 病毒＋火焰非暴流', en: 'Steel Path / Archon Viral + Heat' },
        auraOrStanceId: null,
        exilusId: 'terminal-velocity',
        modIds: [
          'galvanized-chamber',
          'galvanized-aptitude',
          'serration',
          'vile-acceleration',
          'malignant-force',
          'rime-rounds',
          'hellfire',
          'primed-shred',
        ],
        arcanes: [{ zh: '主要・無情 (Primary Merciless) 或 死首 (Deadhead)', en: 'Primary Merciless / Deadhead' }],
        synergySummary: {
          zh: '與 Laetum 相同，第 5 階進化選擇「吞噬耗損（未暴擊 50% 機率 +2000% 傷）」，並於第 4 階選負暴擊率！**禁止裝任何暴擊率卡**，全力堆射速、多重與「病毒＋火焰」即可撕裂所有執政官與鋼韌重甲。',
          en: 'Pick Evolution V "Devouring Attrition" + negative crit evolution IV! Never slot crit mods—stack Multishot, Fire Rate, and Viral + Heat.',
        },
        substitutes: [
          {
            originalModId: 'primed-shred',
            substituteModId: 'speed-trigger',
            reason: { zh: '無撕裂 Prime 時用極速板機或重錘射擊補射速與穿透', en: 'Use Speed Trigger or Shred until 200-day Primed Shred' },
          },
        ],
      },
    ],
  },
  {
    id: 'build-dual-toxocyst',
    itemId: 'dual-toxocyst',
    itemKind: 'weapon',
    weaponCategory: 'Secondary',
    name: { zh: 'Dual Toxocyst（雙子毒囊靈化）· 連鎖爆頭跳彈神副手', en: 'Dual Toxocyst (Incarnon) · Ricochet Viral/Corr' },
    aliases: ['雙子毒囊', '毒囊', 'dual toxocyst', '靈化副手', '跳彈'],
    roleTags: [
      { zh: '靈化變身子彈自動跳彈連鎖', en: 'Ricochet Incarnon Bullets' },
      { zh: '爆頭後無限彈藥＋超高射速', en: 'Infinite Ammo & Fire Rate on Headshot' },
    ],
    variants: [
      {
        tier: 'endgame',
        label: { zh: '鋼韌靈化 雙暴＋鍍金＋毒火/腐蝕流', en: 'Steel Path Incarnon Crit Ricochet' },
        auraOrStanceId: null,
        exilusId: null,
        modIds: [
          'galvanized-diffusion',
          'galvanized-shot',
          'lethal-torrent',
          'creeping-bullseye',
          'primed-target-cracker',
          'frostbite',
          'primed-heated-charge',
          'hornet-strike',
        ],
        arcanes: [
          { zh: '次要・死首 (Secondary Deadhead) 或 瀑布・閃焰', en: 'Secondary Deadhead / Cascadia Flare' },
        ],
        synergySummary: {
          zh: '雙子毒囊原生只要爆頭一次就能觸發持續加射速與不耗彈藥被動；進入靈化型態後自動變成高射速全自動雙槍且子彈命中後會自動跳彈鎖定周圍敵人頭部，搭配「葡匐靶心 + 弱點專精 Prime」單體與清圖皆為副手天花板！',
          en: 'Headshots trigger frenzy (infinite ammo + fire rate); Incarnon form ricochets full-auto rounds into nearby enemies with Viral/Corrosive + Heat!',
        },
        substitutes: [
          {
            originalModId: 'primed-target-cracker',
            substituteModId: 'target-cracker',
            reason: { zh: '沒有 Prime 雙暴卡前先用一般弱點專精與手槍精通', en: 'Use regular Target Cracker & Heated Charge early on' },
          },
        ],
      },
    ],
  },
]
