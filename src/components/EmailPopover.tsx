import { useEffect, useRef, useState } from 'react'

interface EmailPopoverProps {
  email: string
  lang: 'ko' | 'en'
}

export function EmailPopover({ email, lang }: EmailPopoverProps) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('mousedown', onPointerDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('mousedown', onPointerDown)
    }
  }, [open])

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      setTimeout(() => {
        setCopied(false)
        setOpen(false)
      }, 900)
    } catch {
      window.location.href = `mailto:${email}`
    }
  }

  const gmailUrl = `https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(email)}`

  return (
    <div ref={containerRef} className="relative flex items-center">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={`Gmail (${email})`}
        title={email}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex cursor-pointer items-center text-[15px] font-medium text-ink underline decoration-rule underline-offset-4 transition-colors hover:decoration-ink"
      >
        <span>{email}</span>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute bottom-full left-0 z-30 mb-3 w-56 overflow-hidden rounded-lg border border-rule bg-raised py-1 text-[13px] shadow-[0_8px_24px_-12px_rgba(0,0,0,0.25)]"
        >
          <div className="truncate px-3.5 py-2 font-mono text-[11.5px] text-sub">
            {email}
          </div>

          <div className="mb-1 border-t border-rule" />

          <a
            role="menuitem"
            href={gmailUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="flex items-center justify-between px-3.5 py-2 text-ink transition-colors hover:bg-paper"
          >
            <span>{lang === 'en' ? 'Compose in Gmail' : 'Gmail로 바로 쓰기'}</span>
            <span className="text-[11px] text-sub">↗</span>
          </a>

          <a
            role="menuitem"
            href={`mailto:${email}`}
            onClick={() => setOpen(false)}
            className="flex items-center justify-between px-3.5 py-2 text-ink transition-colors hover:bg-paper"
          >
            <span>{lang === 'en' ? 'Open Mail app' : '메일 앱으로 열기'}</span>
            <span className="text-[11px] text-sub">↗</span>
          </a>

          <div className="my-1 border-t border-rule" />

          <button
            role="menuitem"
            type="button"
            onClick={copyEmail}
            className="flex w-full cursor-pointer items-center justify-between px-3.5 py-2 text-left text-ink transition-colors hover:bg-paper"
          >
            <span>
              {copied
                ? lang === 'en'
                  ? 'Copied'
                  : '복사됨'
                : lang === 'en'
                  ? 'Copy address'
                  : '주소 복사'}
            </span>
          </button>
        </div>
      )}
    </div>
  )
}
