import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { AlertCircle, Check, Copy, Download, QrCode, Upload } from 'lucide-react'
import { useAppStore } from '../../hooks/useAppStore'
import { decodeSyncPayload, encodeSyncPayload } from '../../utils/syncCodec'
import { ModalDialog } from '../common/ModalDialog'

export function SyncModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { lang, exportSyncState, applyImportedSync } = useAppStore()

  const [qrDataUrl, setQrDataUrl] = useState<string>('')
  const [trimmedNotice, setTrimmedNotice] = useState(false)
  const [backupCode, setBackupCode] = useState('')
  const [importInput, setImportInput] = useState('')
  const [importMode, setImportMode] = useState<'merge' | 'overwrite'>('merge')
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [copiedCode, setCopiedCode] = useState(false)

  useEffect(() => {
    if (!open) return
    const state = exportSyncState()
    const full = encodeSyncPayload(state, true)
    setBackupCode(full.code)

    const qrEncoded = encodeSyncPayload(state, true)
    setTrimmedNotice(qrEncoded.trimmedBuilds)
    const syncUrl = `${window.location.origin}${window.location.pathname}?sync=${qrEncoded.code}`
    QRCode.toDataURL(syncUrl, { width: 220, margin: 2, color: { dark: '#090d16', light: '#f8fafc' } })
      .then((url) => setQrDataUrl(url))
      .catch(() => setQrDataUrl(''))
  }, [open, exportSyncState])

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(backupCode)
      setCopiedCode(true)
      window.setTimeout(() => setCopiedCode(false), 1800)
    } catch {}
  }

  const handleDownloadJson = () => {
    const state = exportSyncState()
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `tenno-hub-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImportText = () => {
    const parsed = decodeSyncPayload(importInput)
    if (!parsed) {
      setStatusMsg({
        ok: false,
        text: lang === 'zh' ? '備份碼或 JSON 格式無效，請檢查是否複製完整。' : 'Invalid backup code or JSON.',
      })
      return
    }
    applyImportedSync(parsed, importMode)
    setImportInput('')
    setStatusMsg({
      ok: true,
      text: lang === 'zh' ? '進度與清單已成功同步匯入！' : 'Progress & lists synced successfully!',
    })
  }

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const content = String(reader.result ?? '')
      const parsed = decodeSyncPayload(content)
      if (!parsed) {
        setStatusMsg({
          ok: false,
          text: lang === 'zh' ? 'JSON 備份檔格式錯誤。' : 'Invalid JSON backup file.',
        })
        return
      }
      applyImportedSync(parsed, importMode)
      setStatusMsg({
        ok: true,
        text: lang === 'zh' ? 'JSON 備份檔匯入成功！' : 'JSON backup imported!',
      })
    }
    reader.readAsText(file)
  }

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={lang === 'zh' ? '跨裝置同步（手機掃碼 / 備份碼 / JSON）' : 'Cross-Device Sync (QR / Backup / JSON)'}
      subtitle={
        lang === 'zh'
          ? '免登入帳號！電腦查好配卡與待農清單，用手機一掃立即帶著走。'
          : 'No account needed! Scan QR with your phone or transfer backup codes/JSON.'
      }
      variant="sheet"
      maxWidthClass="max-w-xl"
    >
      <div className="space-y-5">
        {/* QR Code Section */}
        <section className="rounded-xl border border-border bg-card p-4 flex flex-col sm:flex-row items-center gap-4">
          <div className="shrink-0 rounded-xl bg-white p-2 shadow">
            {qrDataUrl ? (
              <img src={qrDataUrl} alt="Sync QR Code" className="h-44 w-44" />
            ) : (
              <div className="flex h-44 w-44 items-center justify-center text-xs text-slate-700">
                <QrCode className="h-8 w-8" aria-hidden="true" />
              </div>
            )}
          </div>
          <div className="space-y-2 text-xs">
            <h2 className="text-sm font-bold text-orokin-bright">
              {lang === 'zh' ? '手機相機掃描立即同步' : 'Scan with Phone Camera'}
            </h2>
            <p className="text-ink-muted">
              {lang === 'zh'
                ? '使用手機相機掃描左側 QR Code 開啟連結，即可將目前的待農清單、路線進度與收藏同步至手機瀏覽器。'
                : 'Scan this QR code on your phone to sync your farming list, roadmap progress, and bookmarks.'}
            </p>
            {trimmedNotice && (
              <p className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-2 text-[11px] text-amber-800 dark:text-amber-300">
                {lang === 'zh'
                  ? '提示：您的自訂配卡數量較多，為確保 QR Code 可穩定掃描，本次掃碼同步了進度／清單／收藏；完整配卡庫請使用下方 JSON 檔案匯出！'
                  : 'Note: Custom builds were omitted from QR to keep it scannable; use JSON export below for full build transfer.'}
              </p>
            )}
          </div>
        </section>

        {/* Export Backup Code / JSON */}
        <section className="space-y-2">
          <div className="text-xs font-bold text-ink">
            {lang === 'zh' ? '匯出備份（Backup String / JSON）' : 'Export Backup'}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-xs font-semibold text-ink hover:border-orokin"
            >
              {copiedCode ? <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5 text-orokin" aria-hidden="true" />}
              <span>{copiedCode ? (lang === 'zh' ? '已複製備份碼!' : 'Copied!') : (lang === 'zh' ? '複製備份字串' : 'Copy Backup Code')}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadJson}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-xs font-semibold text-ink hover:border-orokin"
            >
              <Download className="h-3.5 w-3.5 text-void" aria-hidden="true" />
              <span>{lang === 'zh' ? '下載 .json 備份檔' : 'Download .json Backup'}</span>
            </button>
          </div>
        </section>

        {/* Import Section */}
        <section className="space-y-2.5 border-t border-border pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-ink">
              {lang === 'zh' ? '匯入備份資料' : 'Import Backup'}
            </span>
            <div className="inline-flex rounded-lg border border-border bg-surface p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => setImportMode('merge')}
                className={`rounded-md px-2 py-1 ${importMode === 'merge' ? 'bg-orokin text-on-orokin font-semibold' : 'text-ink-muted'}`}
              >
                {lang === 'zh' ? '合併 (保留雙方)' : 'Merge'}
              </button>
              <button
                type="button"
                onClick={() => setImportMode('overwrite')}
                className={`rounded-md px-2 py-1 ${importMode === 'overwrite' ? 'bg-danger text-white font-semibold' : 'text-ink-muted'}`}
              >
                {lang === 'zh' ? '完全覆蓋' : 'Overwrite'}
              </button>
            </div>
          </div>

          <textarea
            rows={3}
            value={importInput}
            onChange={(e) => setImportInput(e.target.value)}
            placeholder={lang === 'zh' ? '貼上備份字串、同步網址或 JSON 內容...' : 'Paste backup string, sync URL, or JSON...'}
            className="w-full rounded-xl border border-border bg-surface p-2.5 text-xs text-ink focus:border-orokin focus:outline-none"
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleImportText}
              disabled={!importInput.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-orokin px-3.5 py-2 text-xs font-semibold text-on-orokin disabled:opacity-50"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lang === 'zh' ? '套用匯入' : 'Import Text'}</span>
            </button>

            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-ink hover:border-orokin">
              <Upload className="h-3.5 w-3.5 text-void" aria-hidden="true" />
              <span>{lang === 'zh' ? '選擇 .json 檔案匯入' : 'Import .json File'}</span>
              <input type="file" accept=".json,application/json" onChange={handleFileImport} className="sr-only" />
            </label>
          </div>

          {statusMsg && (
            <div
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs ${
                statusMsg.ok
                  ? 'border-success/40 bg-success/10 text-success'
                  : 'border-danger/40 bg-danger/10 text-danger'
              }`}
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{statusMsg.text}</span>
            </div>
          )}
        </section>
      </div>
    </ModalDialog>
  )
}

