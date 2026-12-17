import { useMemo, useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { RESOURCE_GUIDES } from '../../data/curated/resources'
import { useAppStore } from '../../hooks/useAppStore'
import type { ResourceGuide } from '../../types/warframe'
import { createDemoInventoryCanvas } from '../../utils/ocrEngine'
import { parseResourceInventoryText } from '../../utils/resourceOcrParser'
import { ModalDialog } from '../common/ModalDialog'
import { OcrScannerBox } from '../common/OcrScannerBox'

interface EditableResourceRow {
  resource: ResourceGuide
  count: number
  selected: boolean
}

export function ResourceOcrModal({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const { lang, upsertFarmCounts } = useAppStore()
  const [rawText, setRawText] = useState('')
  const [syncMode, setSyncMode] = useState<'set' | 'add'>('set')
  const [isScanning, setIsScanning] = useState(false)
  const [overrides, setOverrides] = useState<Record<string, { count?: number; selected?: boolean }>>({})

  const parsedRows = useMemo<EditableResourceRow[]>(() => {
    if (!rawText.trim()) return []
    const hits = parseResourceInventoryText(rawText, RESOURCE_GUIDES)
    return hits.map((h) => ({
      resource: h.resource,
      count: overrides[h.resource.id]?.count ?? h.detectedCount,
      selected: overrides[h.resource.id]?.selected ?? true,
    }))
  }, [rawText, overrides])

  const handleSync = () => {
    const chosen = parsedRows
      .filter((r) => r.selected)
      .map((r) => ({ resource: r.resource, count: r.count, mode: syncMode }))
    if (chosen.length === 0) return
    upsertFarmCounts(chosen)
    setRawText('')
    setOverrides({})
    onClose()
  }

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={lang === 'zh' ? '截圖盤點資源庫存 (端側 OCR)' : 'Inventory Resource Scanner (Client OCR)'}
      subtitle={
        lang === 'zh'
          ? '拍下或上傳鑄造廠／倉庫材料截圖，全本機端自動辨識持有數量並同步至「待農清單」。'
          : 'Snap or upload a Foundry/Inventory screenshot to detect resource counts locally in your browser.'
      }
      variant="sheet"
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-4">
        <OcrScannerBox
          uploadLabelZh="上傳倉庫截圖"
          uploadLabelEn="Upload Screenshot"
          previewAltZh="資源 OCR 預覽圖"
          previewAltEn="Resource OCR preview"
          createDemoCanvas={createDemoInventoryCanvas}
          onRecognizedText={(text) => {
            setOverrides({})
            setRawText(text)
          }}
          onScanningChange={setIsScanning}
        />

        <div className="space-y-1.5">
          <label className="block text-[11px] font-medium text-ink-muted">
            {lang === 'zh'
              ? '辨識文字結果（可手動微調或直接貼上資源數量）：'
              : 'Recognized OCR text (editable):'}
          </label>
          <textarea
            rows={4}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder={
              lang === 'zh'
                ? '例如：\nOrokin Cell 14\nArgon Crystal 3\n奧羅金電池 14'
                : 'e.g.\nOrokin Cell 14\nArgon Crystal 3\nEndo 12,500'
            }
            className="w-full rounded-xl border border-border bg-surface p-3 font-mono text-xs text-ink placeholder:text-ink-muted focus:border-orokin focus:outline-none"
          />
        </div>

        {parsedRows.length > 0 && (
          <div className="rounded-xl border border-border bg-card p-3.5 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-bold text-success">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>
                  {lang === 'zh'
                    ? `辨識到 ${parsedRows.length} 項資源`
                    : `Detected ${parsedRows.length} Resource(s)`}
                </span>
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSyncMode('set')}
                  className={`rounded-lg border px-2 py-1 text-[11px] font-semibold ${
                    syncMode === 'set'
                      ? 'border-orokin bg-orokin/15 text-orokin-bright'
                      : 'border-border bg-surface text-ink-muted'
                  }`}
                >
                  {lang === 'zh' ? '覆寫持有量 (Set)' : 'Overwrite (Set)'}
                </button>
                <button
                  type="button"
                  onClick={() => setSyncMode('add')}
                  className={`rounded-lg border px-2 py-1 text-[11px] font-semibold ${
                    syncMode === 'add'
                      ? 'border-orokin bg-orokin/15 text-orokin-bright'
                      : 'border-border bg-surface text-ink-muted'
                  }`}
                >
                  {lang === 'zh' ? '累加持有量 (Add)' : 'Add Delta (+)'}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              {parsedRows.map((row) => (
                <div
                  key={row.resource.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-border bg-surface px-3 py-2"
                >
                  <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={row.selected}
                      onChange={(e) =>
                        setOverrides((prev) => ({
                          ...prev,
                          [row.resource.id]: { ...prev[row.resource.id], selected: e.target.checked },
                        }))
                      }
                      className="accent-orokin"
                    />
                    <span className="truncate font-bold text-ink">
                      {lang === 'zh'
                        ? `${row.resource.name.zh} (${row.resource.name.en})`
                        : row.resource.name.en}
                    </span>
                  </label>

                  <input
                    type="number"
                    min={0}
                    value={row.count}
                    onChange={(e) => {
                      const val = Math.max(0, Number.parseInt(e.target.value || '0', 10) || 0)
                      setOverrides((prev) => ({
                        ...prev,
                        [row.resource.id]: { ...prev[row.resource.id], count: val },
                      }))
                    }}
                    className="w-24 rounded-lg border border-border bg-card px-2 py-1 text-right font-mono text-xs font-bold text-orokin-bright focus:border-orokin focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-border bg-surface px-4 py-2 text-xs font-semibold text-ink-muted hover:text-ink"
          >
            {lang === 'zh' ? '取消' : 'Cancel'}
          </button>
          <button
            type="button"
            disabled={isScanning || parsedRows.filter((r) => r.selected).length === 0}
            onClick={handleSync}
            className="inline-flex items-center gap-1.5 rounded-xl bg-orokin px-4 py-2 text-xs font-semibold text-on-orokin hover:bg-orokin-bright disabled:opacity-50"
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{lang === 'zh' ? '同步至待農清單' : 'Sync to Farming List'}</span>
          </button>
        </div>
      </div>
    </ModalDialog>
  )
}
