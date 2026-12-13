import type { BossGuide } from '../../types/warframe'

export const BOSS_GUIDES: BossGuide[] = [
  {
    id: 'eidolon-trio',
    name: { zh: '夜靈三傻（兆力使／巨力使／水力使）', en: 'Eidolon Trio (Teralyst / Gantulyst / Hydrolyst)' },
    aliases: ['三傻', '夜靈', 'eidolon', '3x3', '4x3', 'teralyst', 'tridolon', '希圖斯', '賦能'],
    location: { zh: '地球・夜靈平野（僅夜晚出現，50 分鐘一輪）', en: 'Earth · Plains of Eidolon (Night Only, 50m window)' },
    worldstateHook: 'cetusCycle',
    weaknesses: ['Radiation'],
    mechanicsBadge: {
      zh: '指揮官增幅器破盾 ＋ 輻射高單發傷害破關節 ＋ 誘餌充能防逃跑',
      en: 'Operator Amp Shield -> Radiation Sniper Limbs -> Charged Lures to Capture',
    },
    starterLoadout: {
      frames: ['Trinity', 'Rhino', 'Volt'],
      weapons: ['Rubico Prime', 'Vectis Prime', 'Vastilok (Shattering Impact)'],
      note: {
        zh: '開荒單刷建議 Trinity 保誘餌不死，或 Volt 放盾增幅武器與增幅器暴傷。增幅器至少製作 1-1-1 以上（推薦 1-7-7 或 7-7-7）。',
        en: 'Starter: Trinity keeps Lures alive easily, or Volt boosts Amp/Sniper crit damage. Craft at least a 1-1-1 Amp (1-7-7 / 7-7-7 endgame).',
      },
    },
    squadLoadout: {
      frames: ['Volt', 'Trinity / Wisp', 'Harrow', 'Chroma'],
      weapons: ['Rubico Prime (Radiation)', 'Zenith', 'Laetum', 'Vastilok'],
      note: {
        zh: '速刷組隊：Volt 負責主輸破盾與打關節、Trinity/Wisp 顧誘餌與補血、Harrow 4 技擋全場磁力波並給暴率。',
        en: 'Meta Squad: Volt DPS/Shields, Trinity/Wisp for Lures, Harrow Covenant for magnetic waves + crit buff.',
      },
    },
    phases: [
      {
        title: { zh: 'Phase 1：抓誘餌與充能（Charge Lures）', en: 'Phase 1: Grab & Charge Eidolon Lures' },
        summary: { zh: '抓足夠數量的藍色誘餌並擊殺轟擊使（Vomvalyst）使其變藍。', en: 'Hack Lures and charge them with Vomvalyst orbs until they glow blue.' },
        tips: [
          { zh: '兆力使需 2 個滿充誘餌；巨力使與水力使各需 3 個滿充誘餌。', en: 'Requires 2 charged lures for Teralyst, 3 each for Gantulyst & Hydrolyst.' },
          { zh: '只需先充好 1 個藍誘餌即可先開打第一關節避免 Boss 傳走，其餘可邊打邊充。', en: '1 charged lure is enough to anchor the Eidolon during limb breaks; finish charging the rest during the fight.' },
        ],
      },
      {
        title: { zh: 'Phase 2：指揮官破紫盾 & 破關節（Shield & Limbs）', en: 'Phase 2: Amp Shield Break & Limb Shots' },
        summary: { zh: '切指揮官穿過 Volt 電盾用 1-7-7 / 7-7-7 破紫條，再切戰甲用輻射狙擊打亮紅的關節。', en: 'Break purple shields with Operator Amp through Volt Shield, then shoot glowing limbs with Radiation.' },
        tips: [
          { zh: '近戰裝備「驅魔之刃」或帶「碎裂衝擊」的槍刃（Vastilok）輕砍 2-3 下可削掉約 95% 護甲（留一點黃血保持輻射克制）。', en: 'Strip ~95% armor with Shattering Impact Vastilok (keep a sliver of yellow armor so Radiation keeps its bonus!).' },
          { zh: '關節破後 Boss 會釋放範圍磁力波（消耗所有能量）：切指揮官按 Ctrl 潛入虛空模式可完全免疫！', en: 'Enter Operator Void Mode (crouch) during the magnetic energy spike to dodge energy drain completely.' },
        ],
      },
      {
        title: { zh: 'Phase 3：倒地小怪回復 & 最終捕獲（Final Cap）', en: 'Phase 3: Healing Phase & Capture' },
        summary: { zh: '全關節破壞後迅速清理衝過來的轟擊使，接著對本體（頭/身）開火收尾。', en: 'Clear incoming Vomvalysts during the downed state, then finish the main health bar.' },
        tips: [
          { zh: '確認身邊所需的 2 或 3 個誘餌都已亮「藍燈」並發出光束連住 Boss，才代表捕獲（Capture）而非擊殺（Kill）！', en: 'Confirm all required Lures are glowing blue and tethered before finishing the kill shot.' },
          { zh: '將產出的「閃耀夜靈碎片」帶去湖中小祭壇放入，依序召喚下一隻巨力使與水力使。', en: 'Insert the Brilliant/Radiant Eidolon Shard at the lake shrine to summon the next Eidolon.' },
        ],
      },
    ],
    recruitText: {
      zh: '平野三傻團（隨緣/3x3）缺 奶媽/Volt/主教 自備誘餌或打手',
      en: 'H [Eidolon Trio] 3x3 LF Volt / Trinity / Harrow',
    },
  },
  {
    id: 'profit-taker',
    name: { zh: '利潤收割者圓蛛（大蜘蛛）', en: 'Profit-Taker Orb' },
    aliases: ['大蜘蛛', '利潤收割者', 'profit taker', 'pt', '刷錢', '金星王'],
    location: { zh: '金星・奧布山谷（需索拉里斯聯盟聲望 5 級「老朋友」）', en: 'Venus · Orb Vallis (Requires Solaris United Rank 5)' },
    worldstateHook: 'vallisCycle',
    weaknesses: ['All 13 Elements (Rotating)'],
    mechanicsBadge: {
      zh: '每 5 秒/換屬性護盾輪替 ＋ 空戰重武器（Archgun）破裝甲腳與本體',
      en: 'Rotating Elemental Shields + Archgun Deployer for Armor Legs & Core',
    },
    starterLoadout: {
      frames: ['Revenant', 'Rhino', 'Chroma'],
      weapons: ['Zenith (Primary)', 'Tenet Detron / Kuva Nukor', 'Exodia Contagion Zaw', 'Mausolon (Archgun)'],
      note: {
        zh: '開荒最重要是「不死 + 湊齊多元素覆蓋率」：主/副/近戰與指揮官增幅器（4 技換屬性或打一下護盾）盡量涵蓋不同複合元素。',
        en: 'Focus on survivability and covering as many distinct elements as possible across Primary, Secondary, Melee, and Amp.',
      },
    },
    squadLoadout: {
      frames: ['Chroma (Credits)', 'Volt (Speedrun)', 'Mirage', 'Wisp'],
      weapons: ['Zenith (Alt-fire Pylon)', 'Tenet Cycron / Epitaph', 'Contagion Zaw', 'Velocitus / Mausolon'],
      note: {
        zh: '速刷標準配置：Zenith 半自動穿透光碟穿牆打爆塔柱；結算前於大蜘蛛腳邊放 Chroma 4 技讓掉落現金翻倍（12.5萬 -> 25萬起跳）。',
        en: 'Speedrun: Zenith alt-fire punches through walls to destroy pylons; cast Chroma Effigy on death for 2x Credits.',
      },
    },
    phases: [
      {
        title: { zh: 'Phase 1：打破額頭輪替元素護盾', en: 'Phase 1: Break Rotating Elemental Shield' },
        summary: { zh: '觀察圓蛛額頭投影出的元素圖示，用對應元素武器射擊；不想要的屬性可用指揮官打一下強制切下一個元素。', en: 'Match the projected element icon on its forehead; shoot with Operator Amp to cycle away from missing elements.' },
        tips: [
          { zh: '指揮官每次攻擊護盾會強制輪替屬性（有約 5 秒冷卻），所以就算武器只有 4-5 種元素也能穩打！', en: 'Void/Amp damage forces the shield element to cycle (~5s cooldown), so you never get stuck.' },
        ],
      },
      {
        title: { zh: 'Phase 2：空戰重武器打斷四條腿與本體', en: 'Phase 2: Archgun Legs & Body' },
        summary: { zh: '護盾歸零後裝備欄召喚 Archgun（Mausolon / Corvas / Velocitus 配輻射），打爆 4 條腿後射本體。', en: 'Summon your Archgun (modded for Radiation) to destroy all 4 legs, then shoot the main hull.' },
        tips: [
          { zh: '大蜘蛛本體與腿部弱「輻射」傷害；記得帶上「頂天立地 Prime」防擊倒，否則會被無限震飛。', en: 'Knockdown immunity (Primed Sure Footed or Mesmer Skin/Iron Skin) is essential to avoid constant staggers.' },
        ],
      },
      {
        title: { zh: 'Phase 3：摧毀防護塔（Pylons）與最終收尾', en: 'Phase 3: Destroy Shield Pylons & Finish' },
        summary: { zh: '半血後圓蛛會射出 4 根防護塔柱進入無敵，飛進藍色護盾罩內打爆塔柱（或用 Zenith 穿牆遠距點掉）。', en: 'Enter the blue domes to break the 4/6 shield pylons (or snipe through walls with Zenith).' },
        tips: [
          { zh: '大蜘蛛爆炸開始倒數 5 秒時，跑到牠屁股／腳邊施放 Chroma 4 技並切回指揮官等待掉錢！', en: 'Drop Chroma Effigy right under its rear legs during the final explosion countdown to double Credit drops.' },
        ],
      },
    ],
    recruitText: {
      zh: '金星大蜘蛛刷錢連刷（Chroma/Volt）缺輸出或補位',
      en: 'H [Profit-Taker Orb] Speedrun / Credit Farm',
    },
  },
  {
    id: 'exploiter-orb',
    name: { zh: '剝削者圓蛛（小蜘蛛）', en: 'Exploiter Orb' },
    aliases: ['小蜘蛛', '剝削者', 'exploiter', '熱美亞', 'hildryn', '藍晶'],
    location: { zh: '金星・12 號甲板（需消耗 1 罐稀釋熱美亞開啟入口）', en: 'Venus · Deck 12 (Requires 1 Diluted Thermia)' },
    worldstateHook: 'vallisCycle',
    weaknesses: ['Any High Crit Weapon (Mechanic Boss)'],
    mechanicsBadge: {
      zh: '機制型 Boss：丟擲冷卻劑罐升溫過熱 → 手撕散熱口（無需高配裝備）',
      en: 'Mechanic Boss: Throw Thermia Canisters to Overheat -> Rip Vents (No Gear Check)',
    },
    starterLoadout: {
      frames: ['Rhino', 'Wukong', 'Nezha'],
      weapons: ['任何高單發步槍／霰彈', 'Any High-Damage Primary'],
      note: {
        zh: '全遊戲對新手最友善的大 Boss！極少裝備壓力，還能同時掉大量山谷稀有礦物、藍晶與 Hildryn 戰甲部件。',
        en: 'Super beginner-friendly! Drops tons of Vallis rare gems, Lazulite Toroids, and Hildryn blueprints.',
      },
    },
    squadLoadout: {
      frames: ['Volt', 'Nova', 'Titania', 'Wisp'],
      weapons: ['Rubico Prime / Burston Prime', 'Epitaph'],
      note: {
        zh: '組隊只需 1-2 人專職收集冷卻蜘蛛罐往圓蛛身上丟即可大幅縮短第二階段升溫時間。',
        en: 'Teammates pre-stockpile coolant canisters to rapidly push heat gauge to 100%.',
      },
    },
    phases: [
      {
        title: { zh: 'Phase 1：甲板室內打爆 4 個結冰散熱口', en: 'Phase 1: Deck 12 Frozen Vents' },
        summary: { zh: '先打爆左上方 1 個散熱口，接著等她爬牆時拿起地面橘色「熱美亞罐」射向結冰部位解凍再打爆。', en: 'Destroy the exposed vent, then throw orange Thermia canisters at frozen vents to melt the ice.' },
        tips: [
          { zh: '射爆空中拿著罐子時可觸發大範圍熔冰；打完 4 個後跟隨她出門進入奧布山谷地面。', en: 'Shoot thrown canisters mid-air for splash damage; exit Deck 12 after all 4 vents break.' },
        ],
      },
      {
        title: { zh: 'Phase 2：奧布山谷室外過熱手撕三連段', en: 'Phase 2: Surface Overheat & Vent Rip' },
        summary: { zh: '擊殺小蜘蛛（Coolant Raknoids）搶走藍色罐子丟到橘色裂縫充能成紅罐，再丟到圓蛛身上讓她過熱！', en: 'Kill Coolant Raknoids, dip blue canisters into orange fissures, and throw red Thermia at the Orb.' },
        tips: [
          { zh: '注意不能讓小蜘蛛靠近圓蛛幫她降溫！熱量表到達 100% 時接近圓蛛按 X 互動手撕零件並補槍，重複 3 次即可擊殺。', en: 'Prevent Coolant Raknoids from cooling her down; press Interact when heat hits 100% (repeat 3x).' },
        ],
      },
    ],
    recruitText: {
      zh: '金星 12 號甲板 剝削者圓蛛（小蜘蛛）刷 Hildryn/礦石 有熱美亞',
      en: 'H [Exploiter Orb] Deck 12 Farm (Have Thermia)',
    },
  },
  {
    id: 'archon-hunt',
    name: { zh: '執政官獵殺（Nira / Amar / Boreal）', en: 'Archon Hunt (Nira / Amar / Boreal)' },
    aliases: ['執政官', 'archon', '源力石', 'tau', '蛇女', '狼', '貓頭鷹'],
    location: { zh: '星圖每週輪替（需完成《破障者 Veilbreaker》）', en: 'Weekly Rotation (Requires Veilbreaker Quest)' },
    worldstateHook: 'archonHunt',
    weaknesses: ['Radiation', 'Viral', 'Electricity'],
    mechanicsBadge: {
      zh: '傷害衰減（Damage Attenuation）極高 ＋ 無法使用自救復甦（需隊友拉）',
      en: 'Heavy Damage Attenuation + No Self-Revive (Last Gasp / Ally Revive Only)',
    },
    starterLoadout: {
      frames: ['Revenant (Mesmer Skin)', 'Wisp', 'Rhino'],
      weapons: ['Felarx (靈化進化不爆擊巨傷)', 'Phenmor', 'Laetum', 'Kuva Hek'],
      note: {
        zh: '死亡後無法按 X 復活！開荒極力推薦帶 Revenant（永遠無敵不會倒）＋ 靈化武器（Phenmor/Laetum/Felarx），穩定單刷過關。',
        en: 'No self-revives! Revenant + Incarnon weapons (Felarx/Laetum/Phenmor) make solo runs virtually unkillable.',
      },
    },
    squadLoadout: {
      frames: ['Revenant (Mesmer Shield)', 'Volt', 'Roar Saryn / Mirage', 'Wisp'],
      weapons: ['Kuva Hek (一發流)', 'Felarx', 'Burston Incarnon', 'Laetum'],
      note: {
        zh: '多數流派仰賴高多重射擊、獨立增傷（Roar/Xata/Eclipse）與「精準爆頭／弱點」來繞過或壓縮傷害衰減計算。',
        en: 'High multishot + faction/Roar buffs + weakpoint hits burst cleanly through Damage Attenuation.',
      },
    },
    phases: [
      {
        title: { zh: 'Phase 1：前兩關突擊與最終刺殺階段一', en: 'Phase 1: Prelim Missions & Boss Stage 1' },
        summary: { zh: '執政官共三關：前兩關為鋼韌等級一般任務，第三關刺殺必須先打掉半血。', en: 'Clear two Steel Path-tier missions, then bring the Archon to 50% HP in Mission 3.' },
        tips: [
          { zh: '被擊倒只能靠指揮官「最後喘息（Last Gasp）」殺怪自救或由隊友救起，務必裝上「執政官不死／防護」手段。', en: 'Bring Unairu Last Gasp or Revenant Mesmer Shield so you never fail the mission from bleedouts.' },
        ],
      },
      {
        title: { zh: 'Phase 2：執事無敵罩破除（Deacons）', en: 'Phase 2: Break Invulnerability Dome' },
        summary: { zh: '半血後執政官會逃跑並開啟護罩召喚執事（Deacons），跟隨指標打爆 2 隻執事取回面紗破除無敵。', en: 'Follow objective markers, defeat the two Deacons, and carry their Veilbreaker energy back to the Archon.' },
        tips: [
          { zh: '各執政官特殊招式：Boreal 藍色防空罩可用指揮官虛空彈射直接穿進去；Nira 凝視石化時轉頭背對她；Amar 召喚分身時從旁邊找真正拿武器或發光本體打斷。', en: 'Void Sling inside Boreal dome; look away from Nira gaze; spot real Amar among clones.' },
        ],
      },
    ],
    recruitText: {
      zh: '每週執政官獵殺 三連打（Revenant穩過）缺輸出/補位',
      en: 'H Weekly [Archon Hunt] Full Run LF DPS/Support',
    },
  },
  {
    id: 'void-angel',
    name: { zh: '虛空天使（Ravenous Void Angel）', en: 'Void Angel (Zariman)' },
    aliases: ['天使', '虛空天使', 'angel', '羽翎', '扎日曼'],
    location: { zh: '扎日曼號全地圖（靜止雕像互動喚醒）', en: 'Zariman Ten Zero (Dormant Statues)' },
    weaknesses: ['Radiation', 'Viral'],
    mechanicsBadge: {
      zh: '兩管血切換：戰甲打倒本體 → 指揮官進虛空球擊殺靈體 + 撞破金球防回血',
      en: 'Warframe HP Bar -> Operator Void Realm Phase -> Break Golden Orbs',
    },
    starterLoadout: {
      frames: ['Revenant', 'Mesa', 'Wukong'],
      weapons: ['Laetum', 'Nataruk', 'Madurai 專精 1 技增傷'],
      note: {
        zh: '核心難點在「進球後的指揮官輸出」！務必點出 Madurai 專精的「虛空重擊（Void Strike）」與製作 1-7-7 / 7-7-7 增幅器。',
        en: 'The real DPS check is the Operator Void phase: Madurai Void Strike + 1-7-7/7-7-7 Amp deletes the Angel in 2 seconds.',
      },
    },
    squadLoadout: {
      frames: ['Volt', 'Wisp', 'Saryn'],
      weapons: ['Laetum', 'Felarx', 'Torid Incarnon'],
      note: {
        zh: '切 Madurai 1 技 + 虛空彈射撞破靈體發出的環繞金球（避免天使回血並進入暈眩），幾槍即可收工。',
        en: 'Activate Madurai Void Strike, Void Sling through rotating golden orbs to stun, and burst the Angel.',
      },
    },
    phases: [
      {
        title: { zh: 'Phase 1：喚醒與破壞第一條血量', en: 'Phase 1: Awaken & Burn Warframe Phase' },
        summary: { zh: '對準天使頭部弱點開火打空第一條血量後，天使會原地開出一顆黑色虛空傳送球。', en: 'Aim for the Angel head weakpoint; once depleted, enter the black Void portal orb.' },
        tips: [
          { zh: '避免踩到天使在地面放的紅色／黑色尖刺池，會造成戰甲持續高傷。', en: 'Avoid standing in Void spike pools on the ground.' },
        ],
      },
      {
        title: { zh: 'Phase 2：指揮官虛空界破金球擊殺', en: 'Phase 2: Operator Void Realm & Golden Orbs' },
        summary: { zh: '進球後強制切換指揮官，天使開無敵時繞著她飛 3 顆金色球，立刻按「空白鍵虛空彈射」撞破它們解除無敵。', en: 'Inside the Void realm, Void Sling directly through the orbiting golden orbs to strip her shield.' },
        tips: [
          { zh: '進入前先按下 Madurai 1 技，破盾後直接開火可在 2 秒內結束第二條血（共需重複 2 輪）。', en: 'Pop Madurai Void Strike right before shooting; repeat across both health bars to drop a Pinion.' },
        ],
      },
    ],
    recruitText: {
      zh: '扎日曼賞金順打虛空天使（有 M 專可秒殺）',
      en: 'H Zariman Bounty + [Void Angel] Pinion Farm',
    },
  },
  {
    id: 'fragmented-one',
    name: { zh: '低語者：碎片君主（The Fragmented）', en: 'The Fragmented (Suze / Zelator / One)' },
    aliases: ['碎片', '火衛二實驗室', 'murmur', '低語者', '60眼', '六十眼'],
    location: { zh: '火衛二・阿爾布雷希特實驗室 Effervo 刺殺', en: 'Deimos · Effervo (Albrecht Laboratories)' },
    weaknesses: ['Radiation', 'Electricity'],
    mechanicsBadge: {
      zh: '全場先收集 30 個共鳴之眼（隱藏版 60 眼可拿專屬裝飾）＋ 高強度輻射輸出',
      en: 'Collect 30 Eyes (or 60 for secret hard mode) -> Radiation + Attenuation Fight',
    },
    starterLoadout: {
      frames: ['Dante', 'Revenant', 'Wisp'],
      weapons: ['Torid Incarnon', 'Burston Incarnon', 'Laetum'],
      note: {
        zh: '普通 30 眼非常親民，收集眼珠時用玻璃掃描儀找空中發亮紅/白點即可；戰甲推薦 Dante 給全隊超宏防護極度安逸。',
        en: 'Standard 30-eye version is smooth with Dante Overguard or Revenant Mesmer Skin.',
      },
    },
    squadLoadout: {
      frames: ['Dante', 'Hildryn / Styanax', 'Wisp', 'Jade'],
      weapons: ['Latron / Burston Incarnon (Radiation)', 'Dual Toxocyst Incarnon'],
      note: {
        zh: '若挑戰鋼韌 60 眼隱藏頭目「The Fragmented One」，Boss 會頻繁消狀態（Nullify），請改靠「雙滾防護 + 盾門（Shield Gating）」與 Vazarin 保護無敵！',
        en: '60-Eye Secret Boss nullifies abilities—rely on Shield Gating, Rolling Guard, and Vazarin Protective Sling.',
      },
    },
    phases: [
      {
        title: { zh: 'Phase 1：尋找玻璃之眼啟動召喚（30 眼）', en: 'Phase 1: Gather 30 Atrophied Eyes' },
        summary: { zh: '在各房間啟動「玻璃儀器」於掃描圈內找出所有浮空的眼球，湊滿 30 個後前往競技場中心點。', en: 'Activate Vitreum scanners in rooms and pass through floating eyes until 30 are collected.' },
        tips: [
          { zh: '若想挑戰隱藏「60 眼（僅限鋼韌）」，必須在湊滿 30 眼後繼續掃描湊滿 60 個再進入王房。', en: 'For the secret 60-eye challenge, keep scanning until 60/30 before entering the boss arena.' },
        ],
      },
      {
        title: { zh: 'Phase 2：閃避觸手與輻射貫穿輸出', en: 'Phase 2: Dodge Void Beams & Burn Phase' },
        summary: { zh: 'Boss 具備三種隨機型態（巨手／雙頭／圓環），射擊發亮中心核，地面紅光警告時保持二段跳閃避消Buff衝擊。', en: 'Shoot the glowing core with Radiation/Electricity and stay airborne to dodge nullifying floor slams.' },
        tips: [
          { zh: '推薦配輻射＋電擊（觸發電圈）或直接用靈化機槍持續射擊中心弱點。', en: 'Stay mobile in mid-air during slam telegraphs to avoid losing active abilities.' },
        ],
      },
    ],
    recruitText: {
      zh: '火衛二 Effervo 碎片君主（30眼速刷 / 60眼挑戰）缺支援',
      en: 'H Albrecht Labs Effervo [The Fragmented] (30 / 60 Eyes)',
    },
  },
  {
    id: 'ropalolyst',
    name: { zh: '鷂型使（Ropalolyst / 木星大鳥）', en: 'The Ropalolyst' },
    aliases: ['木星鳥', '大鳥', 'ropalolyst', 'wisp材料', '汞合金'],
    location: { zh: '木星（需完成《犧牲 The Sacrifice》主線）', en: 'Jupiter (Requires The Sacrifice Quest)' },
    weaknesses: ['Radiation', 'Corrosive'],
    mechanicsBadge: {
      zh: '指揮官破盾 → 騎乘撞電塔（3 次）→ 打背上散熱器並開火巨砲',
      en: 'Amp Shield -> Ride into Capacitor -> Break Synovia -> Fire Center Laser',
    },
    starterLoadout: {
      frames: ['Wukong', 'Titania', 'Revenant'],
      weapons: ['Rubico / Hek', 'Laetum', 'Nataruk'],
      note: {
        zh: 'Wukong 2 技筋斗雲或 Titania 飛行可以輕鬆跨過高空電網繩索，大幅降低掉下懸崖消Buff的挫折感。',
        en: 'Wukong Cloud Walker or Titania Razorwing trivializes the gap-crossing parkour and laser sweeps.',
      },
    },
    squadLoadout: {
      frames: ['Volt', 'Wukong', 'Wisp'],
      weapons: ['Rubico Prime (Radiation)', 'Mausolon / Laetum'],
      note: {
        zh: '注意：進戰鬥前一定要讓 Boss 先用紫電光束射「還沒充能的電塔」，才騎上去撞它！',
        en: 'Bait Ropalolyst purple laser onto an uncharged capacitor tower BEFORE grabbing and riding it into the tower!',
      },
    },
    phases: [
      {
        title: { zh: 'Phase 1：充能電塔與指揮官破盾', en: 'Phase 1: Charge Tower & Amp Shield' },
        summary: { zh: '站在電塔旁誘使大鳥對塔發射雷射（電塔發光充能），同時用指揮官射爆大鳥紫條護盾。', en: 'Stand near a capacitor so its beam charges the tower, while stripping its shield with your Amp.' },
        tips: [
          { zh: '護盾歸零後靠近大鳥並按 X（互動鍵）騎上去，方向鍵控制直接撞向已經充好電發光的電塔！', en: 'Grab the Ropalolyst once shields drop and steer it directly into the charged tower.' },
        ],
      },
      {
        title: { zh: 'Phase 2：破壞背上反應節點 & 按下中央雷射', en: 'Phase 2: Break Synovia & Trigger Arena Beam' },
        summary: { zh: '撞塔後迅速打爆背上發亮突觸（Synovia），大鳥倒地時跑到中央平台按下按鈕釋放巨型雷射轟擊！重複三座塔即可。', en: 'Shoot a glowing Synovia on its back, then rush the center console to fire the terrain laser (repeat 3x).' },
        tips: [
          { zh: '最後第 3 輪記得先打掉本體剩餘血條再按一次中央雷射才算徹底擊殺（若沒即時按按鈕她會稍微回血）。', en: 'On the 3rd cycle, drain its final HP bar and hit the console immediately before it regenerates.' },
        ],
      },
    ],
    recruitText: {
      zh: '木星刷 Wisp 戰甲部件（Ropalolyst 大鳥）帶人速刷',
      en: 'H Jupiter [Ropalolyst] Wisp Farm',
    },
  },
  {
    id: 'lephantis',
    name: { zh: '巨獸 Lephantis（瘟疫使者）', en: 'Lephantis' },
    aliases: ['三頭龍', '火衛二王', 'lephantis', '神經元', 'nekros材料'],
    location: { zh: '火衛二・Magnacidium（掉落 Nekros 藍圖＋神經元＋電池）', en: 'Deimos · Magnacidium (Drops Nekros & Neurodes/Cells)' },
    weaknesses: ['Slash', 'Heat'],
    mechanicsBadge: {
      zh: '低傷害上限機制（高射速／高彈片數散彈槍最克制）＋ 等候張嘴露弱點',
      en: 'Per-Hit Damage Cap (High Fire-Rate / High Pellet Shotguns Excel)',
    },
    starterLoadout: {
      frames: ['Nova (減速Slowva)', 'Rhino', 'Titania'],
      weapons: ['Pyrana / Pyrana Prime', 'Boar / Hek', 'Titania Dex Pixia'],
      note: {
        zh: '因有單發傷害上限，狙擊槍反而慢！改用高射速手槍（如 Titania 雙槍）或高彈片數霰彈槍（Hek / Boar）最快！',
        en: 'Avoid slow snipers due to per-shot damage cap; Titania Dex Pixia or rapid-fire shotguns shred each head!',
      },
    },
    squadLoadout: {
      frames: ['Titania', 'Volt', 'Nova (勿過度減速以免張嘴變慢)'],
      weapons: ['Titania Dex Pixia (Slash/Heat)', 'Kuva Kohm', 'Burston Incarnon'],
      note: {
        zh: '提示：帶 Nova 降速需適中，否則頭張開動畫也會變慢！',
        en: 'Tip: Moderate Nova slow (or speed) prevents waiting ages for the heads to open their weakpoints.',
      },
    },
    phases: [
      {
        title: { zh: 'Phase 1：地下室各個擊破三顆感染者頭顱', en: 'Phase 1: Three Heads Underground' },
        summary: { zh: '三顆頭分別輪流鑽出地面並張開粉紅色弱點（胸口／嘴部），僅在張開期間受到傷害。', en: 'Wait for each of the 3 heads to open its glowing pink mouth/weakpoint before firing.' },
        tips: [
          { zh: '每打爆一顆頭就立即掉一包戰利品（高機率出電池或神經元）。', en: 'Each head rolls loot independently upon destruction.' },
        ],
      },
      {
        title: { zh: 'Phase 2：地板塌陷二階段合體本體', en: 'Phase 2: Arena Collapse & Combined Body' },
        summary: { zh: '三顆頭全破後地板坍塌進入下層，三顆頭同時出現於同一個巨大身軀上，依序等張口後集火擊殺。', en: 'Floor collapses into the lower arena; repeat weakpoint bursts on all three attached heads.' },
        tips: [
          { zh: 'Nova 4 技或 Rhino 吼叫增傷配合 Titania 4 技可在一輪張口內直接收掉一顆頭。', en: 'Use Roar or high-fire-rate Heat/Slash beams to melt each head in one opening.' },
        ],
      },
    ],
    recruitText: {
      zh: '火衛二刺殺 Lephantis 刷 Nekros 部件／神經元',
      en: 'H Deimos [Lephantis] Nekros & Neurodes Farm',
    },
  },
  {
    id: 'jackal',
    name: { zh: '豺狼（The Jackal）', en: 'The Jackal (Fossa)' },
    aliases: ['豺狼', 'jackal', 'rhino材料', '金星刺殺'],
    location: { zh: '金星・Fossa（開荒必刷 Rhino 戰甲）', en: 'Venus · Fossa (Starter Rhino Farm)' },
    weaknesses: ['Magnetic', 'Electricity'],
    mechanicsBadge: {
      zh: '打腿倒地 → 衝過去用滅骸之刃（Parazon）處決 4 次！',
      en: 'Shoot Any Leg -> Parazon Mercy Finisher (4 Phases)',
    },
    starterLoadout: {
      frames: ['Excalibur', 'Volt', 'Mag'],
      weapons: ['任何配電擊／磁力的步槍或霰彈', 'Any Magnetic/Electricity Primary'],
      note: {
        zh: '新手第一隻遇到的機制王！記得打完腿倒地後一定要「走近按 X 用滅骸之刃刺下去」，不然它會無限回滿腿血！',
        en: 'Remember to run in and press Interact (X) for the Parazon finisher every time a leg breaks!',
      },
    },
    squadLoadout: {
      frames: ['Wukong', 'Volt', 'Mesa'],
      weapons: ['Tenet Cycron', 'Torid', 'Nataruk'],
      note: {
        zh: '鋼韌巡迴或開荒刷 Rhino 時，旋轉雷射牆只要跟隨安全扇區順時針跑或跳到高處柱子即可完全躲過。',
        en: 'Run clockwise between the rotating laser walls or void-sling/wall-latch above them during air phase.',
      },
    },
    phases: [
      {
        title: { zh: 'Phase 1：打破一條腿後使用滅骸之刃', en: 'Phase 1: Break Leg & Parazon Mercy' },
        summary: { zh: '集火四條腿中任意一條使其倒地，出現紅色滅骸之刃標誌時衝上前按 X 處決（共 4 輪）。', en: 'Deplete any leg HP bar, then run up and press X for a Parazon Finisher (4 cycles total).' },
        tips: [
          { zh: '處決完前 3 輪後，豺狼會飛到空中放出旋轉雷射牆，此時請跟隨無雷射的縫隙走動，落地後立刻再打下一條腿。', en: 'Follow the gaps in the rotating laser walls while it hovers; wait for the shockwave before rushing in.' },
        ],
      },
    ],
    recruitText: {
      zh: '金星 Fossa 刷 Rhino 部件 帶新手速通',
      en: 'H Venus Fossa [Jackal] Rhino Farm',
    },
  },
  {
    id: 'zealoid-prelate',
    name: { zh: '狂熱主教（Zealoid Prelate）', en: 'Zealoid Prelate' },
    aliases: ['狂熱主教', '火衛二', '鋼韌最硬王', '燈籠王'],
    location: { zh: '火衛二・Exa / Emissary Derelict（鋼韌高難注意）', en: 'Deimos · Exa (Infested Assassinate)' },
    weaknesses: ['Slash', 'Heat'],
    mechanicsBadge: {
      zh: '必須擊殺拿燈籠的小怪取得「阿洛斯明燈（Arlo Flame）」才能破除 Boss 無敵並防止吸血！',
      en: 'Kill Lantern Carriers for Arlo Flame to strip invulnerability & prevent healing',
    },
    starterLoadout: {
      frames: ['Revenant (1 技奴僕或 Reave)', 'Rhino', 'Octavia'],
      weapons: ['Nataruk', 'Cedo', 'Glaive Prime'],
      note: {
        zh: '普通難度用高傷武器即可；鋼韌難度血量極厚，建議組隊一人專門拿燈籠、或用 Revenant 1 技控住或 Banshee 聲納十倍增傷。',
        en: 'On Steel Path, bring Revenant + Banshee/Armor Strip or a dedicated lantern runner so the boss never heals.',
      },
    },
    squadLoadout: {
      frames: ['Revenant', 'Banshee (Sonar)', 'Wisp', 'Volt'],
      weapons: ['Torid Incarnon', 'Burston Incarnon', 'Laetum'],
      note: {
        zh: '燈籠光圈範圍隨殺怪維持！不要把燈籠拿太遠，確保主輸出手跟 Boss 都在光圈內。',
        en: 'Keep the Arlo Flame carrier close to the Prelate and kill mobs to keep the lantern radius wide.',
      },
    },
    phases: [
      {
        title: { zh: 'Phase 1：擊殺狂熱聖職者拿燈籠照亮 Boss', en: 'Phase 1: Grab Arlo Flame to Damage Boss' },
        summary: { zh: 'Boss 無敵時尋找地圖標記的狂熱者，殺死後撿起「明燈」，靠近 Boss 使其進入光圈即可造成傷害。', en: 'Kill the marked Zealoid Bastion, pick up the lantern, and stand near the Prelate to remove invulnerability.' },
        tips: [
          { zh: '燈籠光圈隨時間縮小，持燈籠者必須持續順手清旁邊小怪來替燈籠「續命充能」。', en: 'Kill nearby Infested while holding the lantern to recharge its light radius.' },
        ],
      },
      {
        title: { zh: 'Phase 2：打斷連線吸血階段', en: 'Phase 2: Interrupt Tether Healing' },
        summary: { zh: 'Boss 血條鎖血傳走並拉出綠色觸手吸小怪血時，立刻衝過去把連線目標或周邊小怪清光！', en: 'When the Prelate tethers to enemies to heal, rush and wipe out the tethered targets immediately.' },
        tips: [
          { zh: '鋼韌之道下若讓他吸滿兩次幾乎重打，務必準備大範圍清怪武器（如 Torid 或 Glaive）。', en: 'Clear tethered Infested fast with AoE weapons so he cannot undo your progress.' },
        ],
      },
    ],
    recruitText: {
      zh: '火衛二 狂熱主教（普通/鋼韌開圖）求帶或互助',
      en: 'H Deimos [Zealoid Prelate] (Normal/Steel Path) Clear',
    },
  },
  {
    id: 'deep-archimedea',
    name: { zh: '深層科研 / 時間科研（EDA & ETA）', en: 'Deep & Temporal Archimedea (EDA / ETA)' },
    aliases: ['科研', '深層科研', '時間科研', 'eda', 'eta', '淨化室', '1999科研', '源力石'],
    location: { zh: '火衛二・聖所（Necralisk 洛德）＆ 1999 霍瓦尼亞商場（Kaya）', en: 'Deimos Sanctum (Loid) & 1999 Höllvania Mall (Kaya)' },
    weaknesses: ['Radiation', 'Electricity', 'Corrosive'],
    mechanicsBadge: {
      zh: '每週鎖定裝備池＋四大個人減益（全選 8/8 拿最高階獎勵）＋ 禁止自我復甦且倒地死亡懲罰極重！',
      en: 'Weekly Restricted Gear + 4 Personal Modifiers (Full Rewards at 34/37 Research Points) + No Self-Revive',
    },
    starterLoadout: {
      frames: ['Dante (外掛一位自選不死/支援位)', 'Revenant', 'Wisp'],
      weapons: ['本週指定裝備內最強靈化武', '守護指揮官戰術：Last Gasp + Unairu'],
      note: {
        zh: '【黃金秘訣】全選所有條件拿到最高獎勵前「最後一格（37 分）」通常只是 Vosfor 粉末，因此你可以**放心空出 1 個自由格**換上 Revenant / Dante 或你最強的一把靈化武器來帶飛整個週常！',
        en: 'PRO TIP: The final reward tier (37 pts) is usually just Vosfor! Leave ONE modifier/gear slot open (34 pts) to bring your strongest Carry Frame (Dante/Revenant) or Incarnon weapon!',
      },
    },
    squadLoadout: {
      frames: ['Dante (團隊超宏)', 'Wisp', 'Jade', 'Styanax (集團4技超宏)'],
      weapons: ['Torid / Dual Toxocyst / Laetum', '古紀/空戰重武召喚作為備用輸出'],
      note: {
        zh: '若武器池全部超爛時，記得善用「顯赫武器（Mesa/Dante/Titania/Hildryn）」、或是裝備「重型武器發射器（Archgun）」召喚 Mausolon / Larkspur 直接暴力清場！',
        en: 'When weekly weapon rolls are weak, rely on Exalted Warframe weapons or deploy your Mausolon Archgun!',
      },
    },
    phases: [
      {
        title: { zh: 'Phase 1：個人減益（Personal Modifiers）取捨策略', en: 'Phase 1: Choosing Personal Modifiers Safely' },
        summary: { zh: '四大減益包含「無法用傳識指揮官」、「能量枯竭」、「護盾延遲」、「禁裝備輪盤」，需視關卡小心選擇。', en: 'Evaluate Gear Embargo, Transference Distortion, Powerless, and Energy Exhaustion carefully.' },
        tips: [
          { zh: '如果選了「禁傳識」，千萬別倒地（無法靠最後喘息自救）！若是打刺殺王建議改留「裝備輪盤」或選安全戰甲。', en: 'Avoid Transference Distortion if your frame lacks survivability, since Last Gasp is disabled.' },
          { zh: '裝備「均衡點（Equilibrium）」或「獵人腎上腺素 / 狂暴化」可大幅緩解能量枯竭負面效果。', en: 'Equilibrium + Synth Deconstruct on companion counters Energy Exhaustion cleanly.' },
        ],
      },
      {
        title: { zh: 'Phase 2：連打三關不斷線＋靈魂守護機制', en: 'Phase 2: 3-Mission Gauntlet & Angel Revive' },
        summary: { zh: '一旦玩家徹底死亡將變為鬼魂，必須在 30 秒內全隊擊殺召喚出來的「虛空天使（或指定目標）」才能復活！', en: 'Dead squadmates spawn a Void Angel / Resurrection target that teammates must kill to revive them.' },
        tips: [
          { zh: '「鏡像防禦」與「煉金」關卡務必多撿地圖上的「神秘結晶／元素瓶」維持目標血量與推進速度。', en: 'Prioritize Vosphene glyphs in Mirror Defense and Amphors in Alchemy to keep timers short.' },
        ],
      },
    ],
    recruitText: {
      zh: '本週深層/時間科研（EDA/ETA）34分連打 有不死/補位 徵打手互帶',
      en: 'H Weekly [EDA / ETA] Full Run (Have Carry / Support)',
    },
  },
  {
    id: 'h09-tank',
    name: { zh: 'H-09 艾弗旺戰車（H-09 Efervon Tank）', en: 'H-09 Efervon Tank (Warframe: 1999)' },
    aliases: ['戰車', '1999王', 'h-09', 'apex', '霍瓦尼亞', '雙階段戰車'],
    location: { zh: '1999 霍瓦尼亞・Victory Plaza（普通／鋼韌／隱藏 Apex 挑戰）', en: '1999 Höllvania · Victory Plaza (Normal / SP / Apex)' },
    weaknesses: ['Corrosive', 'Heat'],
    mechanicsBadge: {
      zh: '一階段打爆車身 4 個綠色弱點 + RPG 火箭筒破防 → 二階段戰車變異感染體集火弱點！',
      en: 'Phase 1: Destroy 4 Green Vents + Thermian RPGs -> Phase 2: Techrot Tank Mutation',
    },
    starterLoadout: {
      frames: ['Revenant', 'Dante', 'Zephyr'],
      weapons: ['Torid Incarnon', 'Burston Incarnon', 'Laetum', 'Magistar / Sampotes (重擊破車神武)'],
      note: {
        zh: '地上定期空投的「Thermian RPG（火箭筒）」一發就能炸破戰車全部護甲或直接轟掉大量血量，務必撿起來射戰車！',
        en: 'Always pick up dropped Thermian RPG launchers—one direct RPG shot shatters armored vents and chunks the Tank!',
      },
    },
    squadLoadout: {
      frames: ['Mag (磁力球聚彈)', 'Mirage', 'Wisp', 'Volt'],
      weapons: ['Latron / Burston Incarnon', 'Laetum', 'Magistar Slam (一鎚破盾)'],
      note: {
        zh: '鋼韌隱藏「H-09 Apex」極度會消 Buff 與高傷害！推薦「空戰滯空流（Zephyr / 空中雙滾）」或「盾門流（Shield Gating + Rolling Guard）」應對！',
        en: 'For the secret SP Apex Tank, stay airborne (it nullifies ground slams/auras) and run Shield Gating + Rolling Guard!',
      },
    },
    phases: [
      {
        title: { zh: 'Phase 1：打破 4 個綠色艾弗旺油箱弱點 & 使用 RPG', en: 'Phase 1: Break 4 Weakpoints & Fire RPG' },
        summary: { zh: '擊殺空降兵撿起「Thermian RPG」轟擊戰車解除防禦，再打爆戰車四周 4 個發光綠色油箱進入二階段。', en: 'Grab dropped Thermian RPGs to break armor plating, then pop the 4 glowing green vents around the hull.' },
        tips: [
          { zh: '使用大範圍近戰重震（Slam）或高穿透武器一次能同時打中多個側面油箱，速度極快。', en: 'Heavy Slam attacks or high punch-through weapons can damage multiple vents simultaneously.' },
        ],
      },
      {
        title: { zh: 'Phase 2：科技腐化突變戰車（Techrot Phase）', en: 'Phase 2: Techrot Infested Mutation' },
        summary: { zh: '戰車被 Techrot 寄生復活，地面冒出腐蝕觸手並召喚氣球小怪（優先打爆回血氣球與身上紅色囊泡）。', en: 'Focus glowing Techrot pustules on the mutated hull and destroy healing tendrils/balloons promptly.' },
        tips: [
          { zh: '推薦「磁力＋毒氣」或「腐蝕＋火焰」應對二階段 Techrot 護甲，同時保持二段跳閃避地面衝擊波。', en: 'Use Corrosive + Heat or Gas + Magnetic and stay airborne during floor shockwaves.' },
        ],
      },
    ],
    recruitText: {
      zh: '1999 Victory Plaza H-09 戰車（普通/Apex 挑戰）缺人互助',
      en: 'H 1999 [H-09 Efervon Tank] (Normal / Apex) LF Squad',
    },
  },
]
