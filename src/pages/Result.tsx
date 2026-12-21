import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getCurrentCheck, setCurrentCheck, type CurrentCheck } from '../currentCheck'
import { checkInfo } from '../checkInfo'
import { EXPLAIN, RESULT_LINES } from '../explain'
import { update } from '../store'

export const INFO_LIGHT = {
  stop: { icon: '🔴', label: '공유 멈춤', line: RESULT_LINES.stop, cls: 'border-stop bg-stop-soft text-stop-ink' },
  check: { icon: '🟡', label: '더 확인 필요', line: RESULT_LINES.check, cls: 'border-pause bg-pause-soft text-pause-ink' },
  ok: { icon: '🟢', label: '확인 단서 충분', line: RESULT_LINES.ok, cls: 'border-go bg-go-soft text-go-ink' },
  opinion: { icon: '⚪', label: '의견 글', line: RESULT_LINES.opinion, cls: 'border-line bg-card text-ink' },
}

export const HATE_LIGHT = {
  incite: { icon: '🔴', label: '차별·폭력 선동', line: RESULT_LINES.incite, cls: 'border-stop bg-stop-soft text-stop-ink' },
  belittle: { icon: '🟡', label: '비하·일반화', line: RESULT_LINES.belittle, cls: 'border-pause bg-pause-soft text-pause-ink' },
  none: { icon: '🟢', label: '문제 표현 없음', line: RESULT_LINES.none, cls: 'border-go bg-go-soft text-go-ink' },
}

export function LightCard({ title, light }: { title: string; light: { icon: string; label: string; line: string; cls: string } }) {
  return (
    <section className={`flex h-full flex-col rounded-2xl border-2 p-5 shadow-sm ${light.cls}`}>
      <h2 className="text-sm font-bold text-ink/70">{title}</h2>
      <p className="mt-2 flex items-center gap-3 text-2xl font-extrabold">
        <span className="text-4xl leading-none" aria-hidden="true">
          {light.icon}
        </span>
        {light.label}
      </p>
      <p className="mt-3 text-sm text-ink">{light.line}</p>
    </section>
  )
}

function SignalCard({ name, meta, id }: { name: string; meta: string; id: string }) {
  const ex = EXPLAIN[id]
  return (
    <li className="rounded-2xl card p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-bold">{name}</h3>
        {meta && <span className="text-sm font-bold text-muted">{meta}</span>}
      </div>
      {ex && (
        <dl className="mt-2 space-y-1 text-sm">
          <div>
            <dt className="inline font-bold">왜 문제인가요 </dt>
            <dd className="inline">{ex.why}</dd>
          </div>
          <div>
            <dt className="inline font-bold">이렇게 확인해요 </dt>
            <dd className="inline">
              {ex.how.split('[도움·신고 안내]').map((part, i) => (
                <span key={i}>
                  {i > 0 && (
                    <Link to="/help" className="font-bold text-stop-ink underline underline-offset-2">
                      도움·신고 안내
                    </Link>
                  )}
                  {part}
                </span>
              ))}
            </dd>
          </div>
        </dl>
      )}
    </li>
  )
}

const Footer = () => (
  <p className="mt-8 rounded-xl bg-ink/5 p-4 text-sm text-muted">
    이 결과는 확인을 돕는 참고용 점검이에요. 진짜·가짜를 판정하지 않아요.
  </p>
)

