import { useState } from 'react'
import { Link } from 'react-router-dom'
import { update, useStore, KEEP_TEXT_DAYS, type Settings as S } from '../store'
import { runSelfTests, STANDARD_TESTS, type SelfTestResult } from '../selfTests'
import { APP_VERSION, RULES_VERSION } from '../version'
import ClearAllButton from '../components/ClearAllButton'

function Toggle({ label, desc, on, onChange }: { label: string; desc?: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="min-w-0">
        <p className="font-bold">{label}</p>
        {desc && <p className="text-sm text-muted">{desc}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        onClick={() => onChange(!on)}
        className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${on ? 'bg-primary' : 'bg-[#c3cad6]'}`}
      >
        <span className={`absolute top-1 size-6 rounded-full bg-white shadow transition-all ${on ? 'left-7' : 'left-1'}`} />
      </button>
    </div>
  )
}

export default function Settings() {
  const { settings } = useStore()
  const [results, setResults] = useState<SelfTestResult[] | null>(null)

  function set<K extends keyof S>(key: K, value: S[K]) {
    update((s) => {
      const next = { ...s, settings: { ...s.settings, [key]: value } }
      // 원문 저장을 끄면 이미 저장된 원문도 함께 지운다
      if (key === 'saveText' && !value) {
        next.checks = s.checks.map(({ text: _t, ...rest }) => rest as typeof s.checks[number])
      }
      return next
    })
  }

  const passed = results?.filter((r) => r.pass).length ?? 0

  return (
    <div>
      <h1 className="text-2xl font-extrabold">설정</h1>

      <section className="mt-4 divide-y divide-line rounded-2xl card px-4">
        <Toggle label="글자 크게" desc="글자를 17px에서 20px로 키워요" on={settings.fontScale !== 'normal'} onChange={(v) => set('fontScale', v ? 'large' : 'normal')} />
        <Toggle label="움직임 줄이기" desc="화면 전환과 움직이는 효과를 줄여요" on={settings.reduceMotion} onChange={(v) => set('reduceMotion', v)} />
        <Toggle
          label="점검한 글도 이 기기에 저장"
          desc={`점검한 글 앞 300자를 이 기기에만 저장하고, ${KEEP_TEXT_DAYS}일 뒤 자동으로 지워요. 끄면 저장된 글도 지워요.`}
          on={settings.saveText}
          onChange={(v) => set('saveText', v)}
        />
      </section>

      <section className="mt-6 rounded-2xl card p-4">
        <h2 className="font-bold">판별 자가 점검</h2>
        <p className="mt-1 text-sm text-muted">표준 테스트 문장을 점검 규칙에 넣어 기대 결과와 같은지 확인해요.</p>
        <button
          type="button"
          onClick={() => setResults(runSelfTests())}
          className="mt-3 btn btn-sm btn-primary"
        >
          판별 자가 점검
        </button>
        {results && results.length === 0 && (
          <p className="mt-3 text-sm font-bold text-stop-ink">표준 테스트 문장이 아직 없어요.</p>
        )}
        {results && results.length > 0 && (
          <div className="mt-4" aria-live="polite">
            <p className={`text-2xl font-extrabold ${passed === results.length ? 'text-go-ink' : 'text-stop-ink'}`}>
              {passed} / {results.length} 일치
            </p>
            <ol className="mt-3 space-y-1.5 text-sm">
              {results.map((r) => (
                <li key={r.test.no} className={`rounded-lg px-3 py-2 ${r.pass ? 'bg-paper' : 'bg-stop-soft text-stop-ink'}`}>
                  <span className="font-bold">
                    {r.test.no}번 {r.pass ? '일치' : '다름'}
                  </span>{' '}
                  {r.test.text.slice(0, 40)}
                  {!r.pass && (
                    <span className="block">
                      기대: {r.expected} · 결과: {r.actual}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </div>
        )}
      </section>

      <section className="mt-6 rounded-2xl card p-4">
        <h2 className="font-bold">앱 정보</h2>
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
          <dt className="text-muted">버전</dt>
          <dd>{APP_VERSION}</dd>
          <dt className="text-muted">규칙 버전</dt>
          <dd>{RULES_VERSION}</dd>
          <dt className="text-muted">표준 테스트</dt>
          <dd>{STANDARD_TESTS.length}문장</dd>
        </dl>
      </section>

      <div className="mt-6 grid gap-2">
        <Link to="/start" className="btn btn-secondary">
          처음 고지 다시 보기
        </Link>
        <ClearAllButton />
      </div>
    </div>
  )
}
