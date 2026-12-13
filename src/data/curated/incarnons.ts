import type { BilingualText, IncarnonBonusEffects, IncarnonWeaponProfile } from '../../types/warframe'

export const INCARNON_PROFILES: IncarnonWeaponProfile[] = [
  {
    weaponId: 'torid',
    defaultSelections: { '2': 'torid-e2-mayhem', '3': 'torid-e3-volley', '4': 'torid-e4-edge' },
    tiers: [
      {
        tier: 2,
        label: { zh: '進化 II', en: 'Evo II' },
        options: [
          {
            id: 'torid-e2-mayhem',
            name: { zh: '豐沛混亂 Plentiful Mayhem', en: 'Plentiful Mayhem' },
            desc: { zh: '+14 基礎傷害、+25% 多重射擊、-10% 射速', en: '+14 Base DMG, +25% Multishot, -10% Fire Rate' },
            effects: { flatBaseDamage: 14, multishot: 0.25, fireRate: -0.1 },
          },
          {
            id: 'torid-e2-fusillade',
            name: { zh: '終極齊射 Final Fusillade', en: 'Final Fusillade' },
            desc: { zh: '+12 基礎傷害；末發多重加成', en: '+12 Base DMG; final ammo multishot boost' },
            effects: {
              flatBaseDamage: 12,
              note: { zh: '終極齊射：彈匣最末發獲得額外多重射擊', en: 'Final Fusillade: bonus multishot on final ammo' },
            },
          },
        ],
      },
      {
        tier: 3,
        label: { zh: '進化 III', en: 'Evo III' },
        options: [
          {
            id: 'torid-e3-volley',
            name: { zh: '擴容彈匣 Extended Volley', en: 'Extended Volley' },
            desc: { zh: '+15 彈匣容量（延長雷射續航）', en: '+15 Magazine Capacity' },
            effects: { note: { zh: '靈化進化：+15 彈匣容量提升連射續航', en: 'Incarnon Evo III: +15 Magazine Capacity' } },
          },
          {
            id: 'torid-e3-swift',
            name: { zh: '迅捷投射 Swift Deliverance', en: 'Swift Deliverance' },
            desc: { zh: '+60% 投射物飛行速度', en: '+60% Projectile Speed' },
            effects: { note: { zh: '靈化進化：+60% 投射物速度改善手感', en: 'Incarnon Evo III: +60% Projectile Speed' } },
          },
        ],
      },
      {
        tier: 4,
        label: { zh: '進化 IV', en: 'Evo IV' },
        options: [
          {
            id: 'torid-e4-edge',
            name: { zh: '生還者優勢 Survivor’s Edge', en: "Survivor's Edge" },
            desc: { zh: '+15% 基礎暴擊率、+15% 基礎觸發機率', en: '+15% Base Crit Chance, +15% Base Status Chance' },
            effects: { flatCritChance: 0.15, flatStatusChance: 0.15 },
          },
          {
            id: 'torid-e4-fortune',
            name: { zh: '準將鴻運 Commodore’s Fortune', en: "Commodore's Fortune" },
            desc: { zh: '+27% 基礎暴擊率', en: '+27% Base Crit Chance' },
            effects: { flatCritChance: 0.27 },
          },
          {
            id: 'torid-e4-balance',
            name: { zh: '元素平衡 Elemental Balance', en: 'Elemental Balance' },
            desc: { zh: '+25% 基礎觸發機率', en: '+25% Base Status Chance' },
            effects: { flatStatusChance: 0.25 },
          },
        ],
      },
    ],
  },
  {
    weaponId: 'burston-prime',
    defaultSelections: { '2': 'burston-e2-fortress', '3': 'burston-e3-retaliation', '4': 'burston-e4-valor' },
    tiers: [
      {
        tier: 2,
        label: { zh: '進化 II', en: 'Evo II' },
        options: [
          {
            id: 'burston-e2-fortress',
            name: { zh: '要塞齊射 Fortress Salvo', en: 'Fortress Salvo' },
            desc: { zh: '+46 基礎傷害；護甲≥450 獲得 +4 穿透', en: '+46 Base DMG; +4 Punch Through at 450+ Armor' },
            effects: {
              flatBaseDamage: 46,
              note: { zh: '要塞齊射：高甲戰甲額外 +4 穿透清群', en: 'Fortress Salvo: +4 Punch Through with 450+ Armor' },
            },
          },
          {
            id: 'burston-e2-kinetic',
            name: { zh: '動能交戰 Kinetic Battle', en: 'Kinetic Battle' },
            desc: { zh: '+46 基礎傷害、+20% 射速與後座力控制', en: '+46 Base DMG, +20% Fire Rate' },
            effects: { flatBaseDamage: 46, fireRate: 0.2 },
          },
        ],
      },
      {
        tier: 3,
        label: { zh: '進化 III', en: 'Evo III' },
        options: [
          {
            id: 'burston-e3-retaliation',
            name: { zh: '迅速還擊 Ready Retaliation', en: 'Ready Retaliation' },
            desc: { zh: '+100% 空彈匣裝填速度（轉化更快）', en: '+100% Reload Speed on empty' },
            effects: { reloadSpeed: 1.0 },
          },
          {
            id: 'burston-e3-volley',
            name: { zh: '擴容彈匣 Extended Volley', en: 'Extended Volley' },
            desc: { zh: '+60% 最大彈匣與備彈量', en: '+60% Magazine Capacity' },
            effects: { note: { zh: '靈化進化：彈匣容量 +60%', en: 'Incarnon Evo III: +60% Magazine' } },
          },
        ],
      },
      {
        tier: 4,
        label: { zh: '進化 IV', en: 'Evo IV' },
        options: [
          {
            id: 'burston-e4-valor',
            name: { zh: '絕對勇氣 Absolute Valor', en: 'Absolute Valor' },
            desc: { zh: '+24% 基礎暴擊率', en: '+24% Base Crit Chance' },
            effects: { flatCritChance: 0.24 },
          },
          {
            id: 'burston-e4-fortune',
            name: { zh: '準將平衡 Survivor’s Edge', en: "Survivor's Edge" },
            desc: { zh: '+14% 基礎暴擊率、+14% 基礎觸發機率', en: '+14% Base Crit & +14% Base Status' },
            effects: { flatCritChance: 0.14, flatStatusChance: 0.14 },
          },
        ],
      },
    ],
  },
  {
    weaponId: 'phenmor',
    defaultSelections: {
      '2': 'phenmor-e2-rapid',
      '3': 'phenmor-e3-ready',
      '4': 'phenmor-e4-excess',
      '5': 'phenmor-e5-devouring',
    },
    tiers: [
      {
        tier: 2,
        label: { zh: '進化 II', en: 'Evo II' },
        options: [
          {
            id: 'phenmor-e2-rapid',
            name: { zh: '快速增援 Rapid Reinforcement', en: 'Rapid Reinforcement' },
            desc: { zh: '+60% 裝填速度', en: '+60% Reload Speed' },
            effects: { reloadSpeed: 0.6 },
          },
          {
            id: 'phenmor-e2-guidance',
            name: { zh: '虛空引導 Void’s Guidance', en: "Void's Guidance" },
            desc: { zh: '+50% 精準度與 -50% 後座力', en: '+50% Accuracy & -50% Recoil' },
            effects: { note: { zh: '虛空引導：極大幅降低靈化型態連射散布', en: "Void's Guidance: tight full-auto spread" } },
          },
        ],
      },
      {
        tier: 3,
        label: { zh: '進化 III', en: 'Evo III' },
        options: [
          {
            id: 'phenmor-e3-ready',
            name: { zh: '迅速還擊 Ready Retaliation', en: 'Ready Retaliation' },
            desc: { zh: '+100% 裝填速度', en: '+100% Reload Speed' },
            effects: { reloadSpeed: 1.0 },
          },
          {
            id: 'phenmor-e3-double',
            name: { zh: '雙重連擊 Double-Tap', en: 'Double-Tap' },
            desc: { zh: '命中疊加連發節奏增益', en: 'Hit streak bonus notes' },
            effects: { note: { zh: '雙重連擊：連續命中強化靈化手感', en: 'Double-Tap streak active' } },
          },
        ],
      },
      {
        tier: 4,
        label: { zh: '進化 IV', en: 'Evo IV' },
        options: [
          {
            id: 'phenmor-e4-excess',
            name: { zh: '元素過載 Elemental Excess', en: 'Elemental Excess' },
            desc: { zh: '+20% 基礎觸發機率、-10% 基礎暴擊率（極大化吞噬消耗期望）', en: '+20% Base Status, -10% Base Crit (Devouring synergy)' },
            effects: { flatStatusChance: 0.2, flatCritChance: -0.1 },
          },
          {
            id: 'phenmor-e4-edge',
            name: { zh: '生還者優勢 Survivor’s Edge', en: "Survivor's Edge" },
            desc: { zh: '+10% 基礎暴擊率、+10% 基礎觸發機率', en: '+10% Base Crit, +10% Base Status' },
            effects: { flatCritChance: 0.1, flatStatusChance: 0.1 },
          },
        ],
      },
      {
        tier: 5,
        label: { zh: '進化 V', en: 'Evo V' },
        options: [
          {
            id: 'phenmor-e5-devouring',
            name: { zh: '吞噬消耗 Devouring Attrition', en: 'Devouring Attrition' },
            desc: { zh: '非暴擊命中 50% 機率造成 +2000% 傷害（平均 +1000% 非暴期望倍率）', en: '50% chance on non-crits for +2000% damage (+10x avg)' },
            effects: {
              nonCritDmgMult: 10,
              note: { zh: '吞噬消耗生效：已按 50%×2000% 平均期待倍率 (+10x 非暴) 計入 DPS', en: 'Devouring Attrition: +10x expected non-crit multiplier applied' },
            },
          },
          {
            id: 'phenmor-e5-overwhelming',
            name: { zh: '壓倒消耗 Overwhelming Attrition', en: 'Overwhelming Attrition' },
            desc: { zh: '非暴無異常命中疊加 +400% 傷害（最多 3 層 +1200%）', en: '+400% Damage up to 3 stacks on non-crit/non-status hits' },
            effects: {
              note: { zh: '壓倒消耗：實戰滿 3 層可額外獲得 +1200% 加法傷害', en: 'Overwhelming Attrition: +1200% additive damage at 3 stacks' },
            },
          },
        ],
      },
    ],
  },
  {
    weaponId: 'laetum',
    defaultSelections: {
      '2': 'laetum-e2-wrath',
      '3': 'laetum-e3-rearm',
      '4': 'laetum-e4-excess',
      '5': 'laetum-e5-devouring',
    },
    tiers: [
      {
        tier: 2,
        label: { zh: '進化 II', en: 'Evo II' },
        options: [
          {
            id: 'laetum-e2-wrath',
            name: { zh: '疾速狂怒 Rapid Wrath', en: 'Rapid Wrath' },
            desc: { zh: '+20% 射速（加速靈化連發輸出）', en: '+20% Fire Rate' },
            effects: { fireRate: 0.2 },
          },
          {
            id: 'laetum-e2-feather',
            name: { zh: '輕羽彈道 Featherweight', en: 'Featherweight' },
            desc: { zh: '+60% 投射物速度', en: '+60% Projectile Speed' },
            effects: { note: { zh: '輕羽彈道：+60% 彈速', en: 'Featherweight: +60% Projectile Speed' } },
          },
        ],
      },
      {
        tier: 3,
        label: { zh: '進化 III', en: 'Evo III' },
        options: [
          {
            id: 'laetum-e3-rearm',
            name: { zh: '致命整裝 Lethal Rearmament', en: 'Lethal Rearmament' },
            desc: { zh: '爆頭疊加 +30% 裝填速度（最高 3 層）', en: '+30% Reload Speed on headshot (stacks 3x)' },
            effects: { reloadSpeed: 0.9 },
          },
          {
            id: 'laetum-e3-marksman',
            name: { zh: '神射沉穩 Marksman’s Hand', en: "Marksman's Hand" },
            desc: { zh: '-40% 武器後座力', en: '-40% Recoil' },
            effects: { note: { zh: '神射沉穩：-40% 後座力', en: "Marksman's Hand: -40% Recoil" } },
          },
        ],
      },
      {
        tier: 4,
        label: { zh: '進化 IV', en: 'Evo IV' },
        options: [
          {
            id: 'laetum-e4-excess',
            name: { zh: '元素過載 Elemental Excess', en: 'Elemental Excess' },
            desc: { zh: '+20% 基礎觸發機率、-10% 基礎暴擊率', en: '+20% Base Status, -10% Base Crit' },
            effects: { flatStatusChance: 0.2, flatCritChance: -0.1 },
          },
          {
            id: 'laetum-e4-edge',
            name: { zh: '生還者優勢 Survivor’s Edge', en: "Survivor's Edge" },
            desc: { zh: '+8% 基礎暴擊率、+8% 基礎觸發機率', en: '+8% Base Crit, +8% Base Status' },
            effects: { flatCritChance: 0.08, flatStatusChance: 0.08 },
          },
        ],
      },
      {
        tier: 5,
        label: { zh: '進化 V', en: 'Evo V' },
        options: [
          {
            id: 'laetum-e5-devouring',
            name: { zh: '吞噬消耗 Devouring Attrition', en: 'Devouring Attrition' },
            desc: { zh: '非暴擊 50% 機率 +2000% 傷害（平均 +10x）', en: '50% chance on non-crits for +2000% damage (+10x avg)' },
            effects: {
              nonCritDmgMult: 10,
              note: { zh: '吞噬消耗：已計入平均 +10x 非暴擊期望倍率', en: 'Devouring Attrition: +10x expected non-crit multiplier' },
            },
          },
          {
            id: 'laetum-e5-overwhelming',
            name: { zh: '壓倒消耗 Overwhelming Attrition', en: 'Overwhelming Attrition' },
            desc: { zh: '暴擊裝配用：+400% 加法傷害（最高 3 層）', en: 'Crit build option: +400% damage stacks' },
            effects: { note: { zh: '壓倒消耗：雙暴流可改選此項搭配爆擊率', en: 'Overwhelming Attrition active for crit builds' } },
          },
        ],
      },
    ],
  },
  {
    weaponId: 'felarx',
    defaultSelections: {
      '2': 'felarx-e2-momentum',
      '3': 'felarx-e3-dual',
      '4': 'felarx-e4-excess',
      '5': 'felarx-e5-devouring',
    },
    tiers: [
      {
        tier: 2,
        label: { zh: '進化 II', en: 'Evo II' },
        options: [
          {
            id: 'felarx-e2-momentum',
            name: { zh: '積蓄動能 Mounting Momentum', en: 'Mounting Momentum' },
            desc: { zh: '裝填後獲得 +60% 射速', en: '+60% Fire Rate after reload' },
            effects: { fireRate: 0.6 },
          },
          {
            id: 'felarx-e2-baffle',
            name: { zh: '動能制退 Kinetic Baffle', en: 'Kinetic Baffle' },
            desc: { zh: '-50% 後座力', en: '-50% Recoil' },
            effects: { note: { zh: '動能制退：-50% 後座力', en: 'Kinetic Baffle: -50% Recoil' } },
          },
        ],
      },
      {
        tier: 3,
        label: { zh: '進化 III', en: 'Evo III' },
        options: [
          {
            id: 'felarx-e3-dual',
            name: { zh: '雙重裝填 Dual-Action Chamber', en: 'Dual-Action Chamber' },
            desc: { zh: '+60% 裝填速度（兼收彈回填效果）', en: '+60% Reload Speed' },
            effects: { reloadSpeed: 0.6 },
          },
        ],
      },
      {
        tier: 4,
        label: { zh: '進化 IV', en: 'Evo IV' },
        options: [
          {
            id: 'felarx-e4-excess',
            name: { zh: '元素過載 Elemental Excess', en: 'Elemental Excess' },
            desc: { zh: '+12% 基礎觸發、-10% 基礎暴擊（專精執政官一槍秒殺）', en: '+12% Base Status, -10% Base Crit' },
            effects: { flatStatusChance: 0.12, flatCritChance: -0.1 },
          },
          {
            id: 'felarx-e4-rippling',
            name: { zh: '激盪彈膛 Rippling Chambers', en: 'Rippling Chambers' },
            desc: { zh: '+18% 基礎暴擊率', en: '+18% Base Crit Chance' },
            effects: { flatCritChance: 0.18 },
          },
        ],
      },
      {
        tier: 5,
        label: { zh: '進化 V', en: 'Evo V' },
        options: [
          {
            id: 'felarx-e5-devouring',
            name: { zh: '吞噬消耗 Devouring Attrition', en: 'Devouring Attrition' },
            desc: { zh: '非暴擊 50% 機率 +2000% 傷害（平均 +10x）', en: '50% chance on non-crits for +2000% damage (+10x avg)' },
            effects: {
              nonCritDmgMult: 10,
              note: { zh: '吞噬消耗：Felarx 招牌非暴核彈倍率已計入', en: 'Devouring Attrition: +10x expected non-crit multiplier' },
            },
          },
        ],
      },
    ],
  },
  {
    weaponId: 'dual-toxocyst',
    defaultSelections: { '2': 'tox-e2-frenzy', '3': 'tox-e3-volley', '4': 'tox-e4-fortune' },
    tiers: [
      {
        tier: 2,
        label: { zh: '進化 II', en: 'Evo II' },
        options: [
          {
            id: 'tox-e2-frenzy',
            name: { zh: '狂熱毒素 Fevered Frenzy', en: 'Fevered Frenzy' },
            desc: { zh: '+30 基礎傷害、靈化連鎖額外加成', en: '+30 Base DMG & Frenzy boost' },
            effects: { flatBaseDamage: 30, fireRate: 0.25 },
          },
          {
            id: 'tox-e2-precision',
            name: { zh: '精準握持 Marksman’s Hand', en: "Marksman's Hand" },
            desc: { zh: '+25 基礎傷害、-40% 後座力', en: '+25 Base DMG, -40% Recoil' },
            effects: { flatBaseDamage: 25 },
          },
        ],
      },
      {
        tier: 3,
        label: { zh: '進化 III', en: 'Evo III' },
        options: [
          {
            id: 'tox-e3-volley',
            name: { zh: '穿透強化 +1 Punch Through', en: 'Marksman Penetration' },
            desc: { zh: '+1.0m 穿透距離（連鎖爆頭彈跳更穩）', en: '+1.0m Punch Through' },
            effects: { note: { zh: '靈化進化：+1.0m 穿透提升爆頭跳彈覆蓋率', en: 'Incarnon Evo III: +1.0m Punch Through' } },
          },
        ],
      },
      {
        tier: 4,
        label: { zh: '進化 IV', en: 'Evo IV' },
        options: [
          {
            id: 'tox-e4-fortune',
            name: { zh: '準將鴻運 Commodore’s Fortune', en: "Commodore's Fortune" },
            desc: { zh: '+24% 基礎暴擊率（彌補基礎 5% 暴率躍升紅暴）', en: '+24% Base Crit Chance' },
            effects: { flatCritChance: 0.24 },
          },
          {
            id: 'tox-e4-edge',
            name: { zh: '生還者優勢 Survivor’s Edge', en: "Survivor's Edge" },
            desc: { zh: '+15% 基礎暴擊率、+15% 基礎觸發機率', en: '+15% Base Crit, +15% Base Status' },
            effects: { flatCritChance: 0.15, flatStatusChance: 0.15 },
          },
        ],
      },
    ],
  },
  {
    weaponId: 'latron-prime',
    defaultSelections: { '2': 'latron-e2-riddled', '3': 'latron-e3-marksman', '4': 'latron-e4-crit' },
    tiers: [
      {
        tier: 2,
        label: { zh: '進化 II', en: 'Evo II' },
        options: [
          {
            id: 'latron-e2-riddled',
            name: { zh: '彈孔目標 Riddled Target', en: 'Riddled Target' },
            desc: { zh: '+40 基礎傷害、+30% 多重射擊', en: '+40 Base DMG, +30% Multishot' },
            effects: { flatBaseDamage: 40, multishot: 0.3 },
          },
          {
            id: 'latron-e2-swift',
            name: { zh: '迅捷懲戒 Swift Punishment', en: 'Swift Punishment' },
            desc: { zh: '+45 基礎傷害（搭配高衝刺速度增益）', en: '+45 Base DMG' },
            effects: { flatBaseDamage: 45 },
          },
        ],
      },
      {
        tier: 3,
        label: { zh: '進化 III', en: 'Evo III' },
        options: [
          {
            id: 'latron-e3-marksman',
            name: { zh: '神射沉穩 Marksman’s Hand', en: "Marksman's Hand" },
            desc: { zh: '-50% 後座力（靈化跳彈爆球連發更穩）', en: '-50% Recoil' },
            effects: { note: { zh: '神射沉穩：-50% 後座力', en: "Marksman's Hand: -50% Recoil" } },
          },
        ],
      },
      {
        tier: 4,
        label: { zh: '進化 IV', en: 'Evo IV' },
        options: [
          {
            id: 'latron-e4-crit',
            name: { zh: '暴擊並行 Critical Parallel', en: 'Critical Parallel' },
            desc: { zh: '+26% 基礎暴擊率、+0.4x 基礎暴擊倍率（必選）', en: '+26% Base Crit Chance, +0.4x Base Crit Multiplier' },
            effects: { flatCritChance: 0.26, flatCritMultiplier: 0.4 },
          },
          {
            id: 'latron-e4-flensing',
            name: { zh: '剝皮尖刺 Flensing Spikes', en: 'Flensing Spikes' },
            desc: { zh: '穿刺觸發剝除敵人 20% 護甲（可永久全剝甲）', en: 'Puncture procs strip 20% armor' },
            effects: { note: { zh: '剝皮尖刺：穿刺狀態可疊加永久全剝甲', en: 'Flensing Spikes: Puncture strips armor' } },
          },
        ],
      },
    ],
  },
  {
    weaponId: 'strun-prime',
    defaultSelections: { '2': 'strun-e2-blazing', '3': 'strun-e3-retaliation', '4': 'strun-e4-edge' },
    tiers: [
      {
        tier: 2,
        label: { zh: '進化 II', en: 'Evo II' },
        options: [
          {
            id: 'strun-e2-blazing',
            name: { zh: '熾烈槍管 Blazing Barrel', en: 'Blazing Barrel' },
            desc: { zh: '+20 基礎傷害、+40% 多重射擊', en: '+20 Base DMG, +40% Multishot' },
            effects: { flatBaseDamage: 20, multishot: 0.4 },
          },
        ],
      },
      {
        tier: 3,
        label: { zh: '進化 III', en: 'Evo III' },
        options: [
          {
            id: 'strun-e3-retaliation',
            name: { zh: '迅速裝填 Ready Retaliation', en: 'Ready Retaliation' },
            desc: { zh: '+60% 裝填速度', en: '+60% Reload Speed' },
            effects: { reloadSpeed: 0.6 },
          },
        ],
      },
      {
        tier: 4,
        label: { zh: '進化 IV', en: 'Evo IV' },
        options: [
          {
            id: 'strun-e4-edge',
            name: { zh: '生還者優勢 Survivor’s Edge', en: "Survivor's Edge" },
            desc: { zh: '+14% 基礎暴擊率、+14% 基礎觸發機率', en: '+14% Base Crit, +14% Base Status' },
            effects: { flatCritChance: 0.14, flatStatusChance: 0.14 },
          },
          {
            id: 'strun-e4-fortune',
            name: { zh: '準將鴻運 Commodore’s Fortune', en: "Commodore's Fortune" },
            desc: { zh: '+24% 基礎暴擊率', en: '+24% Base Crit Chance' },
            effects: { flatCritChance: 0.24 },
          },
          {
            id: 'strun-e4-balance',
            name: { zh: '元素平衡 Elemental Balance', en: 'Elemental Balance' },
            desc: { zh: '+18% 基礎觸發機率（霰彈全彈片觸發質變）', en: '+18% Base Status Chance' },
            effects: { flatStatusChance: 0.18 },
          },
        ],
      },
    ],
  },
  {
    weaponId: 'lex-prime',
    defaultSelections: { '2': 'lex-e2-fortress', '3': 'lex-e3-retaliation', '4': 'lex-e4-fortune' },
    tiers: [
      {
        tier: 2,
        label: { zh: '進化 II', en: 'Evo II' },
        options: [
          {
            id: 'lex-e2-fortress',
            name: { zh: '要塞齊射 Fortress Salvo', en: 'Fortress Salvo' },
            desc: { zh: '+40 基礎傷害、高甲時獲得穿透', en: '+40 Base DMG + Punch Through' },
            effects: { flatBaseDamage: 40 },
          },
        ],
      },
      {
        tier: 3,
        label: { zh: '進化 III', en: 'Evo III' },
        options: [
          {
            id: 'lex-e3-retaliation',
            name: { zh: '迅速裝填 Ready Retaliation', en: 'Ready Retaliation' },
            desc: { zh: '+60% 裝填速度', en: '+60% Reload Speed' },
            effects: { reloadSpeed: 0.6 },
          },
        ],
      },
      {
        tier: 4,
        label: { zh: '進化 IV', en: 'Evo IV' },
        options: [
          {
            id: 'lex-e4-fortune',
            name: { zh: '準將鴻運 Commodore’s Fortune', en: "Commodore's Fortune" },
            desc: { zh: '+26% 基礎暴擊率（搭配出血暴擊瞬間清場）', en: '+26% Base Crit Chance' },
            effects: { flatCritChance: 0.26 },
          },
          {
            id: 'lex-e4-edge',
            name: { zh: '生還者優勢 Survivor’s Edge', en: "Survivor's Edge" },
            desc: { zh: '+16% 基礎暴擊率、+16% 基礎觸發機率', en: '+16% Base Crit, +16% Base Status' },
            effects: { flatCritChance: 0.16, flatStatusChance: 0.16 },
          },
        ],
      },
    ],
  },
  {
    weaponId: 'hate',
    defaultSelections: { '2': 'hate-e2-flourish', '3': 'hate-e3-combo', '4': 'hate-e4-valor' },
    tiers: [
      {
        tier: 2,
        label: { zh: '進化 II', en: 'Evo II' },
        options: [
          {
            id: 'hate-e2-flourish',
            name: { zh: '劍術華彩 Swordsmanship’s Flourish', en: "Swordsmanship's Flourish" },
            desc: { zh: '+40 基礎傷害、+20% 攻擊速度', en: '+40 Base DMG, +20% Attack Speed' },
            effects: { flatBaseDamage: 40, fireRate: 0.2 },
          },
          {
            id: 'hate-e2-drifting',
            name: { zh: '漂移優雅 Drifting Grace', en: 'Drifting Grace' },
            desc: { zh: '+50 基礎傷害、+20% 衝刺速度', en: '+50 Base DMG, +20% Sprint Speed' },
            effects: { flatBaseDamage: 50 },
          },
        ],
      },
      {
        tier: 3,
        label: { zh: '進化 III', en: 'Evo III' },
        options: [
          {
            id: 'hate-e3-combo',
            name: { zh: '熟練反射 Adept Reflexes', en: 'Adept Reflexes' },
            desc: { zh: '+15 初始連擊數', en: '+15 Initial Combo' },
            effects: { note: { zh: '熟練反射：+15 初始連擊', en: 'Adept Reflexes: +15 Initial Combo' } },
          },
        ],
      },
      {
        tier: 4,
        label: { zh: '進化 IV', en: 'Evo IV' },
        options: [
          {
            id: 'hate-e4-valor',
            name: { zh: '絕對勇氣 Absolute Valor', en: 'Absolute Valor' },
            desc: { zh: '+16% 基礎暴擊率', en: '+16% Base Crit Chance' },
            effects: { flatCritChance: 0.16 },
          },
          {
            id: 'hate-e4-subtle',
            name: { zh: '精妙之力 Subtle Force', en: 'Subtle Force' },
            desc: { zh: '+10% 基礎暴擊率、+14% 基礎觸發機率（近戰影響好用）', en: '+10% Base Crit, +14% Base Status' },
            effects: { flatCritChance: 0.1, flatStatusChance: 0.14 },
          },
        ],
      },
    ],
  },
  {
    weaponId: 'ceramic-dagger',
    defaultSelections: { '2': 'cd-e2-gunblade', '3': 'cd-e3-initial', '4': 'cd-e4-valor' },
    tiers: [
      {
        tier: 2,
        label: { zh: '進化 II', en: 'Evo II' },
        options: [
          {
            id: 'cd-e2-gunblade',
            name: { zh: '槍刃並進 Gun and Blade', en: 'Gun and Blade' },
            desc: { zh: '+100 基礎傷害；主武器擊殺疊最高 +100 初始連擊', en: '+100 Base DMG; primary kills grant up to +100 Initial Combo' },
            effects: {
              flatBaseDamage: 100,
              note: { zh: '槍刃並進：主武器擊殺疊出永久高倍率重擊/戰甲技能卡', en: 'Gun and Blade: stacks up to +100 Initial Combo' },
            },
          },
          {
            id: 'cd-e2-breach',
            name: { zh: '破門良機 Breacher’s Opportunity', en: "Breacher's Opportunity" },
            desc: { zh: '+80 基礎傷害、+20% 攻速', en: '+80 Base DMG, +20% Attack Speed' },
            effects: { flatBaseDamage: 80, fireRate: 0.2 },
          },
        ],
      },
      {
        tier: 3,
        label: { zh: '進化 III', en: 'Evo III' },
        options: [
          {
            id: 'cd-e3-initial',
            name: { zh: '秘辛先手 Covert Lethality', en: 'Covert Lethality' },
            desc: { zh: '+20 初始連擊數（必選）', en: '+20 Initial Combo' },
            effects: { note: { zh: '進化 III：+20 初始連擊數', en: 'Evo III: +20 Initial Combo' } },
          },
        ],
      },
      {
        tier: 4,
        label: { zh: '進化 IV', en: 'Evo IV' },
        options: [
          {
            id: 'cd-e4-valor',
            name: { zh: '絕對勇氣 Absolute Valor', en: 'Absolute Valor' },
            desc: { zh: '+25% 基礎暴擊率（Khora/Gara 假紫卡核心！）', en: '+25% Base Crit Chance (Stat-Stick powerhouse)' },
            effects: { flatCritChance: 0.25 },
          },
          {
            id: 'cd-e4-tempo',
            name: { zh: '靈巧節奏 Deft Tempo', en: 'Deft Tempo' },
            desc: { zh: '+15% 基礎暴擊率、+15% 基礎觸發機率', en: '+15% Base Crit, +15% Base Status' },
            effects: { flatCritChance: 0.15, flatStatusChance: 0.15 },
          },
        ],
      },
    ],
  },
  {
    weaponId: 'furis',
    defaultSelections: { '2': 'furis-e2-storm', '3': 'furis-e3-retaliation', '4': 'furis-e4-edge' },
    tiers: [
      {
        tier: 2,
        label: { zh: '進化 II', en: 'Evo II' },
        options: [
          {
            id: 'furis-e2-storm',
            name: { zh: '風暴突發 Stormburst', en: 'Stormburst' },
            desc: { zh: '+28 基礎傷害、+30% 射速', en: '+28 Base DMG, +30% Fire Rate' },
            effects: { flatBaseDamage: 28, fireRate: 0.3 },
          },
          {
            id: 'furis-e2-riddled',
            name: { zh: '彈孔目標 Riddled Target', en: 'Riddled Target' },
            desc: { zh: '+26 基礎傷害、+25% 多重射擊', en: '+26 Base DMG, +25% Multishot' },
            effects: { flatBaseDamage: 26, multishot: 0.25 },
          },
        ],
      },
      {
        tier: 3,
        label: { zh: '進化 III', en: 'Evo III' },
        options: [
          {
            id: 'furis-e3-retaliation',
            name: { zh: '迅速裝填 Ready Retaliation', en: 'Ready Retaliation' },
            desc: { zh: '+60% 裝填速度', en: '+60% Reload Speed' },
            effects: { reloadSpeed: 0.6 },
          },
        ],
      },
      {
        tier: 4,
        label: { zh: '進化 IV', en: 'Evo IV' },
        options: [
          {
            id: 'furis-e4-edge',
            name: { zh: '生還者優勢 Survivor’s Edge', en: "Survivor's Edge" },
            desc: { zh: '+15% 基礎暴擊率、+15% 基礎觸發機率', en: '+15% Base Crit, +15% Base Status' },
            effects: { flatCritChance: 0.15, flatStatusChance: 0.15 },
          },
          {
            id: 'furis-e4-balance',
            name: { zh: '元素平衡 Elemental Balance', en: 'Elemental Balance' },
            desc: { zh: '+24% 基礎觸發機率（搭火焰疊傷秒王）', en: '+24% Base Status Chance (Heat melt)' },
            effects: { flatStatusChance: 0.24 },
          },
        ],
      },
    ],
  },
]

