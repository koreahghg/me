import { useEffect, useMemo, useState } from 'react'
import { EmailPopover } from './components/EmailPopover'
import { SocialLogo } from './components/SocialLogo'
import { ThemeToggle } from './components/ThemeToggle'
import { getVisibleSorted, profileConfig, type LinkItem } from './config/profile'

type Lang = 'ko' | 'en'

function SplitCircleMark({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <clipPath id="nf-upper">
          <polygon points="0,0 60,0 0,60" />
        </clipPath>
        <clipPath id="nf-lower">
          <polygon points="64,4 64,64 4,64" />
        </clipPath>
      </defs>
      <circle cx="29" cy="29" r="20" fill="currentColor" clipPath="url(#nf-upper)" />
      <circle cx="35" cy="35" r="20" fill="currentColor" clipPath="url(#nf-lower)" />
    </svg>
  )
}

function useLocalClock(timezone?: string) {
  const [time, setTime] = useState('')

  useEffect(() => {
    if (!timezone) return
    const update = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-GB', {
          timeZone: timezone,
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).format(new Date())
        setTime(formatted)
      } catch {
        setTime('')
      }
    }
    update()
    const id = setInterval(update, 30_000)
    return () => clearInterval(id)
  }, [timezone])

  return time
}

function isEmptyUrl(url?: string) {
  if (!url) return true
  const trimmed = url.trim()
  return trimmed === '' || trimmed === '#'
}

