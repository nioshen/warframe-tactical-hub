import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { useAppStore } from '../../hooks/useAppStore'
import type { BilingualText } from '../../types/warframe'
import { UI_STRINGS, pickText, pickSubText } from '../../i18n/translations'

export function BilingualTextLine({
  text,
  className = '',
  subClassName = 'text-xs text-ink-muted',
  inline = false,
}: {
  text: BilingualText
  className?: string
  subClassName?: string
  inline?: boolean
}) {
  const { lang } = useAppStore()
  const primary = pickText(text, lang)
  const secondary = pickSubText(text, lang)

  if (inline) {
    return (
      <span className={className}>
        {primary}{' '}
        {primary !== secondary && (
          <span className={`font-normal ${subClassName}`}>· {secondary}</span>
        )}
      </span>
    )
  }

  return (
    <span className={`inline-flex flex-col ${className}`}>
      <span>{primary}</span>
      {primary !== secondary && <span className={subClassName}>{secondary}</span>}
    </span>
  )
}

export function CopyButton({
  value,
  label,
  className = '',
}: {
  value: string
  label?: string
  className?: string
}) {
  const { lang } = useAppStore()
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // Fallback for restricted clipboard contexts
      const ta = document.createElement('textarea')
      ta.value = value
      document.body.appendChild(ta)
      ta.select()
      document.execCommand('copy')
      document.body.removeChild(ta)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
        copied
          ? 'border-success/50 bg-success/15 text-success'
          : 'border-border bg-card text-ink hover:border-orokin hover:text-orokin-bright'
      } ${className}`}
    >
      {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
      <span>{copied ? pickText(UI_STRINGS.actions.copied, lang) : label ?? pickText(UI_STRINGS.actions.copyRecruit, lang)}</span>
    </button>
  )
}
