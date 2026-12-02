import { useEffect, useMemo, useState } from 'react'
import { EmailPopover } from './components/EmailPopover'
import { ThemeToggle } from './components/ThemeToggle'
import { getVisibleSorted, profileConfig, type LinkItem } from './config/profile'

type Lang = 'ko' | 'en'

function useLocalClock(timezone?: string) {
  const [time, setTime] = useState('')
  useEffect(() => {
    if (!timezone) return
    const update = () => {
      try {
        setTime(
          new Intl.DateTimeFormat('en-GB', {
            timeZone: timezone,
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
          }).format(new Date()),
        )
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

function hostOf(url: string) {
  try {
    const u = new URL(url)
    return (u.host + u.pathname).replace(/\/$/, '')
  } catch {
    return url
  }
}

export function App() {
  const [lang, setLang] = useState<Lang>('ko')
  const links = useMemo(() => getVisibleSorted(profileConfig.links), [])
  const clock = useLocalClock(profileConfig.timezone)

  const t = (ko: string, en: string) => (lang === 'en' ? en : ko)
  const name = lang === 'en' && profileConfig.nameEn ? profileConfig.nameEn : profileConfig.name
  const role = lang === 'en' && profileConfig.roleEn ? profileConfig.roleEn : profileConfig.role
  const bio = lang === 'en' && profileConfig.bioEn ? profileConfig.bioEn : profileConfig.bio
  const labelOf = (item: LinkItem) => (lang === 'en' && item.labelEn ? item.labelEn : item.label)

  useEffect(() => {
    document.title = role ? `${name} — ${role}` : name
    document.documentElement.lang = lang
  }, [name, role, lang])

  // 숫자키 1–9로 링크 열기
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return
      const item = links[Number(e.key) - 1]
      if (item && !isEmptyUrl(item.url)) window.open(item.url, '_blank', 'noopener,noreferrer')
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [links])

  return (
    <div className="min-h-screen bg-paper break-keep text-ink selection:bg-ink selection:text-paper">
      <div className="mx-auto flex min-h-screen max-w-[520px] flex-col px-6 pt-20 pb-10 sm:pt-32">
        <main className="fade-in">
          {/* 소개 */}
          <h1 className="text-[28px] leading-tight font-bold tracking-[-0.03em]">{name}</h1>
          {role && <p className="mt-1.5 text-[14px] text-sub">{role}</p>}
          <p className="mt-6 text-[16px] leading-[1.75] text-ink/80">{bio}</p>

          {/* 링크 */}
          <section className="mt-14">
            <h2 className="text-[12.5px] font-medium text-sub">{t('링크', 'Links')}</h2>
            <nav aria-label="Links" className="mt-3 border-t border-rule">
              {links.map((item, idx) => {
                const empty = isEmptyUrl(item.url)
                const row = 'flex items-baseline justify-between gap-4 border-b border-rule py-4'
                if (empty) {
                  return (
                    <div key={`${item.label}-${idx}`} className={row}>
                      <span className="text-[16px] font-semibold text-sub">{labelOf(item)}</span>
                      <span className="text-[13px] text-sub">{t('준비 중', 'Soon')}</span>
                    </div>
                  )
                }
                return (
                  <a
                    key={`${item.label}-${idx}`}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`group ${row}`}
                  >
                    <span className="text-[16px] font-semibold tracking-[-0.01em]">{labelOf(item)}</span>
                    <span className="flex min-w-0 items-baseline gap-1.5 text-[13px] text-sub transition-colors group-hover:text-ink">
                      <span className="truncate">{hostOf(item.url)}</span>
                      <span className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                        ↗
                      </span>
                    </span>
                  </a>
                )
              })}
            </nav>
          </section>

          {/* 연락 */}
          {profileConfig.email && (
            <section className="mt-12">
              <h2 className="text-[12.5px] font-medium text-sub">{t('연락', 'Contact')}</h2>
              <div className="mt-3">
                <EmailPopover email={profileConfig.email} lang={lang} />
              </div>
            </section>
          )}
        </main>

        <footer className="mt-auto flex items-center justify-between pt-20 text-[12.5px] text-sub">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setLang((p) => (p === 'ko' ? 'en' : 'ko'))}
              className="cursor-pointer transition-colors hover:text-ink"
            >
              {lang === 'ko' ? 'English' : '한국어'}
            </button>
            <ThemeToggle />
          </div>
          {profileConfig.location && clock && (
            <span className="tabular-nums">
              {profileConfig.location} {clock}
            </span>
          )}
        </footer>
      </div>
    </div>
  )
}

export default App
