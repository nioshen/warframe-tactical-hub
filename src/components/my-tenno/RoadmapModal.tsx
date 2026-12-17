import { Camera, Coins, Link2, MonitorSmartphone, ShieldCheck } from 'lucide-react'
import { useAppStore } from '../../hooks/useAppStore'
import { ModalDialog } from '../common/ModalDialog'

export function RoadmapModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { lang } = useAppStore()

  const milestones = [
    {
      tag: lang === 'zh' ? 'Milestone 1 · v1.1 (已上線快照版 ✅)' : 'Milestone 1 · v1.1 (Live Snapshot ✅)',
      title: lang === 'zh' ? 'Warframe.market 交易行情與刷白金效益連動' : 'Warframe.market Pricing & Ducat Efficiency',
      desc:
        lang === 'zh'
          ? '已於遺物農點與精選配卡顯示熱門 Prime 套組／關鍵 Mod 的白金均價與杜卡德／白金換算比（透過排程靜態快照更新）。'
          : 'Now live on Relics and Curated Builds: cached Platinum prices and Ducats/Plat ratios via scheduled static snapshots.',
      icon: Coins,
    },
    {
      tag: lang === 'zh' ? 'Milestone 2 · v2.0 (已上線 ✅)' : 'Milestone 2 · v2.0 (Live ✅)',
      title: lang === 'zh' ? '免帳密精通段位追蹤與社群配卡匯入' : 'Passwordless Mastery Tracker & Build Importer',
      desc:
        lang === 'zh'
          ? '已於「我的 → 精通段位追蹤」與「模擬器 → 匯入配卡」上線！可追蹤全圖鑑已水裝備估算 MR/LR，並貼上 Overframe 網址或文字清單一鍵轉成雙語配卡。'
          : 'Now live in My Tenno -> Mastery Tracker & Simulator -> Import! Track mastered items toward MR/LR and parse Overframe URLs or text mod lists.',
      icon: Link2,
    },
    {
      tag: lang === 'zh' ? 'Milestone 3 · v2.5 (已上線 ✅)' : 'Milestone 3 · v2.5 (Live ✅)',
      title: lang === 'zh' ? '手機拍照 / 截圖 OCR 視覺辨識匯入（全平台通用）' : 'Mobile Camera / Screenshot OCR Import',
      desc:
        lang === 'zh'
          ? '已於「模擬器 → 匯入配卡 → OCR」與「我的 → 截圖盤點 (OCR)」上線！純瀏覽器端處理截圖／拍照，自動辨識軍械庫配卡與倉庫材料數量（嚴守離線隱私，不經伺服器）。'
          : 'Now live in Simulator -> Import (OCR) & My Tenno -> Scan OCR! Runs 100% locally in your browser to scan Arsenal builds and Foundry resource counts.',
      icon: Camera,
    },
    {
      tag: 'Milestone 4 · v3.0',
      title: lang === 'zh' ? '桌面端唯讀伴侶與手機雙屏戰術連動 (EE.log)' : 'ToS-Compliant Desktop EE.log Companion Bridge',
      desc:
        lang === 'zh'
          ? '嚴格比照 WFInfo / AlecaFrame 合規邊界（不讀寫記憶體、不自動化），僅唯讀解析本機 EE.log 任務狀態：進三傻或大蜘蛛任務時，桌邊手機自動跳出對應 Boss 30 秒速查卡！'
          : 'Read-only EE.log watcher paired over LAN with the mobile PWA to auto-switch your phone screen to the active Boss tactical card.',
      icon: MonitorSmartphone,
    },
  ]

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={lang === 'zh' ? '未來連動里程碑規劃 (Roadmap)' : 'Future Warframe Integration Roadmap'}
      subtitle={
        lang === 'zh'
          ? '以下為未來版本藍圖（詳見專案 ROADMAP.md），首版聚焦純前端穩定實戰功能'
          : 'Planned future integrations (see ROADMAP.md); strict DE ToS compliance guaranteed'
      }
      variant="sheet"
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-3">
        <div className="flex items-start gap-2 rounded-xl border border-success/40 bg-success/10 p-3 text-xs text-success">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {lang === 'zh'
              ? '合規承諾：所有未來連動均嚴守 DE 服務條款，絕不索取遊戲密碼、絕不讀寫遊戲記憶體、絕不自動化操作。'
              : 'DE ToS Safety First: Zero password collection, zero memory reading/injection, zero macro automation.'}
          </span>
        </div>

        <div className="space-y-2.5">
          {milestones.map((m) => {
            const Icon = m.icon
            return (
              <div key={m.tag} className="rounded-xl border border-border bg-card p-3.5 flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-orokin">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="space-y-1 text-xs">
                  <div className="font-mono text-[11px] font-bold text-void">{m.tag}</div>
                  <h2 className="text-sm font-bold text-ink">{m.title}</h2>
                  <p className="text-ink-muted leading-relaxed">{m.desc}</p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </ModalDialog>
  )
}
