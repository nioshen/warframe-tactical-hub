# Tenno Tactical Hub | Warframe 中英雙語實戰攻略網站

專為 Warframe 玩家 **「邊打遊戲、手機單手秒查、電腦雙螢幕配卡」** 設計的純前端 PWA 攻略與戰術模擬器（`v2.6`）。

## 核心功能亮點

- **繁體中文（國際服官方譯名）＋ English 跨語系雙向搜尋**：輸入中文、英文原名或社區俗稱（如 `電池`、`Cell`、`三傻`、`貓甲`、`Torid`、`1999`、`屬性融合`）皆可於 `Ctrl/Cmd + K` 全站秒搜直達。
- **三大實戰攻略模組**：
  - **資源收集**：開荒單刷 vs 鋼韌組隊最佳節點、打寶甲推薦、特殊掉落規則與當前星球裂縫即時標示。
  - **Boss 攻略**：30 秒實戰弱點（含彩色元素圖示）置頂 ＋ 分階段摺疊手風琴（涵蓋三傻、大蜘蛛、小蜘蛛、執政官、虛空天使、碎片君主、深層/時間科研 EDA & ETA、1999 H-09 戰車等），連動即時平原日夜與執政官倒數。
  - **遺物與 Prime 指南**：古/前/中/後紀與阿耶（Aya）農點、Apollo 中斷導管表、光輝車機率計算與招募喊話產生器，以及 **`warframe.market` 熱門 Prime 套組縮圖、白金均價與杜卡德效率排行**。
- **精選配卡庫（28 套含 1999 & Coda）↔ 全圖鑑自由配卡模擬器**：
  - 收錄 **121 支戰甲、584 把武器、1,052 張 Mod**（100% 武器與 Mod 繁中譯名覆蓋 ＋ WFCD 遊戲真實裝備縮圖與離線 SVG 降級）。
  - 完整支援反應爐／催化劑、極化 Forma 容量試算與 **一鍵建議最少極化 (Auto-Forma)**、Mod 稀有度色條／極性 SVG、**單張 Mod 等級調整**、**元素權重視覺長條圖 & 3 階暴擊計量條**、**元素順位槽位徽章 & 桌面拖拉換槽**、手機底部即時數值 HUD、**自訂紫卡（Riven）**、**5 格執政官源力石**、**12 把靈化武器進化階梯**、**實戰目標 DPS**、**A/B 基準對比**、**社群配卡與截圖 OCR 匯入**、**整套配卡白金估價**、草稿自動暫存與分享網址（`?build=`）。
- **工具、週常與個人管理（免登入 PWA）**：
  - *Jade Shadows* / *1999* 派系弱點矩陣、**60% 效價融合計算機（Valence Fusion）**。
  - 即時世界狀態儀表板（平原日夜、雙衍王境情緒、扎日曼派系、1999 季節、虛空裂縫、執政官、突擊、Baro）。
  - 《1999》六人組速查、萬能裂縫與 **UTC 週一自動歸零每週清單 ＋ 鋼韌無盡迴廊 8 週靈化輪替推算**。
  - **精通段位追蹤器（MR / LR + 6 種入手來源分類）**、**待農資源清單（含氬結晶半衰期倒數）與截圖 OCR 盤點**、**開荒至鋼韌攻略跳轉路線圖**、**Boss 戰鬥盯屏模式（Screen Wake Lock）**、**全域 Toast 誤刪復原**，以及 **QR Code 跨裝置掃碼同步**。

---

## 本地開發與資料同步指令

### 前置需求
- Node.js 22+（GitHub Actions 跑 Node 24）& npm
- Python [`uv`](https://docs.astral.sh/uv/)（僅在需要重新拉取圖鑑或市場快照時使用）

### 常用指令
```bash
# 安裝前端依賴
npm install

# 啟動本地開發伺服器
npm run dev

# 執行單元測試與資料完整性驗證
npm test

# 編譯 TypeScript 與生產環境 PWA 包（輸出至 dist/）
npm run build

# 重新拉取開源全圖鑑、縮圖與繁中譯名（WFCD/warframe-items + i18n/tc.json）
uv run scripts/build_catalog.py

# 重新更新 warframe.market 白金均價與杜卡德效率快照
uv run scripts/fetch_market.py
```

---

## GitHub Pages 自動部署指南

本專案已內建完整 GitHub Actions 工作流（`vite.config.ts` 已設定 `base: './'` 相對路徑，無須修改子路徑設定）：

1. 將此專案推送（Push）至您的 GitHub Repository（預設分支 `main`）。
2. 前往 GitHub Repository 的 **Settings → Pages → Build and deployment**，將 **Source** 切換為 **GitHub Actions**。
3. 每次推送到 `main` 時，[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) 會自動執行測試、打包並部署至 GitHub Pages（Node 24 原生環境零警告）。
4. 每週一 UTC 04:00，[`.github/workflows/sync-data.yml`](.github/workflows/sync-data.yml) 會自動更新全圖鑑與 `warframe.market` 行情快照並提交回倉庫（亦可於 GitHub Actions 頁面手動觸發 `workflow_dispatch`）。

> 未來與 Warframe 生態系連動之演進藍圖請參閱 [`ROADMAP.md`](ROADMAP.md)。
