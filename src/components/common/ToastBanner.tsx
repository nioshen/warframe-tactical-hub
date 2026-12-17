import { RotateCcw, X } from 'lucide-react'
import { useAppStore } from '../../hooks/useAppStore'

export function ToastBanner() {
  const { toast, dismissToast } = useAppStore()
  if (!toast) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed left-1/2 bottom-20 md:bottom-6 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center justify-between gap-3 rounded-xl border border-orokin/50 bg-surface-elevated/95 px-3.5 py-2.5 text-xs text-ink shadow-2xl backdrop-blur-md"
    >
      <span className="truncate font-medium">{toast.message}</span>
      <div className="flex shrink-0 items-center gap-1.5">
        {toast.onUndo && (
          <button
            type="button"
            onClick={() => {
              toast.onUndo?.()
              dismissToast()
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-orokin/50 bg-orokin/15 px-2.5 py-1 text-[11px] font-bold text-orokin-bright hover:bg-orokin/25"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>{toast.undoLabel ?? 'Undo'}</span>
          </button>
        )}
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Dismiss notification"
          className="rounded-lg p-1 text-ink-muted hover:text-ink"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