export function IncomingSyncPrompt() {
  const { lang, pendingIncomingSync, confirmIncomingSync, dismissIncomingSync } = useAppStore()
  if (!pendingIncomingSync) return null
  const masteredCount = Object.values(pendingIncomingSync.masteryMap ?? {}).filter(
    (v) => v === 'mastered'
  ).length

  return (
    <ModalDialog
      open={Boolean(pendingIncomingSync)}
      onClose={dismissIncomingSync}
      title={lang === 'zh' ? '偵測到跨裝置同步資料' : 'Incoming Sync Data Detected'}
      subtitle={
        lang === 'zh'
          ? `包含 ${pendingIncomingSync.farmingList.length} 項待農清單、${pendingIncomingSync.completedRoadmapIds.length} 項路線進度、${pendingIncomingSync.savedBuilds.length} 套配卡${masteredCount > 0 ? ` 與 ${masteredCount} 項精通紀錄` : ''}`
          : `Contains ${pendingIncomingSync.farmingList.length} farm items, ${pendingIncomingSync.completedRoadmapIds.length} milestones, ${pendingIncomingSync.savedBuilds.length} builds${masteredCount > 0 ? ` & ${masteredCount} mastered items` : ''}`
      }
      maxWidthClass="max-w-md"
    >
      <div className="space-y-4 text-xs">
        <p className="text-ink-muted">
          {lang === 'zh'
            ? '請選擇要將傳入的進度「合併」至目前裝置，或是「完全覆蓋」目前裝置的本機紀錄：'
            : 'Choose whether to merge this incoming data with your device or overwrite local state:'}
        </p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => confirmIncomingSync('merge')}
            className="flex-1 rounded-xl bg-orokin px-4 py-2.5 font-semibold text-on-orokin hover:bg-orokin-bright"
          >
            {lang === 'zh' ? '合併進度（推薦）' : 'Merge (Recommended)'}
          </button>
          <button
            type="button"
            onClick={() => confirmIncomingSync('overwrite')}
            className="flex-1 rounded-xl border border-danger/50 bg-danger/15 px-4 py-2.5 font-semibold text-danger hover:bg-danger/25"
          >
            {lang === 'zh' ? '覆蓋本機資料' : 'Overwrite Local'}
          </button>
        </div>
      </div>
    </ModalDialog>
  )
}
