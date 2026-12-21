import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getCurrentCheck } from '../currentCheck'
import { checkInfo, type CheckInfoResult } from '../checkInfo'
import { checkHate, type CheckHateResult } from '../checkHate'
import { checkSafety } from '../safety'
import { showSafety } from '../safetyOverlay'
import { update } from '../store'
import { HATE_LIGHT, INFO_LIGHT, LightCard } from './Result'

const MAX = 2000

const SUGGESTIONS: { ids: string[]; title: string; examples: string[] }[] = [
  {
    ids: ['I1', 'I2'],
    title: '출처가 흐릴 때',
    examples: ['아직 확인 안 된 이야기인데, 공식 발표가 나오면 다시 알려 줄게.', '○○에서 들었는데 출처를 찾는 중이야.'],
  },
  {
    ids: ['I5', 'I6'],
    title: '감정을 자극하거나 공유를 재촉할 때',
    examples: ['이런 이야기가 돌고 있는데, 확인해 보고 공유하자.', '급하게 퍼뜨리기 전에 원문부터 같이 볼래?'],
  },
  { ids: ['I3'], title: '날짜가 문제일 때', examples: ['이건 ○○년 기사라서 지금은 다를 수 있어.'] },
  {
    ids: ['H1', 'H2'],
    title: '집단을 묶거나 낮춰 말할 때',
    examples: ['몇몇 사람의 행동이 불편했어.', '그 행동이 문제지, 그 집단 전체가 그런 건 아니야.'],
  },
  { ids: ['H3'], title: '누군가를 내쫓거나 해치자는 말일 때', examples: ['이 글은 공유하지 않을게. 신고 방법은 [도움·신고 안내]에 있어.'] },
]

function WithHelpLink({ text }: { text: string }) {
  return (
    <>
      {text.split('[도움·신고 안내]').map((part, i) => (
        <span key={i}>
          {i > 0 && (
            <Link to="/help" className="font-bold text-stop-ink underline underline-offset-2">
              도움·신고 안내
            </Link>
          )}
          {part}
        </span>
      ))}
    </>
  )
}

export default function Rewrite() {
  const cur = getCurrentCheck()
  const [text, setText] = useState('')
  const [res, setRes] = useState<{ info: CheckInfoResult; hate: CheckHateResult } | null>(null)

  // 이 화면에 들어오면 마지막 점검의 선택을 "다시 쓰기"로 남긴다
  useEffect(() => {
    update((s) => {
      if (!s.checks.length) return s
      const checks = [...s.checks]
      checks[checks.length - 1] = { ...checks[checks.length - 1], decision: 'rewrite' }
      return { ...s, checks }
    })
  }, [])

  const fired = new Set([...(cur?.info.signals ?? []), ...(cur?.hate.signals ?? [])].map((s) => s.id))
  const cards = cur ? SUGGESTIONS.filter((g) => g.ids.some((id) => fired.has(id))) : SUGGESTIONS

  const empty = text.trim() === ''

  function proceed() {
    // 다시 쓴 문장은 저장하지 않고, 원래 글의 링크·날짜·출처 같은 정보는 그대로 둔 채 본문만 바꿔 점검한다
    const info = checkInfo({ ...(cur?.input ?? {}), text })
    const hate = checkHate({ text, quoted: cur?.quoted ?? false })
    setRes({ info, hate })
  }

  function recheck() {
    if (empty) return
    const { level } = checkSafety(text)
    if (level !== 'none') {
      showSafety(level, proceed)
      return
    }
    proceed()
  }

  const allGreen = res && res.info.level === 'ok' && res.hate.level === 'none'

  return (
    <div>
      <h1 className="text-2xl font-extrabold">같은 이야기도 다르게 말할 수 있어요</h1>

      {!cur && <p className="mt-2 text-sm text-muted">점검한 글이 없어서 모든 예시를 보여 드려요.</p>}
      {cur && cards.length === 0 && <p className="mt-2 text-sm text-muted">점검 결과에서 다시 쓸 만한 신호가 걸리지 않았어요.</p>}

      <ul className="mt-5 space-y-3">
        {cards.map((g) => (
          <li key={g.title} className="rounded-2xl card p-4">
            <h2 className="font-bold">{g.title}</h2>
            <ul className="mt-2 space-y-2">
              {g.examples.map((ex) => (
                <li key={ex} className="rounded-xl bg-paper px-3 py-2">
                  “<WithHelpLink text={ex} />”
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>

      <label htmlFor="rewrite" className="mt-8 block text-lg font-extrabold">
        직접 다시 써 보기
      </label>
      <textarea
        id="rewrite"
        value={text}
        maxLength={MAX}
        onChange={(e) => setText(e.target.value.slice(0, MAX))}
        rows={4}
        className="mt-2 w-full resize-y rounded-xl card px-3 py-2.5 text-base min-h-[52px] focus:border-primary leading-relaxed"
      />
      <button
        type="button"
        onClick={recheck}
        disabled={empty}
        className="mt-3 w-full btn btn-primary text-lg"
      >
        다시 점검
      </button>

      {res && (
        <div className="mt-5" aria-live="polite">
          {allGreen && <p className="mb-3 text-center text-xl font-extrabold text-go-ink">잘 바꿨어요!</p>}
          <div className="grid auto-rows-fr gap-3 sm:grid-cols-2">
            <LightCard title="정보" light={INFO_LIGHT[res.info.level]} />
            <LightCard title="표현" light={HATE_LIGHT[res.hate.level]} />
          </div>
        </div>
      )}
    </div>
  )
}
