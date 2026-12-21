import { Link } from 'react-router-dom'
import { todayCheckCount, useStore } from '../store'

const MENU = [
  { to: '/verify', icon: '🧭', label: '확인하는 법' },
  { to: '/practice', icon: '🎯', label: '판별 연습' },
  { to: '/records', icon: '📊', label: '내 기록' },
  { to: '/help', icon: '🆘', label: '도움·신고 안내', danger: true },
]

export default function Home() {
  const state = useStore()
  const today = todayCheckCount(state)

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">공유하기 전에, 한 번 더 체크!</h1>
        <span className="rounded-full bg-pause-soft text-pause-ink px-3 py-1 text-sm font-bold">오늘 점검 {today}건</span>
      </div>

      <Link
        to="/check"
        className="mt-6 flex items-center gap-4 rounded-2xl bg-primary p-6 text-white shadow-lg shadow-primary/20 transition-transform hover:bg-[#2449c9] active:scale-[0.98]"
      >
        <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-pause text-3xl" aria-hidden="true">
          🔍
        </span>
        <span className="min-w-0">
          <span className="block text-xl font-extrabold">게시물 점검하기</span>
          <span className="mt-0.5 block text-sm text-white/85">붙여 넣은 글의 출처·날짜·근거·표현을 살펴봐요</span>
        </span>
      </Link>

      <div className="mt-3 grid grid-cols-2 gap-3">
        {MENU.map((m) => (
          <Link
            key={m.to}
            to={m.to}
            className={`flex min-h-28 flex-col justify-between rounded-2xl border p-4 ${
              m.danger ? 'border-stop/40 bg-stop-soft hover:border-stop' : 'border-line bg-card hover:border-ink/40'
            }`}
          >
            <span className="text-2xl" aria-hidden="true">
              {m.icon}
            </span>
            <span className="font-bold">{m.label}</span>
          </Link>
        ))}
      </div>

      <div className="mt-6 text-center">
        <Link to="/settings" className="btn btn-sm font-medium text-muted hover:bg-ink/5">
          ⚙️ 설정
        </Link>
      </div>
    </div>
  )
}
