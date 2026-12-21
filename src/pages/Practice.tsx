import { useState } from 'react'
import { ANSWER_LABELS, PRACTICE, SIGNAL_NAMES, type PracticeAnswer } from '../practiceData'
import { update } from '../store'

let lastShownId: string | null = null

// 문제 순서를 섞는다. 다시 할 때 바로 전 문제가 첫 문제로 연속해서 나오지 않게 한다.
function shuffled(): number[] {
  const idx = PRACTICE.map((_, i) => i)
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[idx[i], idx[j]] = [idx[j], idx[i]]
  }
  if (idx.length > 1 && PRACTICE[idx[0]].id === lastShownId) [idx[0], idx[1]] = [idx[1], idx[0]]
  return idx
}

const CHOICES: PracticeAnswer[] = ['ok', 'check', 'stop']

export default function Practice() {
  const [order, setOrder] = useState(shuffled)
  const [pos, setPos] = useState(0)
  const [choice, setChoice] = useState<PracticeAnswer | null>(null)
  const [correct, setCorrect] = useState(0)
  const [missed, setMissed] = useState<Record<string, number>>({})
  const done = pos >= order.length

  const item = done ? null : PRACTICE[order[pos]]

  function answer(c: PracticeAnswer) {
    if (!item || choice) return
    setChoice(c)
    lastShownId = item.id
    const right = c === item.answer
    if (right) setCorrect((n) => n + 1)
    else {
      setMissed((m) => {
        const next = { ...m }
        item.signals.forEach((id) => (next[id] = (next[id] ?? 0) + 1))
        return next
      })
    }
    update((s) => {
      const m = { ...s.practice.missed }
      if (!right) item.signals.forEach((id) => (m[id] = (m[id] ?? 0) + 1))
      return {
        ...s,
        practice: { answered: s.practice.answered + 1, correct: s.practice.correct + (right ? 1 : 0), missed: m },
      }
    })
  }

  function next() {
    setChoice(null)
    setPos((p) => p + 1)
  }

  function restart() {
    setOrder(shuffled())
    setPos(0)
    setChoice(null)
    setCorrect(0)
    setMissed({})
  }

  if (done) {
    const top = Object.entries(missed).sort((a, b) => b[1] - a[1])
    const topCount = top[0]?.[1] ?? 0
    const topNames = top.filter(([, n]) => n === topCount).map(([id]) => SIGNAL_NAMES[id] ?? id)
    return (
      <div>
        <h1 className="text-2xl font-extrabold">판별 연습 결과</h1>
        <div className="mt-5 rounded-2xl bg-primary p-6 text-white">
          <p className="text-sm text-white/85">맞힌 문제</p>
          <p className="mt-1 text-4xl font-extrabold">
            {correct} <span className="text-xl font-bold text-white/85">/ {order.length}</span>
          </p>
        </div>
        <section className="mt-4 rounded-2xl card p-4">
          <h2 className="font-bold">가장 자주 놓친 신호</h2>
          <p className="mt-1">{topNames.length ? `${topNames.join(', ')} (${topCount}번)` : '놓친 신호가 없어요. 잘했어요!'}</p>
        </section>
        <button
          type="button"
          onClick={restart}
          className="mt-6 w-full btn btn-primary text-lg"
        >
          다시 하기
        </button>
      </div>
    )
  }

  const right = choice === item!.answer

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold">판별 연습</h1>
        <span className="rounded-full bg-pause-soft text-pause-ink px-3 py-1 text-sm font-bold">
          {pos + 1} / {order.length}
        </span>
      </div>

      <article className="mt-5 rounded-2xl card p-4" aria-label="연습용 가상 게시물">
        <p className="text-sm font-bold text-muted">{item!.author} · 가상 예시</p>
        <p className="mt-2 text-lg leading-relaxed">{item!.text}</p>
        {(item!.hasImage || item!.link || item!.date) && (
          <ul className="mt-3 space-y-1 text-sm text-muted">
            {item!.hasImage && <li>🖼️ 사진 1장 첨부</li>}
            {item!.link && <li>🔗 {item!.link}</li>}
            {item!.date && <li>📅 {item!.date}</li>}
          </ul>
        )}
      </article>

      <h2 className="mt-6 font-bold">이 글을 공유해도 될까요?</h2>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {CHOICES.map((c) => {
          const picked = choice === c
          const isAnswer = choice && item!.answer === c
          return (
            <button
              key={c}
              type="button"
              onClick={() => answer(c)}
              disabled={!!choice}
              aria-pressed={picked}
              className={`btn flex-col gap-0 border-2 px-2 py-3 ${
                isAnswer ? 'border-go bg-go-soft' : picked ? 'border-stop bg-stop-soft' : 'border-line bg-card hover:border-ink/40'
              } disabled:cursor-default`}
            >
              <span className="block text-xl" aria-hidden="true">
                {ANSWER_LABELS[c].icon}
              </span>
              {ANSWER_LABELS[c].label}
              {isAnswer && <span className="mt-0.5 text-xs font-bold text-go-ink">✓ 정답</span>}
              {picked && !isAnswer && <span className="mt-0.5 text-xs font-bold text-stop-ink">✕ 내 선택</span>}
            </button>
          )
        })}
      </div>

      {choice && (
        <section className="mt-5 rounded-2xl card p-4" aria-live="polite">
          <p className={`text-lg font-extrabold ${right ? 'text-go-ink' : 'text-stop-ink'}`}>
            {right ? '맞았어요!' : `아쉬워요. 정답은 "${ANSWER_LABELS[item!.answer].label}"이에요.`}
          </p>
          <p className="mt-2">{item!.explain}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="text-sm font-bold text-muted">핵심 신호</span>
            {item!.signals.map((id) => (
              <span key={id} className="rounded-full bg-pause-soft text-pause-ink px-3 py-0.5 text-sm font-bold">
                {SIGNAL_NAMES[id] ?? id}
              </span>
            ))}
          </div>
          <button
            type="button"
            onClick={next}
            className="mt-4 w-full btn btn-primary"
          >
            {pos + 1 === order.length ? '결과 보기' : '다음 문제'}
          </button>
        </section>
      )}
    </div>
  )
}