export default function Result() {
  const [cur, setCur] = useState<CurrentCheck | null>(getCurrentCheck())
  const [held, setHeld] = useState(false)

  if (!cur) {
    return (
      <div>
        <h1 className="text-2xl font-extrabold">점검 결과</h1>
        <div className="mt-4 rounded-2xl card p-6">
          <p className="font-bold">점검한 글을 다시 붙여 넣어 주세요.</p>
          <p className="mt-1 text-sm text-muted">글은 저장하지 않아서, 새로고침하면 결과도 함께 사라져요.</p>
          <Link to="/check" className="mt-4 btn btn-sm btn-primary">
            글 붙여 넣으러 가기
          </Link>
        </div>
        <Footer />
      </div>
    )
  }

  const { info, hate } = cur
  const self = cur.input.selfChecks ?? { C1: false, C2: false }

  function toggleSelf(key: 'C1' | 'C2', value: boolean) {
    if (!cur) return
    const selfChecks = { ...self, [key]: value }
    const input = { ...cur.input, selfChecks }
    const nextInfo = checkInfo(input)
    const next = { ...cur, input, info: nextInfo }
    setCurrentCheck(next)
    setCur(next)
    update((s) => ({
      ...s,
      checks: s.checks.map((c) =>
        c.id === cur.recordId
          ? { ...c, selfChecks, info: { level: nextInfo.level, score: nextInfo.score, signals: nextInfo.signals.map((x) => x.id) } }
          : c,
      ),
    }))
  }

  function hold() {
    if (!cur) return
    update((s) => ({ ...s, checks: s.checks.map((c) => (c.id === cur.recordId ? { ...c, decision: 'hold' } : c)) }))
    setHeld(true)
  }

  const lines = hate.positions.length ? `본문 ${hate.positions.join('·')}번째 줄` : ''

  return (
    <div>
      <h1 className="text-2xl font-extrabold">점검 결과</h1>

      <div className="mt-4 grid auto-rows-fr gap-3 sm:grid-cols-2" aria-live="polite" aria-atomic="true">
        <LightCard title="정보" light={INFO_LIGHT[info.level]} />
        <LightCard title="표현" light={HATE_LIGHT[hate.level]} />
      </div>

      {(info.satire || hate.quotedNote || hate.safetyAsk) && (
        <div className="mt-3 space-y-2">
          {info.satire && (
            <p className="rounded-xl bg-card p-3 text-sm">{RESULT_LINES.satire}</p>
          )}
          {hate.quotedNote && (
            <p className="rounded-xl bg-card p-3 text-sm">인용·비판 글로 보여요. 인용한 표현이 그대로 퍼지지 않게 주의해 주세요.</p>
          )}
          {hate.safetyAsk && (
            <div className="flex flex-wrap items-center gap-3 rounded-xl border-2 border-stop bg-stop-soft p-3 text-sm">
              <span className="font-bold">혹시 누군가에게 피해를 입었나요?</span>
              <Link to="/help" className="btn btn-sm btn-danger">
                도움·신고 안내
              </Link>
            </div>
          )}
        </div>
      )}

      <h2 className="mt-8 text-lg font-extrabold">왜 이 결과인가요?</h2>
      {info.signals.length + hate.signals.length === 0 ? (
        <p className="mt-2 text-sm text-muted">걸린 신호가 없어요.</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {info.signals.map((s) => (
            <SignalCard key={s.id} id={s.id} name={s.name} meta={`${s.points > 0 ? '+' : ''}${s.points}점`} />
          ))}
          {hate.signals.map((s) => (
            <SignalCard key={s.id} id={s.id} name={s.name} meta={s.id === 'H4' ? '' : lines} />
          ))}
        </ul>
      )}
      <p className="mt-2 text-right text-sm font-bold">정보 점수 합계 {info.score}점</p>

      <fieldset className="mt-6 rounded-2xl card p-4">
        <legend className="px-1 font-bold">직접 확인했나요?</legend>
        <div className="space-y-2">
          <label className="flex cursor-pointer items-start gap-3">
            <input type="checkbox" checked={!!self.C1} onChange={(e) => toggleSelf('C1', e.target.checked)} className="mt-1 size-5 shrink-0 accent-primary" />
            <span>다른 곳 2곳 이상에서 같은 내용을 확인했어요</span>
          </label>
          <label className="flex cursor-pointer items-start gap-3">
            <input type="checkbox" checked={!!self.C2} onChange={(e) => toggleSelf('C2', e.target.checked)} className="mt-1 size-5 shrink-0 accent-primary" />
            <span>처음 말한 곳(원출처)을 직접 확인했어요</span>
          </label>
        </div>
      </fieldset>

      <div className="mt-6 grid gap-2">
        <button
          type="button"
          onClick={hold}
          disabled={held}
          className="btn btn-primary"
        >
          {held ? '공유를 보류했어요' : '공유 보류할게요'}
        </button>
        <div className="grid grid-cols-2 gap-2">
          <Link to="/rewrite" className="btn btn-secondary px-3">
            다르게 써 볼래요
          </Link>
          <Link to="/verify" className="btn btn-secondary px-3">
            확인하러 가기
          </Link>
        </div>
      </div>

      <Footer />
    </div>
  )
}
