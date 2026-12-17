import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { AlertTriangle, Camera, ImageUp, Loader2, Sparkles } from 'lucide-react'
import { useAppStore } from '../../hooks/useAppStore'
import { runClientOcr, type OcrLangMode } from '../../utils/ocrEngine'

export function OcrScannerBox({
  uploadLabelZh,
  uploadLabelEn,
  previewAltZh,
  previewAltEn,
  createDemoCanvas,
  onRecognizedText,
  onScanningChange,
}: {
  uploadLabelZh: string
  uploadLabelEn: string
  previewAltZh: string
  previewAltEn: string
  createDemoCanvas: () => HTMLCanvasElement
  onRecognizedText: (text: string) => void
  onScanningChange?: (scanning: boolean) => void
}) {
  const { lang } = useAppStore()
  const [langMode, setLangMode] = useState<OcrLangMode>('eng')
  const [invertDarkUi, setInvertDarkUi] = useState(true)
  const [isScanning, setIsScanning] = useState(false)
  const [ocrProgress, setOcrProgress] = useState<{ status: string; pct: number } | null>(null)
  const [ocrError, setOcrError] = useState<string | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  const uploadInputRef = useRef<HTMLInputElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)
  const blobUrlRef = useRef<string | null>(null)

  useEffect(() => {
    return () => {
      if (blobUrlRef.current) {
        URL.revokeObjectURL(blobUrlRef.current)
      }
    }
  }, [])

  const updateScanning = (next: boolean) => {
    setIsScanning(next)
    onScanningChange?.(next)
  }

  const executeOcr = async (source: File | HTMLCanvasElement, previewDataUrl?: string) => {
    updateScanning(true)
    setOcrError(null)
    setOcrProgress({ status: 'initializing', pct: 0 })

    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current)
      blobUrlRef.current = null
    }
    if (previewDataUrl) {
      setPreviewUrl(previewDataUrl)
    } else if (source instanceof File) {
      const nextUrl = URL.createObjectURL(source)
      blobUrlRef.current = nextUrl
      setPreviewUrl(nextUrl)
    }

    try {
      const text = await runClientOcr(source, {
        langMode,
        invertDarkUi,
        onProgress: (status, pct) => setOcrProgress({ status, pct }),
      })
      if (!text.trim()) {
        setOcrError(
          lang === 'zh'
            ? '未辨識到清晰文字，請試著裁切文字區域或切換「暗色畫面反白增強」後重試。'
            : 'No readable text detected. Try cropping closer to the text or toggling contrast boost.'
        )
      } else {
        onRecognizedText(text.trim())
      }
    } catch (err) {
      setOcrError(
        err instanceof Error
          ? err.message
          : lang === 'zh'
            ? 'OCR 辨識失敗，請確認網路可載入語言包後重試。'
            : 'OCR failed. Ensure network access for Tesseract language data and retry.'
      )
    } finally {
      updateScanning(false)
      setOcrProgress(null)
    }
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    void executeOcr(file)
  }

  const handleDemoOcr = () => {
    const canvas = createDemoCanvas()
    void executeOcr(canvas, canvas.toDataURL('image/png'))
  }

  return (
    <div className="rounded-xl border border-border bg-surface/80 p-3.5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5">
          <span className="text-ink-muted">{lang === 'zh' ? '辨識語言：' : 'OCR Language:'}</span>
          <button
            type="button"
            disabled={isScanning}
            onClick={() => setLangMode('eng')}
            className={`rounded-lg border px-2 py-1 font-medium transition-colors ${
              langMode === 'eng'
                ? 'border-orokin bg-orokin/15 text-orokin-bright'
                : 'border-border bg-card text-ink-muted hover:text-ink'
            }`}
          >
            {lang === 'zh' ? '英文介面 (較快)' : 'English (Fast)'}
          </button>
          <button
            type="button"
            disabled={isScanning}
            onClick={() => setLangMode('eng+chi_tra')}
            className={`rounded-lg border px-2 py-1 font-medium transition-colors ${
              langMode === 'eng+chi_tra'
                ? 'border-orokin bg-orokin/15 text-orokin-bright'
                : 'border-border bg-card text-ink-muted hover:text-ink'
            }`}
          >
            {lang === 'zh' ? '繁中＋英文' : 'TC + EN'}
          </button>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-ink-muted">
          <input
            type="checkbox"
            checked={invertDarkUi}
            disabled={isScanning}
            onChange={(e) => setInvertDarkUi(e.target.checked)}
            className="accent-orokin"
          />
          <span>{lang === 'zh' ? '暗色畫面反白增強' : 'Dark UI Contrast Boost'}</span>
        </label>
      </div>

      <input
        ref={uploadInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={isScanning}
          onClick={() => uploadInputRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-orokin px-3 py-2 text-xs font-semibold text-on-orokin hover:bg-orokin-bright disabled:opacity-50"
        >
          <ImageUp className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{lang === 'zh' ? uploadLabelZh : uploadLabelEn}</span>
        </button>

        <button
          type="button"
          disabled={isScanning}
          onClick={() => cameraInputRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-xs font-semibold text-ink hover:border-orokin disabled:opacity-50"
        >
          <Camera className="h-3.5 w-3.5 text-void" aria-hidden="true" />
          <span>{lang === 'zh' ? '手機拍照' : 'Take Photo'}</span>
        </button>

        <button
          type="button"
          disabled={isScanning}
          onClick={handleDemoOcr}
          className="inline-flex items-center gap-1.5 rounded-xl border border-void/40 bg-void/10 px-3 py-2 text-xs font-semibold text-void hover:bg-void/20 disabled:opacity-50"
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{lang === 'zh' ? '一鍵模擬截圖實測' : 'Run Demo OCR'}</span>
        </button>
      </div>

      <p className="text-[11px] text-ink-muted">
        {lang === 'zh'
          ? '拍攝小技巧：只裁切 Mod 名稱或倉庫數字區域、避開螢幕反光可大幅提升辨識準確率。'
          : 'Tip: Crop closely to mod names or inventory counts and avoid screen glare for best accuracy.'}
      </p>

      {previewUrl && (
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <img
            src={previewUrl}
            alt={lang === 'zh' ? previewAltZh : previewAltEn}
            className="max-h-40 w-full object-contain"
          />
        </div>
      )}

      {isScanning && ocrProgress && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-ink-muted">
            <span className="inline-flex items-center gap-1.5 font-medium text-orokin-bright">
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              <span>{ocrProgress.status}</span>
            </span>
            <span className="font-mono">{ocrProgress.pct}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-card">
            <div
              className="h-full bg-orokin transition-all"
              style={{ width: `${Math.max(5, ocrProgress.pct)}%` }}
            />
          </div>
        </div>
      )}

      {ocrError && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-2.5 text-xs text-amber-800 dark:text-amber-300">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{ocrError}</span>
        </div>
      )}
    </div>
  )
}
