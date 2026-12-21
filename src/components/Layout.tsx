import { useEffect, useRef } from 'react'
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom'
import { useStore } from '../store'
import { SCREEN_NAMES } from '../screens'
import SafetyOverlay from './SafetyOverlay'
import { applyDisplay } from '../display'

// 동의 전에도 열 수 있는 화면: 시작, 그리고 피해자가 바로 가야 하는 도움 화면
const OPEN_WITHOUT_CONSENT = ['/start', '/help']

export default function Layout() {
  const { pathname } = useLocation()
  const state = useStore()
  const mainRef = useRef<HTMLElement>(null)
  const lastPath = useRef(pathname)

  useEffect(() => {
    applyDisplay(state.settings)
  }, [state.settings])

  // 화면이 바뀌면 맨 위로 올리고 그 화면의 제목으로 초점을 옮긴다
  useEffect(() => {
    if (lastPath.current === pathname) return
    lastPath.current = pathname
    window.scrollTo(0, 0)
    const h1 = mainRef.current?.querySelector('h1')
    if (h1) {
      h1.setAttribute('tabindex', '-1')
      h1.focus({ preventScroll: true })
    }
  }, [pathname])

  if (!state.consent && !OPEN_WITHOUT_CONSENT.includes(pathname)) {
    return <Navigate to="/start" replace />
  }

  const showBack = pathname !== '/start' && pathname !== '/home'
  const name = SCREEN_NAMES[pathname] ?? '공유 전 체크'

  return (
    <div className="min-h-dvh">
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          mainRef.current?.focus()
        }}
        className="sr-only z-30 rounded-xl bg-primary px-4 py-3 font-bold text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        본문 바로가기
      </a>
      <header className="sticky top-0 z-10 border-b border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-xl items-center gap-2 px-3">
          {showBack && (
            <Link
              to="/home"
              aria-label="홈으로"
              className="btn btn-sm shrink-0 px-0 text-xl hover:bg-ink/5"
              style={{ width: 44 }}
            >
              <span aria-hidden="true">←</span>
            </Link>
          )}
          <span className={`min-w-0 flex-1 truncate font-bold ${showBack ? '' : 'pl-2'}`}>{name}</span>
          <Link to="/help" className="btn btn-sm btn-danger shrink-0 px-3.5">
            🆘 도움·신고
          </Link>
        </div>
      </header>
      <main id="main" ref={mainRef} tabIndex={-1} className="mx-auto max-w-xl px-4 pb-16 pt-6 outline-none">
        <div key={pathname} className="page-fade">
          <Outlet />
        </div>
      </main>
      <SafetyOverlay />
    </div>
  )
}
