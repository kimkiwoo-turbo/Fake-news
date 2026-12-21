import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getCurrentCheck, setSelfCheck } from '../currentCheck'
import { extractKeywords } from '../keywords'

const SIFT = [
  { title: '① 멈추기', body: '감정이 크게 움직였다면 3분만 멈춰요' },
  { title: '② 출처 확인', body: '누가 처음 말했는지, 그 사람·기관을 믿을 수 있는지 봐요' },
  { title: '③ 다른 보도 찾기', body: '같은 내용을 믿을 만한 다른 곳 2곳 이상에서 찾아요' },
  { title: '④ 원출처 추적', body: '수치·인용·사진이 처음 나온 곳을 찾아요' },
]

const fieldCls = 'w-full rounded-xl card px-3 py-2.5 text-base min-h-[52px] focus:border-primary'

export default function Verify() {
  const cur = getCurrentCheck()
  const [done, setDone] = useState<boolean[]>([false, false, false, false])
  const [query, setQuery] = useState(() => extractKeywords(cur?.input.text ?? '').join(' '))
  const [places, setPlaces] = useState(['', ''])
  const [c1Done, setC1Done] = useState(!!cur?.input.selfChecks?.C1)

  function setPlace(i: number, value: string) {
    const next = places.map((p, j) => (j === i ? value : p))
    setPlaces(next)
    if (next.every((p) => p.trim() !== '') && cur && !c1Done) {
      setSelfCheck('C1', true)
      setC1Done(true)
    }
  }

  const q = encodeURIComponent(query.trim())
  const btn = 'btn btn-sm'

  return (
    <div>
      <h1 className="text-2xl font-extrabold">확인하는 법</h1>
      <p className="mt-1 text-muted">공유하기 전에 네 단계로 확인해 봐요.</p>

      <ul className="mt-5 space-y-2">
        {SIFT.map((s, i) => (
          <li key={s.title}>
            <label className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 ${done[i] ? 'border-go bg-go-soft' : 'border-line bg-card'}`}>
              <input
                type="checkbox"
                checked={done[i]}
                onChange={(e) => setDone(done.map((d, j) => (j === i ? e.target.checked : d)))}
                className="mt-1 size-5 shrink-0 accent-primary"
              />
              <span>
                <span className="block font-bold">{s.title}</span>
                <span className="block text-sm">{s.body}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>

      <section className="mt-8">
        <h2 className="text-lg font-extrabold">검색어 만들기</h2>
        <label htmlFor="query" className="mt-2 block text-sm text-muted">
          {cur ? '점검한 글에서 자주 나온 낱말을 골라 두었어요. 고쳐서 써도 돼요.' : '찾아볼 낱말을 적어 주세요.'}
        </label>
        <input id="query" type="search" value={query} onChange={(e) => setQuery(e.target.value)} className={`${fieldCls} mt-2`} />
        <div className="mt-3 flex flex-wrap gap-2">
          <a
            href={`https://search.naver.com/search.naver?query=${q}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-disabled={!q}
            className={`${btn} btn-primary ${q ? '' : 'pointer-events-none opacity-40'}`}
          >
            포털 검색
          </a>
          <a
            href={`https://www.google.com/search?tbm=nws&q=${q}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-disabled={!q}
            className={`${btn} btn-primary ${q ? '' : 'pointer-events-none opacity-40'}`}
          >
            뉴스 검색
          </a>
        </div>
        <details className="mt-3 rounded-2xl card p-4">
          <summary className="cursor-pointer font-bold">이미지 출처 찾는 법</summary>
          <p className="mt-2 text-sm">
            사진을 길게 눌러 '이미지 검색' 또는 '렌즈로 검색'을 하면 처음 올라온 곳과 날짜를 찾을 수 있어요
          </p>
        </details>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-extrabold">찾은 곳 기록</h2>
        <p className="mt-1 text-sm text-muted">같은 내용을 찾은 곳을 두 곳 적어 주세요.</p>
        <div className="mt-3 space-y-2">
          {places.map((p, i) => (
            <div key={i}>
              <label htmlFor={`place${i}`} className="sr-only">찾은 곳 {i + 1}</label>
              <input
                id={`place${i}`}
                type="text"
                value={p}
                onChange={(e) => setPlace(i, e.target.value)}
                placeholder={i === 0 ? '예: 시청 누리집' : '예: ○○일보'}
                className={fieldCls}
              />
            </div>
          ))}
        </div>
        {c1Done && cur && (
          <p role="status" className="mt-2 text-sm font-bold text-go-ink">
            결과 화면의 "다른 곳 2곳 이상에서 같은 내용을 확인했어요"를 체크했어요.
          </p>
        )}
        {!cur && (
          <p className="mt-2 text-sm text-muted">점검한 글이 없어서 결과에는 반영되지 않아요.</p>
        )}
      </section>

      <Link
        to="/result"
        className="mt-8 btn w-full btn-primary text-lg"
      >
        결과로 돌아가기
      </Link>
    </div>
  )
}