const PROFILE_MAP = new Map(INCARNON_PROFILES.map((p) => [p.weaponId, p]))

export function getIncarnonProfile(weaponId: string): IncarnonWeaponProfile | undefined {
  return PROFILE_MAP.get(weaponId)
}

export interface ResolvedIncarnonBonuses {
  flatBaseDamage: number
  flatCritChance: number
  flatCritMultiplier: number
  flatStatusChance: number
  multishot: number
  fireRate: number
  reloadSpeed: number
  nonCritDmgMult: number
  notes: BilingualText[]
}

export function resolveIncarnonEffects(
  weaponId: string,
  choices?: Record<string, string>
): ResolvedIncarnonBonuses {
  const result: ResolvedIncarnonBonuses = {
    flatBaseDamage: 0,
    flatCritChance: 0,
    flatCritMultiplier: 0,
    flatStatusChance: 0,
    multishot: 0,
    fireRate: 0,
    reloadSpeed: 0,
    nonCritDmgMult: 0,
    notes: [],
  }
  const profile = PROFILE_MAP.get(weaponId)
  if (!profile) return result

  const effectiveChoices = choices && Object.keys(choices).length > 0 ? choices : profile.defaultSelections

  for (const tier of profile.tiers) {
    const selectedId = effectiveChoices[String(tier.tier)] ?? profile.defaultSelections[String(tier.tier)]
    const opt = tier.options.find((o) => o.id === selectedId)
    if (!opt) continue
    const e: IncarnonBonusEffects = opt.effects
    if (e.flatBaseDamage) result.flatBaseDamage += e.flatBaseDamage
    if (e.flatCritChance) result.flatCritChance += e.flatCritChance
    if (e.flatCritMultiplier) result.flatCritMultiplier += e.flatCritMultiplier
    if (e.flatStatusChance) result.flatStatusChance += e.flatStatusChance
    if (e.multishot) result.multishot += e.multishot
    if (e.fireRate) result.fireRate += e.fireRate
    if (e.reloadSpeed) result.reloadSpeed += e.reloadSpeed
    if (e.nonCritDmgMult) result.nonCritDmgMult += e.nonCritDmgMult
    if (e.note) result.notes.push(e.note)
  }

  return result
}