export function App() {
  const [lang, setLang] = useState<Lang>('ko')
  const [missingItem, setMissingItem] = useState<LinkItem | null>(null)

  const visibleLinks = useMemo(() => getVisibleSorted(profileConfig.links), [])
  const visibleSocials = useMemo(() => getVisibleSorted(profileConfig.socials), [])
  const localTime = useLocalClock(profileConfig.timezone)

  const displayName = lang === 'en' && profileConfig.nameEn ? profileConfig.nameEn : profileConfig.name
  const displayRole = lang === 'en' && profileConfig.roleEn ? profileConfig.roleEn : profileConfig.role
  const displayBio = lang === 'en' && profileConfig.bioEn ? profileConfig.bioEn : profileConfig.bio

  useEffect(() => {
    if (missingItem) {
      document.title = `404 — ${displayName}`
    } else {
      document.title = displayRole ? `${displayName} — ${displayRole}` : displayName
    }
    document.documentElement.lang = lang
  }, [displayName, displayRole, lang, missingItem])

  // Keyboard shortcuts: ESC returns from 404, 1-9 opens the matching link
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return
      }
      if (e.key === 'Escape' && missingItem) {
        setMissingItem(null)
        return
      }
      if (missingItem) return

      const num = Number(e.key)
      if (num >= 1 && num <= visibleLinks.length) {
        const link = visibleLinks[num - 1]
        if (!link) return
        if (isEmptyUrl(link.url)) {
          setMissingItem(link)
        } else {
          window.open(link.url, '_blank', 'noopener,noreferrer')
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [visibleLinks, missingItem])

  if (missingItem) {
    const itemLabel = lang === 'en' && missingItem.labelEn ? missingItem.labelEn : missingItem.label
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#fafaf9] px-6 text-center text-[#141413] dark:bg-[#111110] dark:text-[#ecece8]">
        <div className="max-w-[340px]">
          <div className="mb-6 flex justify-center text-neutral-900 dark:text-neutral-100">
            <SplitCircleMark className="h-7 w-7" />
          </div>

          <p className="text-[15px] font-medium tracking-[-0.015em]">
            {lang === 'en'
              ? `${itemLabel} is not connected yet.`
              : `${itemLabel} 페이지는 아직 연결되지 않았습니다.`}
          </p>

          <p className="mt-2.5 text-[13.5px] leading-relaxed text-neutral-500 dark:text-neutral-400">
            {lang === 'en'
              ? 'This link is currently empty or being prepared. Please check back later.'
              : '링크가 비어 있거나 준비 중입니다. 잠시 후 다시 들러주세요.'}
          </p>

          <button
            type="button"
            onClick={() => setMissingItem(null)}
            className="mt-7 cursor-pointer text-[13.5px] text-neutral-500 underline decoration-neutral-300 underline-offset-4 transition-colors hover:text-neutral-950 hover:decoration-neutral-900 dark:text-neutral-400 dark:decoration-neutral-700 dark:hover:text-neutral-100 dark:hover:decoration-neutral-300"
          >
            {lang === 'en' ? 'Back' : '돌아가기'}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#fafaf9] text-[#141413] dark:bg-[#111110] dark:text-[#ecece8]">
      <div className="mx-auto flex min-h-screen max-w-[480px] flex-col justify-between px-6 pt-12 pb-14 sm:pt-24 sm:pb-16">
        <div>
          {/* Header */}
          <header className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              {profileConfig.avatarUrl && (
                <img
                  src={profileConfig.avatarUrl}
                  alt={displayName}
                  className="mt-0.5 h-11 w-11 rounded-full object-cover"
                />
              )}
              <div>
                <h1 className="text-[16px] font-semibold tracking-[-0.02em]">
                  {displayName}
                </h1>
                {displayRole && (
                  <p className="mt-0.5 text-[13px] text-neutral-500 dark:text-neutral-400">
                    {displayRole}
                  </p>
                )}
                <p className="mt-2.5 text-[14px] leading-relaxed text-neutral-600 dark:text-neutral-300">
                  {displayBio}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-3 pt-0.5">
              <button
                type="button"
                onClick={() => setLang((prev) => (prev === 'ko' ? 'en' : 'ko'))}
                className="cursor-pointer text-[13px] text-neutral-400 transition-colors hover:text-neutral-900 dark:text-neutral-500 dark:hover:text-neutral-100"
              >
                {lang === 'ko' ? 'EN' : 'KR'}
              </button>
              <ThemeToggle />
            </div>
          </header>

          {/* Big Type Focus-Dim Link List */}
          <main className="mt-14 sm:mt-20">
            <nav aria-label="Links" className="group/list flex flex-col items-start">
              {visibleLinks.map((item, idx) => {
                const label = lang === 'en' && item.labelEn ? item.labelEn : item.label
                if (isEmptyUrl(item.url)) {
                  return (
                    <button
                      key={`${item.label}-${idx}`}
                      type="button"
                      onClick={() => setMissingItem(item)}
                      title={`Shortcut: ${idx + 1}`}
                      className="cursor-pointer py-1.5 text-left text-[26px] leading-[1.25] font-medium tracking-[-0.03em] transition-opacity duration-200 group-hover/list:opacity-25 hover:!opacity-100 sm:text-[32px]"
                    >
                      {label}
                    </button>
                  )
                }

                return (
                  <a
                    key={`${item.label}-${item.url}`}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`Shortcut: ${idx + 1}`}
                    className="py-1.5 text-[26px] leading-[1.25] font-medium tracking-[-0.03em] transition-opacity duration-200 group-hover/list:opacity-25 hover:!opacity-100 sm:text-[32px]"
                  >
                    {label}
                  </a>
                )
              })}
            </nav>
          </main>
        </div>

        {/* Bottom: Social + Gmail Logos (left) & Location/Clock (right) */}
        <footer className="mt-16 flex items-center justify-between gap-4 border-t border-neutral-200/70 pt-6 sm:mt-20 dark:border-neutral-800/70">
          <div className="flex flex-wrap items-center gap-4">
            {visibleSocials.map((item) => (
              <a
                key={item.platform}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={item.label}
                title={item.label}
                className="text-neutral-400 transition-colors hover:text-neutral-950 dark:text-neutral-500 dark:hover:text-neutral-100"
              >
                <SocialLogo platform={item.platform} className="h-[17px] w-[17px]" />
              </a>
            ))}
            {profileConfig.email && (
              <EmailPopover email={profileConfig.email} lang={lang} />
            )}
          </div>

          {profileConfig.location && localTime && (
            <span className="shrink-0 font-mono text-[12.5px] text-neutral-400 tabular-nums dark:text-neutral-500">
              {profileConfig.location} {localTime}
            </span>
          )}
        </footer>
      </div>
    </div>
  )
}

export default App
