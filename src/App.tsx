import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { EmailPopover } from './components/EmailPopover'
import { ThemeToggle } from './components/ThemeToggle'
import { getVisibleSorted, profileConfig, type LinkItem } from './config/profile'

type Lang = 'ko' | 'en'

const HOST = 'me'
const USER = (profileConfig.nameEn ?? 'guest').toLowerCase().replace(/\s+/g, '')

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

function slugOf(item: LinkItem) {
  return (item.labelEn ?? item.label).toLowerCase().replace(/\s+/g, '-')
}

function Prompt() {
  return (
    <span className="shrink-0">
      <span className="text-ok">
        {USER}@{HOST}
      </span>
      <span className="text-sub">:~$</span>{' '}
    </span>
  )
}

/** 부팅 로그처럼 delay(ms) 뒤에 한 번에 나타나는 줄 */
function Line({ delay = 0, className = '', children }: { delay?: number; className?: string; children: ReactNode }) {
  return (
    <div className={`boot ${className}`} style={{ animationDelay: `${delay}ms` }}>
      {children}
    </div>
  )
}

interface Entry {
  id: number
  cmd: string
  out: ReactNode
}

export function App() {
  const [lang, setLang] = useState<Lang>('ko')
  const [selected, setSelected] = useState(-1)
  const [history, setHistory] = useState<Entry[]>([])
  const [input, setInput] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const nextId = useRef(0)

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

  useEffect(() => {
    if (history.length) bottomRef.current?.scrollIntoView({ block: 'end' })
  }, [history])

  const push = (cmd: string, out: ReactNode) =>
    setHistory((prev) => [...prev, { id: nextId.current++, cmd, out }])

  const openLink = (item: LinkItem, cmd: string) => {
    if (isEmptyUrl(item.url)) {
      push(
        cmd,
        <span>
          <span className="whitespace-pre text-warn">[ WARN ]</span> {slugOf(item)}.link: inactive —{' '}
          {t(`${labelOf(item)}은(는) 아직 준비 중입니다.`, `${labelOf(item)} is not connected yet.`)}
        </span>,
      )
      return
    }
    window.open(item.url, '_blank', 'noopener,noreferrer')
    push(
      cmd,
      <span>
        <span className="whitespace-pre text-ok">[  OK  ]</span> {t('새 탭에서 여는 중', 'opening in new tab')} → {item.url}
      </span>,
    )
  }

  // 'd' 단축키를 그대로 재사용해서 ThemeToggle 내부 상태와 맞춘다
  const toggleTheme = () => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'd' }))

  const run = (raw: string) => {
    const cmd = raw.trim()
    const [head = '', ...rest] = cmd.split(/\s+/)
    const arg = rest.join(' ').toLowerCase()

    switch (head.toLowerCase()) {
      case '':
        push(cmd, null)
        return
      case 'help':
        push(
          cmd,
          <div className="grid grid-cols-[7rem_1fr] gap-x-3">
            <span className="text-ok">whoami</span>
            <span>{t('나는 누구?', 'who am I')}</span>
            <span className="text-ok">ls</span>
            <span>{t('링크 목록', 'list links')}</span>
            <span className="text-ok">open &lt;n&gt;</span>
            <span>{t('링크 열기 (번호나 이름)', 'open a link (number or name)')}</span>
            <span className="text-ok">mail</span>
            <span>{t('이메일 주소', 'email address')}</span>
            <span className="text-ok">theme</span>
            <span>{t('라이트/다크 전환', 'toggle light/dark')}</span>
            <span className="text-ok">lang</span>
            <span>{t('한/영 전환', 'toggle KR/EN')}</span>
            <span className="text-ok">clear</span>
            <span>{t('화면 지우기', 'clear screen')}</span>
          </div>,
        )
        return
      case 'whoami':
        push(cmd, `${name} — ${role}`)
        return
      case 'ls':
        push(
          cmd,
          <div className="flex flex-wrap gap-x-6">
            {links.map((item, i) => (
              <span key={i} className={isEmptyUrl(item.url) ? 'text-sub' : 'text-ok'}>
                {slugOf(item)}.link
              </span>
            ))}
          </div>,
        )
        return
      case 'open': {
        const n = Number(arg)
        const item = n >= 1 ? links[n - 1] : links.find((l) => slugOf(l) === arg || l.label === arg)
        if (!item) {
          push(cmd, <span className="text-err">open: {arg || '?'}: {t('그런 링크가 없습니다', 'no such link')}</span>)
          return
        }
        openLink(item, cmd)
        return
      }
      case 'mail':
        push(
          cmd,
          profileConfig.email ? (
            <a className="underline decoration-rule underline-offset-4 hover:text-ok" href={`mailto:${profileConfig.email}`}>
              {profileConfig.email}
            </a>
          ) : (
            t('등록된 이메일이 없습니다', 'no email set')
          ),
        )
        return
      case 'theme':
        toggleTheme()
        push(cmd, <span className="text-sub">{t('테마를 바꿨습니다', 'theme toggled')}</span>)
        return
      case 'lang':
        setLang((p) => (p === 'ko' ? 'en' : 'ko'))
        push(cmd, <span className="text-sub">ok</span>)
        return
      case 'clear':
        setHistory([])
        return
      case 'sudo':
        push(cmd, <span className="text-err">{t('권한이 없습니다. 이 사건은 보고됩니다.', 'Permission denied. This incident will be reported.')}</span>)
        return
      default:
        push(
          cmd,
          <span>
            <span className="text-err">command not found: {head}</span>
            <span className="text-sub"> — {t("'help'를 입력해 보세요", "try 'help'")}</span>
          </span>,
        )
    }
  }

  // 입력창 밖에서: 숫자키 = 바로 열기, ↑↓ = 선택, Enter = 열기, '/' = 입력창 포커스
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return

      if (e.key === '/') {
        e.preventDefault()
        inputRef.current?.focus()
        return
      }
      if (e.key === 'ArrowDown' || e.key === 'j') {
        e.preventDefault()
        setSelected((s) => (s + 1) % links.length)
        return
      }
      if (e.key === 'ArrowUp' || e.key === 'k') {
        e.preventDefault()
        setSelected((s) => (s <= 0 ? links.length - 1 : s - 1))
        return
      }
      if (e.key === 'Enter' && selected >= 0) {
        openLink(links[selected], `open ${selected + 1}`)
        return
      }
      const num = Number(e.key)
      if (num >= 1 && num <= links.length) {
        setSelected(num - 1)
        openLink(links[num - 1], `open ${num}`)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  const hostOf = (url: string) => {
    try {
      const u = new URL(url)
      return (u.host + u.pathname).replace(/\/$/, '')
    } catch {
      return url
    }
  }

  return (
    <div className="min-h-screen bg-paper font-mono text-[14px] leading-[1.75] break-keep text-ink selection:bg-ok selection:text-paper">
      <div
        className="mx-auto flex min-h-screen max-w-[640px] flex-col px-6 pt-8 pb-12 sm:pt-12"
        onClick={(e) => {
          if (e.target === e.currentTarget && window.matchMedia('(pointer: fine)').matches) inputRef.current?.focus()
        }}
      >
        {/* 상단 */}
        <header className="flex items-center justify-between text-[12px] text-sub">
          <span>
            {USER}@{HOST}
          </span>
          <div className="flex items-center gap-3">
            {profileConfig.location && clock && (
              <span className="tabular-nums">
                {profileConfig.location} {clock}
              </span>
            )}
            <button
              type="button"
              onClick={() => setLang((p) => (p === 'ko' ? 'en' : 'ko'))}
              className="cursor-pointer transition-colors hover:text-ink"
            >
              {lang === 'ko' ? 'EN' : 'KR'}
            </button>
            <ThemeToggle />
          </div>
        </header>

        <main className="mt-16 sm:mt-24">
          {/* whoami */}
          <Line delay={0}>
            <Prompt />
            whoami
          </Line>
          <Line delay={150}>
            <h1 className="mt-2 font-sans text-[44px] leading-[1.1] font-bold tracking-[-0.04em] sm:text-[56px]">
              {name}
              <span className="cursor-blink text-ok">_</span>
            </h1>
            <p className="mt-2 text-sub">{role}</p>
            <p className="mt-5 font-sans text-[16px] leading-[1.7]">{bio}</p>
          </Line>

          {/* links */}
          <Line delay={400} className="mt-14">
            <Prompt />
            ls
          </Line>
          <Line delay={500}>
            <nav aria-label="Links" className="mt-2">
              {links.map((item, idx) => {
                const active = idx === selected
                return (
                  <button
                    key={`${item.label}-${idx}`}
                    type="button"
                    onClick={() => openLink(item, `open ${idx + 1}`)}
                    onMouseEnter={() => setSelected(idx)}
                    onMouseLeave={() => setSelected(-1)}
                    className="group flex w-full cursor-pointer items-baseline gap-4 border-b border-rule py-3.5 text-left"
                  >
                    <span className={`w-4 text-[12px] ${active ? 'text-ok' : 'text-sub'}`}>{idx + 1}</span>
                    <span className="font-sans text-[22px] font-semibold tracking-[-0.02em] sm:text-[24px]">
                      {labelOf(item)}
                    </span>
                    <span className={`ml-auto truncate text-[12.5px] transition-colors ${active ? 'text-ok' : 'text-sub'}`}>
                      {hostOf(item.url)} ↗
                    </span>
                  </button>
                )
              })}
            </nav>
          </Line>

          {/* contact */}
          {profileConfig.email && (
            <>
              <Line delay={700} className="mt-14">
                <Prompt />
                mail
              </Line>
              <Line delay={800} className="mt-2">
                <EmailPopover email={profileConfig.email} lang={lang} />
              </Line>
            </>
          )}

          {/* 입력한 명령 기록 */}
          {history.map((entry) => (
            <div key={entry.id} className="mt-5">
              <div>
                <Prompt />
                {entry.cmd}
              </div>
              {entry.out != null && <div className="break-words">{entry.out}</div>}
            </div>
          ))}

          {/* 프롬프트 */}
          <Line delay={950} className="mt-10">
            <form
              className="flex items-center"
              onSubmit={(e) => {
                e.preventDefault()
                run(input)
                setInput('')
              }}
            >
              <Prompt />
              <div className="relative flex-1">
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') (e.target as HTMLInputElement).blur()
                  }}
                  aria-label={t('명령어 입력', 'Command input')}
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  className="peer w-full bg-transparent text-ink caret-ok outline-none"
                />
                {input === '' && (
                  <span className="pointer-events-none absolute top-1/2 left-0 -translate-y-1/2 text-sub/70 peer-focus:hidden">
                    {t("'help'를 입력해 보세요", "try 'help'")}
                  </span>
                )}
              </div>
            </form>
          </Line>
          <div ref={bottomRef} />
        </main>
      </div>
    </div>
  )
}

export default App
