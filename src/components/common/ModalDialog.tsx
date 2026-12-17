import { useEffect, useId, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'

interface ModalDialogProps {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  variant?: 'modal' | 'sheet'
  maxWidthClass?: string
  children: ReactNode
}

export function ModalDialog({
  open,
  onClose,
  title,
  subtitle,
  variant = 'modal',
  maxWidthClass = 'max-w-xl',
  children,
}: ModalDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const pressedOutsideRef = useRef(false)

  useEffect(() => {
    const el = dialogRef.current
    if (!el) return
    if (open && !el.open) {
      el.showModal()
    } else if (!open && el.open) {
      el.close()
    }
  }, [open])

  useEffect(() => {
    const el = dialogRef.current
    if (!el) return

    const handleClose = () => {
      el.returnValue = ''
      onClose()
    }
    el.addEventListener('close', handleClose)
    return () => el.removeEventListener('close', handleClose)
  }, [onClose])

  // Light-dismiss fallback for browsers lacking <dialog closedby="any">
  useEffect(() => {
    const el = dialogRef.current
    if (!el || 'closedBy' in HTMLDialogElement.prototype) return

    const isOutside = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
    }

    const onDown = (e: PointerEvent) => {
      pressedOutsideRef.current = isOutside(e)
    }
    const onUp = (e: PointerEvent) => {
      if (pressedOutsideRef.current && isOutside(e)) {
        el.close()
      }
      pressedOutsideRef.current = false
    }

    el.addEventListener('pointerdown', onDown)
    el.addEventListener('pointerup', onUp)
    return () => {
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointerup', onUp)
    }
  }, [])

  const SHEET_WIDTH_MAP: Record<string, string> = {
    'max-w-md': 'md:max-w-md',
    'max-w-xl': 'md:max-w-xl',
    'max-w-2xl': 'md:max-w-2xl',
  }
  const widthClasses =
    variant === 'sheet' ? (SHEET_WIDTH_MAP[maxWidthClass] ?? 'md:max-w-xl') : maxWidthClass

  const positionClasses =
    variant === 'sheet'
      ? 'm-0 mt-auto w-full max-w-full rounded-t-2xl md:m-auto md:w-[calc(100%-2rem)] md:rounded-2xl'
      : 'm-auto w-[calc(100%-1.5rem)] rounded-2xl'

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby={titleId}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault()
          dialogRef.current?.close()
        }
      }}
      className={`${positionClasses} ${widthClasses} border border-border bg-surface-elevated p-0 shadow-2xl open:flex open:flex-col max-h-[88dvh]`}
    >
      <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-3.5 sm:px-5">
        <div className="min-w-0">
          <h2 id={titleId} className="text-base font-bold text-ink sm:text-lg">
            {title}
          </h2>
          {subtitle && <p className="mt-0.5 text-xs text-ink-muted">{subtitle}</p>}
        </div>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-ink-muted hover:border-orokin hover:text-ink"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-4 sm:p-5">{children}</div>
    </dialog>
  )
}
