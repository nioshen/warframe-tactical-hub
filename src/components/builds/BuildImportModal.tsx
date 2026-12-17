import { useMemo, useState } from 'react'
import { AlertTriangle, Camera, CheckCircle2, ClipboardPaste, Sparkles } from 'lucide-react'
import { CATALOG_ARCANES } from '../../data/curated/arcanes'
import { useAppStore } from '../../hooks/useAppStore'
import { pickText } from '../../i18n/translations'
import type { CatalogMod, CatalogWarframe, CatalogWeapon } from '../../types/warframe'
import { parseCommunityBuildText, type ParsedCommunityBuild } from '../../utils/buildImporter'
import { createDemoArsenalCanvas } from '../../utils/ocrEngine'
import { ModalDialog } from '../common/ModalDialog'
import { OcrScannerBox } from '../common/OcrScannerBox'

const SAMPLE_EN_OVERFRAME = `https://overframe.gg/build/466702/torid/torid-incarnon/
Galvanized Chamber
Galvanized Aptitude
Critical Delay
Vital Sense
Rime Rounds
Hunter Munitions
Vile Acceleration
Serration
Primary Merciless`

const SAMPLE_ZH_REVENANT = `Revenant Prime
成長之力
堅忍不拔
盲怒
瞬時堅毅
持久力 Prime
心智偏狹
川流不息 Prime
翻滾防護
異化
熔火增強
蛻化 增強`

