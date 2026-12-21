import { useStore, type CheckRecord } from '../store'
import { SIGNAL_NAMES } from '../practiceData'
import ClearAllButton from '../components/ClearAllButton'

type Rec = CheckRecord & {
  id?: string
  date?: string
  info?: { level: string; score: number; signals: string[] }
  hate?: { level: string; signals: string[] }
  decision?: string | null
}

const INFO_ICON: Record<string, string> = { stop: '🔴', check: '🟡', ok: '🟢', opinion: '⚪' }
const INFO_NAME: Record<string, string> = { stop: '공유 멈춤', check: '더 확인 필요', ok: '확인 단서 충분', opinion: '의견 글' }
const HATE_ICON: Record<string, string> = { incite: '🔴', belittle: '🟡', none: '🟢' }
const HATE_NAME: Record<string, string> = { incite: '차별·폭력 선동', belittle: '비하·일반화', none: '문제 표현 없음' }

const SERIES = [
  { key: 'stop', label: '공유 멈춤', color: '#c8102e' },
  { key: 'check', label: '더 확인 필요', color: '#f5b700' },
  { key: 'ok', label: '확인 단서 충분', color: '#1f8a5b' },
  { key: 'opinion', label: '의견 글', color: '#9aa3b2' },
] as const

const WEEK = ['일', '월', '화', '수', '목', '금', '토']

function localDate(d: Date) {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

function last7Days(checks: Rec[]) {
  const days = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const key = localDate(d)
    const counts = { stop: 0, check: 0, ok: 0, opinion: 0 } as Record<string, number>
    checks.forEach((c) => {
      const day = c.date ?? localDate(new Date(c.at))
      if (day === key && c.info && c.info.level in counts) counts[c.info.level]++
    })
    days.push({ key, label: `${d.getDate()}일`, week: WEEK[d.getDay()], counts, total: Object.values(counts).reduce((a, b) => a + b, 0) })
  }
  return days
}

function WeekChart({ checks }: { checks: Rec[] }) {
  const days = last7Days(checks)
  const max = Math.max(1, ...days.map((d) => d.total))
  const W = 320
  const H = 170
  const top = 18
  const base = 130
  const slot = W / 7
  const barW = 26

  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" aria-hidden="true">
        <line x1="0" x2={W} y1={base} y2={base} stroke="#d9ddd6" />
        {days.map((d, i) => {
          let y = base
          const x = i * slot + (slot - barW) / 2
          return (
            <g key={d.key}>
              {SERIES.map((s) => {
                const n = d.counts[s.key]
                if (!n) return null
                const h = (n / max) * (base - top)
                y -= h
                return <rect key={s.key} x={x} y={y} width={barW} height={h} fill={s.color} rx="3" />
              })}
              {d.total > 0 && (
                <text x={x + barW / 2} y={y - 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#17233d">
                  {d.total}
                </text>
              )}
              <text x={x + barW / 2} y={base + 16} textAnchor="middle" fontSize="11" fill="#5a6478">
                {d.week}
              </text>
              <text x={x + barW / 2} y={base + 30} textAnchor="middle" fontSize="10" fill="#5a6478">
                {d.label}
              </text>
            </g>
          )
        })}
      </svg>
      <figcaption className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {SERIES.map((s) => (
          <span key={s.key} className="flex items-center gap-1.5">
            <span className="inline-block size-3 rounded-sm" style={{ background: s.color }} aria-hidden="true" />
            {s.label}
          </span>
        ))}
      </figcaption>
      <div className="sr-only">
      <table>
        <caption>최근 7일 점검 결과 수</caption>
        <thead>
          <tr>
            <th scope="col">날짜</th>
            {SERIES.map((s) => (
              <th key={s.key} scope="col">{s.label}</th>
            ))}
            <th scope="col">합계</th>
          </tr>
        </thead>
        <tbody>
          {days.map((d) => (
            <tr key={d.key}>
              <th scope="row">{d.key}</th>
              {SERIES.map((s) => (
                <td key={s.key}>{d.counts[s.key]}</td>
              ))}
              <td>{d.total}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </figure>
  )
}

function formatWhen(at: string) {
  const d = new Date(at)
  const h = d.getHours()
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 ${h < 12 ? '오전' : '오후'} ${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`
}

export default function Records() {
  const { practice, checks: raw } = useStore()
  const checks = raw as Rec[]
  const rate = practice.answered ? Math.round((practice.correct / practice.answered) * 100) : null
  const held = checks.filter((c) => c.decision === 'hold').length
  const rewrote = checks.filter((c) => c.decision === 'rewrite').length
  const recent = [...checks].reverse().slice(0, 30)

  const stats = [
    { label: '점검 수', value: `${checks.length}건` },
    { label: '공유 보류 수', value: `${held}건` },
    { label: '다시 쓰기 수', value: `${rewrote}건` },
    { label: '연습 정답률', value: rate === null ? '-' : `${rate}%`, sub: practice.answered ? `${practice.answered}문제 중 ${practice.correct}문제` : '아직 푼 문제 없음' },
  ]

  return (
    <div>
      <h1 className="text-2xl font-extrabold">내 기록</h1>

      <dl className="mt-4 grid grid-cols-2 gap-2">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl card p-4">
            <dt className="text-sm font-bold text-muted">{s.label}</dt>
            <dd className="mt-1 text-2xl font-extrabold">{s.value}</dd>
            {s.sub && <dd className="text-xs text-muted">{s.sub}</dd>}
          </div>
        ))}
      </dl>

      <section className="mt-6 rounded-2xl card p-4">
        <h2 className="font-bold">최근 7일 점검</h2>
        <div className="mt-3">
          <WeekChart checks={checks} />
        </div>
      </section>

      <section className="mt-6">
        <h2 className="font-bold">점검 목록</h2>
        <p className="text-sm text-muted">최근 30개까지 보여요. 점검한 글은 보이지 않아요.</p>
        {recent.length === 0 ? (
          <p className="mt-3 rounded-2xl border border-dashed border-line bg-card p-6 text-muted">아직 점검한 글이 없어요.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {recent.map((c, i) => {
              const ids = [...(c.info?.signals ?? []), ...(c.hate?.signals ?? [])]
              return (
                <li key={c.id ?? i} className="rounded-2xl card p-4">
                  <p className="text-sm text-muted">{formatWhen(c.at)}</p>
                  <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 font-bold">
                    <span>
                      <span aria-hidden="true">{INFO_ICON[c.info?.level ?? ''] ?? '·'}</span> 정보 {INFO_NAME[c.info?.level ?? ''] ?? '-'}
                    </span>
                    <span>
                      <span aria-hidden="true">{HATE_ICON[c.hate?.level ?? ''] ?? '·'}</span> 표현 {HATE_NAME[c.hate?.level ?? ''] ?? '-'}
                    </span>
                  </p>
                  <p className="mt-1 text-sm">
                    {ids.length ? ids.map((id) => SIGNAL_NAMES[id] ?? id).join(', ') : '걸린 신호 없음'}
                  </p>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <div className="mt-8">
        <ClearAllButton />
      </div>
    </div>
  )
}
