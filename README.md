# Tenno Tactical Hub | Warframe 中英雙語實戰攻略網站

專為 Warframe 玩家 **「邊打遊戲、手機單手秒查、電腦雙螢幕配卡」** 設計的純前端 PWA 攻略與數值模擬器。

## 核心功能亮點

- **繁體中文（國際服官方譯名）＋ English 跨語系雙向搜尋**：輸入中文、英文原名或社區俗稱（如 `電池`、`Cell`、`三傻`、`貓甲`、`Torid`）皆可於 `Ctrl/Cmd + K` 全站秒搜直達。
- **三大實戰攻略模組**：
  - **資源收集**：開荒單刷 vs 鋼韌組隊最佳節點、打寶甲推薦、特殊掉落規則與當前星球裂縫即時標示。
  - **Boss 攻略**：30 秒實戰弱點速查卡置頂 ＋ 分階段摺疊手風琴（涵蓋三傻、大蜘蛛、小蜘蛛、執政官、虛空天使、碎片君主、深層/時間科研 EDA & ETA、1999 H-09 戰車等），並連動即時平原日夜與執政官倒數。
  - **遺物與 Prime 指南**：古/前/中/後紀與阿耶（Aya）農點、Apollo 中斷導管表、光輝喊話產生器，以及 **`warframe.market` 熱門 Prime 套組白金均價與杜卡德效率快照**。
- **精選配卡庫 ↔ 自由配卡模擬器**：
  - 收錄 119 款戰甲、584 款武器與 1,052 張 Mod（100% 武器與 Mod 繁中譯名覆蓋）。
  - 支援反應爐／催化劑、極化 Forma 容量試算、**依槽位順序自動合成複合元素（病毒／腐蝕／輻射等）**、**賦能槽位**、**實戰滿層（鍍金／連擊／賦能疊層）切換**與分享網址產生（`?build=...`）。
- **工具與個人管理（免登入 PWA）**：*Jade Shadows* / *1999* 派系弱點矩陣、即時世界狀態儀表板、待農資源計數清單、開荒至鋼韌進度路線圖，以及 **QR Code 跨裝置掃碼同步**。

---

## 本地開發與資料同步指令

### 前置需求
- Node.js 22+ & npm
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

# 重新拉取開源全圖鑑與繁中譯名（WFCD/warframe-items + i18n/tc.json）
uv run scripts/build_catalog.py

# 重新更新 warframe.market 白金均價與杜卡德效率快照
uv run scripts/fetch_market.py
```

---

## GitHub Pages 自動部署指南

本專案已內建完整 GitHub Actions 工作流（`vite.config.ts` 已設定 `base: './'` 相對路徑，無須修改子路徑設定）：

1. 將此專案推送（Push）至您的 GitHub Repository（預設分支 `main`）。
2. 前往 GitHub Repository 的 **Settings → Pages → Build and deployment**，將 **Source** 切換為 **GitHub Actions**。
3. 每次推送到 `main` 時，[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) 會自動執行測試、打包並部署至 GitHub Pages。
4. 每週一 UTC 04:00，[`.github/workflows/sync-data.yml`](.github/workflows/sync-data.yml) 會自動更新全圖鑑與 `warframe.market` 行情快照並提交回倉庫（亦可於 GitHub Actions 頁面手動觸發 `workflow_dispatch`）。

> 未來與 Warframe 生態系連動之演進藍圖請參閱 [`ROADMAP.md`](ROADMAP.md)。