export function BuildImportModal({
  open,
  onClose,
  warframes,
  weapons,
  mods,
  onApply,
}: {
  open: boolean
  onClose: () => void
  warframes: CatalogWarframe[]
  weapons: CatalogWeapon[]
  mods: CatalogMod[]
  onApply: (parsed: ParsedCommunityBuild) => void
}) {
  const { lang } = useAppStore()
  const [mode, setMode] = useState<'text' | 'ocr'>('text')
  const [rawText, setRawText] = useState('')
  const [isScanning, setIsScanning] = useState(false)

  const modMap = useMemo(() => new Map(mods.map((m) => [m.id, m])), [mods])

  const parsed = useMemo(() => {
    if (!rawText.trim()) return null
    return parseCommunityBuildText(rawText, {
      warframes,
      weapons,
      mods,
      arcanes: CATALOG_ARCANES,
    })
  }, [rawText, warframes, weapons, mods])

  const handleConfirm = () => {
    if (!parsed) return
    onApply(parsed)
    setRawText('')
    onClose()
  }

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={lang === 'zh' ? '匯入社群配卡（Overframe / 文字 / 截圖 OCR）' : 'Import Build (URL / Text / OCR)'}
      subtitle={
        lang === 'zh'
          ? '貼上 Overframe 連結、文字清單，或直接上傳／拍攝軍械庫配卡截圖自動轉譯填入雙語卡槽！'
          : 'Paste an Overframe URL, mod list, or scan an Arsenal screenshot via client-side OCR.'
      }
      variant="sheet"
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-4">
        {/* Segmented Mode Switcher */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode('text')}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
              mode === 'text'
                ? 'border-orokin bg-orokin text-on-orokin'
                : 'border-border bg-surface text-ink-muted hover:text-ink'
            }`}
          >
            <ClipboardPaste className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{lang === 'zh' ? '貼上文字 / 網址' : 'Text / URL'}</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('ocr')}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
              mode === 'ocr'
                ? 'border-orokin bg-orokin text-on-orokin'
                : 'border-border bg-surface text-ink-muted hover:text-ink'
            }`}
          >
            <Camera className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{lang === 'zh' ? '拍照 / 截圖辨識 (OCR)' : 'Photo / Screenshot OCR'}</span>
          </button>
        </div>

        {mode === 'text' ? (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-ink-muted">{lang === 'zh' ? '快速測試範例：' : 'Load Example:'}</span>
            <button
              type="button"
              onClick={() => setRawText(SAMPLE_EN_OVERFRAME)}
              className="rounded-lg border border-border bg-surface px-2.5 py-1 text-xs font-medium text-ink hover:border-orokin"
            >
              {lang === 'zh' ? '範例 1：Overframe Torid (英文)' : 'Example 1: Overframe Torid (EN)'}
            </button>
            <button
              type="button"
              onClick={() => setRawText(SAMPLE_ZH_REVENANT)}
              className="rounded-lg border border-border bg-surface px-2.5 py-1 text-xs font-medium text-ink hover:border-orokin"
            >
              {lang === 'zh' ? '範例 2：Revenant Prime (繁中)' : 'Example 2: Revenant Prime (ZH)'}
            </button>
          </div>
        ) : (
          <OcrScannerBox
            uploadLabelZh="上傳配卡截圖"
            uploadLabelEn="Upload Screenshot"
            previewAltZh="配卡 OCR 預覽圖"
            previewAltEn="Build OCR preview"
            createDemoCanvas={createDemoArsenalCanvas}
            onRecognizedText={(text) => setRawText(text)}
            onScanningChange={setIsScanning}
          />
        )}

        <textarea
          rows={6}
          value={rawText}
          onChange={(e) => setRawText(e.target.value)}
          placeholder={
            lang === 'zh'
              ? '貼上例如：\nhttps://overframe.gg/build/.../torid/...\nGalvanized Chamber\nCritical Delay\nVital Sense\n或切換上方「拍照 / 截圖辨識 (OCR)」自動填入...'
              : 'Paste Overframe URL / mod list, or use Screenshot OCR above to auto-fill...'
          }
          className="w-full rounded-xl border border-border bg-surface p-3 font-mono text-xs text-ink placeholder:text-ink-muted focus:border-orokin focus:outline-none"
        />

        {parsed && (
          <div className="rounded-xl border border-border bg-card p-3.5 space-y-2.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 font-bold text-orokin-bright">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>
                  {parsed.itemId
                    ? (lang === 'zh'
                        ? `辨識裝備：${parsed.itemNameZh} (${parsed.itemNameEn})`
                        : `Detected Item: ${parsed.itemNameEn} (${parsed.itemNameZh})`)
                    : (lang === 'zh'
                        ? '未指定裝備（將僅套用解析到的 Mod 至目前裝備）'
                        : 'No item header detected (will apply Mods to current item)')}
                </span>
              </div>
              <span className="inline-flex items-center gap-1 rounded-lg bg-success/15 px-2 py-0.5 font-semibold text-success">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {lang === 'zh' ? `成功匹配 ${parsed.matchedCount} 項` : `${parsed.matchedCount} Matched`}
                </span>
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {parsed.auraOrStanceId && (
                <span className="rounded-md border border-orokin/50 bg-orokin/10 px-2 py-0.5 font-medium text-orokin-bright">
                  Aura/Stance: {modMap.get(parsed.auraOrStanceId)?.[lang === 'zh' ? 'nameZh' : 'nameEn'] ?? parsed.auraOrStanceId}
                </span>
              )}
              {parsed.exilusId && (
                <span className="rounded-md border border-void/40 bg-void/10 px-2 py-0.5 font-medium text-void">
                  Exilus: {modMap.get(parsed.exilusId)?.[lang === 'zh' ? 'nameZh' : 'nameEn'] ?? parsed.exilusId}
                </span>
              )}
              {parsed.slotModIds.filter(Boolean).map((mId, idx) => {
                const mod = mId ? modMap.get(mId) : null
                return (
                  <span key={`${mId}-${idx}`} className="rounded-md border border-border bg-surface px-2 py-0.5 text-ink">
                    {mod ? (lang === 'zh' ? mod.nameZh : mod.nameEn) : mId}
                  </span>
                )
              })}
              {parsed.arcaneIds.filter(Boolean).map((aId) => {
                const arc = CATALOG_ARCANES.find((a) => a.id === aId)
                return (
                  <span key={aId} className="rounded-md border border-purple-500/40 bg-purple-500/10 px-2 py-0.5 text-purple-700 dark:text-purple-300">
                    {arc ? pickText(arc.name, lang) : aId}
                  </span>
                )
              })}
            </div>

            {parsed.unmatchedLines.length > 0 && (
              <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-2 text-[11px] text-amber-800 dark:text-amber-300">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <div>
                  <span className="font-semibold">
                    {lang === 'zh' ? '以下詞條無法識別（已略過）：' : 'Unmatched lines skipped: '}
                  </span>
                  <span>{parsed.unmatchedLines.join(', ')}</span>
                </div>
              </div>
            )}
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
            disabled={isScanning || !parsed || (parsed.matchedCount === 0 && !parsed.itemId)}
            onClick={handleConfirm}
            className="inline-flex items-center gap-1.5 rounded-xl bg-orokin px-4 py-2 text-xs font-semibold text-on-orokin hover:bg-orokin-bright disabled:opacity-50"
          >
            <ClipboardPaste className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{lang === 'zh' ? '套用至模擬器' : 'Apply to Simulator'}</span>
          </button>
        </div>
      </div>
    </ModalDialog>
  )
}
