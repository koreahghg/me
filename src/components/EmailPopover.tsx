import { useEffect, useRef, useState } from 'react'

interface EmailPopoverProps {
  email: string
  lang: 'ko' | 'en'
}

function GmailLogo({ className = 'h-[17px] w-[17px]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 4.236-8 5.333-8-5.333V6l8 5.333L20 6v2.236z" />
    </svg>
  )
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
        className="flex cursor-pointer items-center text-neutral-400 transition-colors hover:text-neutral-950 dark:text-neutral-500 dark:hover:text-neutral-100"
      >
        <GmailLogo className="h-[18px] w-[18px]" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute bottom-full left-0 z-30 mb-3 w-56 border border-neutral-200 bg-[#fafaf9] py-1 text-[13px] shadow-[0_8px_24px_-12px_rgba(0,0,0,0.18)] dark:border-neutral-800 dark:bg-[#161615] dark:shadow-none"
        >
          <div className="truncate px-3.5 py-2 font-mono text-[11.5px] text-neutral-400 dark:text-neutral-500">
            {email}
          </div>

          <div className="mb-1 border-t border-neutral-200/80 dark:border-neutral-800" />

          <a
            role="menuitem"
            href={gmailUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className="flex items-center justify-between px-3.5 py-2 text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-300 dark:hover:bg-neutral-800/80 dark:hover:text-white"
          >
            <span>{lang === 'en' ? 'Compose in Gmail' : 'Gmail로 바로 쓰기'}</span>
            <span className="text-[11px] text-neutral-400">↗</span>
          </a>

          <a
            role="menuitem"
            href={`mailto:${email}`}
            onClick={() => setOpen(false)}
            className="flex items-center justify-between px-3.5 py-2 text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-300 dark:hover:bg-neutral-800/80 dark:hover:text-white"
          >
            <span>{lang === 'en' ? 'Open Mail app' : '메일 앱으로 열기'}</span>
            <span className="text-[11px] text-neutral-400">↗</span>
          </a>

          <div className="my-1 border-t border-neutral-200/80 dark:border-neutral-800" />

          <button
            role="menuitem"
            type="button"
            onClick={copyEmail}
            className="flex w-full cursor-pointer items-center justify-between px-3.5 py-2 text-left text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-300 dark:hover:bg-neutral-800/80 dark:hover:text-white"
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
