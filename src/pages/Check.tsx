import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { checkSafety } from '../safety'
import { showSafety } from '../safetyOverlay'
import { checkInfo, type LinkType } from '../checkInfo'
import { checkHate } from '../checkHate'
import { load, update } from '../store'
import { setCurrentCheck } from '../currentCheck'

const MAX = 2000
const EXAMPLE = '[속보] 내일부터 우리 시 버스 무료래!!! 지워지기 전에 공유해'

const LINK_TYPES: { value: LinkType; label: string }[] = [
  { value: 'public', label: '공공기관·학교' },
  { value: 'press', label: '언론사 기사' },
  { value: 'sns', label: '개인 SNS·커뮤니티' },
  { value: 'unknown', label: '모름' },
]

function newId() {
  try {
    return crypto.randomUUID()
  } catch {
    return `${Date.now()}-${Math.random().toString(36).slice(2)}`
  }
}

function localDate(d = new Date()) {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

const fieldCls = 'w-full rounded-xl card px-3 py-2.5 text-base min-h-[52px] focus:border-primary'

export default function Check() {
  const navigate = useNavigate()
  const [text, setText] = useState('')
  const [link, setLink] = useState('')
  const [date, setDate] = useState('')
  const [source, setSource] = useState('')
  const [linkType, setLinkType] = useState<LinkType>('unknown')
  const [hasImage, setHasImage] = useState(false)
  const [quoted, setQuoted] = useState(false)
  const [satire, setSatire] = useState(false)

  const empty = text.trim() === ''

  function proceed() {
    const input = { text, link, date, source, linkType, hasImage, satire, selfChecks: { C1: false, C2: false } }
    const info = checkInfo(input)
    const hate = checkHate({ text, quoted })
    const id = newId()
    const now = new Date()
    const record = {
      id,
      at: now.toISOString(),
      date: localDate(now),
      info: { level: info.level, score: info.score, signals: info.signals.map((s) => s.id) },
      hate: { level: hate.level, signals: hate.signals.map((s) => s.id) },
      inputs: { hasLink: link.trim() !== '', linkType, hasDate: date !== '', hasImage, quoted, satire },
      selfChecks: { C1: false, C2: false },
      decision: null,
      // 원문은 설정에서 "원문 저장"을 켰을 때만 앞 300자
      ...(load().settings.saveText ? { text: text.slice(0, 300) } : {}),
    }
    update((s) => ({ ...s, checks: [...s.checks, record] }))
    setCurrentCheck({ recordId: id, input, quoted, info, hate })
    navigate('/result')
  }

  function run() {
    if (empty) return
    const { level } = checkSafety(text)
    if (level !== 'none') {
      showSafety(level, proceed)
      return
    }
    proceed()
  }

  return (
    <div>
      <h1 className="text-2xl font-extrabold">게시물 점검하기</h1>

      <label htmlFor="post" className="mt-5 block font-bold">
        점검할 글
      </label>
      <p id="post-hint" className="mt-1 text-sm text-muted">
        점검할 글을 붙여 넣어 주세요. 다른 사람의 이름·연락처는 지워 주세요.
      </p>
      <textarea
        id="post"
        aria-describedby="post-hint post-count"
        value={text}
        maxLength={MAX}
        onChange={(e) => setText(e.target.value.slice(0, MAX))}
        rows={7}
        className={`${fieldCls} mt-2 resize-y leading-relaxed`}
      />
      <p id="post-count" className="mt-1 text-right text-sm text-muted">
        {text.length.toLocaleString()} / {MAX.toLocaleString()}자
      </p>

      <button
        type="button"
        onClick={() => setText(EXAMPLE)}
        className="btn btn-sm btn-secondary mt-1"
      >
        예시 글 넣어 보기
      </button>
      <span className="ml-2 text-xs text-muted">가상 예시예요</span>

      <details className="mt-5 rounded-2xl card p-4">
        <summary className="cursor-pointer font-bold">추가 정보</summary>
        <div className="mt-4 space-y-4">
          <div>
            <label htmlFor="link" className="block text-sm font-bold">링크</label>
            <input id="link" type="url" inputMode="url" value={link} onChange={(e) => setLink(e.target.value)} className={`${fieldCls} mt-1`} placeholder="https://" />
          </div>
          <div>
            <label htmlFor="date" className="block text-sm font-bold">글에 적힌 날짜</label>
            <input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className={`${fieldCls} mt-1`} />
          </div>
          <div>
            <label htmlFor="source" className="block text-sm font-bold">출처(누가 처음 말했나)</label>
            <input id="source" type="text" value={source} onChange={(e) => setSource(e.target.value)} className={`${fieldCls} mt-1`} placeholder="예시: ○○시청 보도자료" />
          </div>
          <fieldset>
            <legend className="text-sm font-bold">링크 종류</legend>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {LINK_TYPES.map((t) => (
                <label key={t.value} className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm ${linkType === t.value ? 'border-primary bg-primary-soft font-bold' : 'border-line'}`}>
                  <input type="radio" name="linkType" value={t.value} checked={linkType === t.value} onChange={() => setLinkType(t.value)} />
                  {t.label}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      </details>

      <div className="mt-4 space-y-2">
        {[
          { v: hasImage, set: setHasImage, label: '사진이나 영상이 함께 있어요' },
          { v: quoted, set: setQuoted, label: '혐오표현을 비판하거나 인용하려는 글이에요' },
          { v: satire, set: setSatire, label: '풍자·패러디로 올라온 글이에요' },
        ].map((c) => (
          <label key={c.label} className="flex cursor-pointer items-start gap-3 rounded-xl bg-card px-4 py-3">
            <input type="checkbox" checked={c.v} onChange={(e) => c.set(e.target.checked)} className="mt-1 size-5 shrink-0 accent-primary" />
            <span>{c.label}</span>
          </label>
        ))}
      </div>

      <button
        type="button"
        onClick={run}
        disabled={empty}
        className="mt-6 w-full btn btn-primary text-lg"
      >
        점검하기
      </button>
    </div>
  )
}
