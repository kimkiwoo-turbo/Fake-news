import type { SafetyLevel } from './safety'

export type HelpContact = {
  id: string
  name: string
  when: string
  actions: { label: string; href: string; external?: boolean }[]
}

// 연락처는 사용자가 2026-12-03에 확인한 값이다. 바꿀 때는 CHECKED_AT도 함께 바꾼다.
export const CHECKED_AT = '2026-12-03'

export const HELP_CONTACTS: HelpContact[] = [
  {
    id: 'school117',
    name: '학교폭력 신고 117',
    when: '학교 친구에게 괴롭힘·따돌림·사이버폭력을 당하고 있을 때',
    actions: [{ label: '117 전화', href: 'tel:117' }],
  },
  {
    id: 'youth1388',
    name: '청소년상담 1388',
    when: '누구에게도 말하기 어려운 고민을 털어놓고 싶을 때',
    actions: [
      { label: '1388 전화', href: 'tel:1388' },
      { label: '#1388 문자', href: 'sms:%231388' },
    ],
  },
  {
    id: 'digital',
    name: '디지털성범죄피해자지원센터 · 여성긴급전화 1366',
    when: '합성·불법촬영물이 퍼졌거나 퍼질까 걱정될 때 — 상담과 삭제를 도와줘요',
    actions: [
      { label: '02-735-8994 전화', href: 'tel:027358994' },
      { label: '1366 전화', href: 'tel:1366' },
    ],
  },
  {
    id: 'kcsc1377',
    name: '방송미디어통신심의위원회 1377',
    when: '플랫폼에 신고해도 불법·유해 게시물이 처리되지 않을 때',
    actions: [{ label: '1377 전화', href: 'tel:1377' }],
  },
  {
    id: 'police',
    name: '경찰 112 · 사이버범죄 신고시스템',
    when: '협박·유포·사기처럼 범죄 피해를 입었을 때',
    actions: [
      { label: '112 전화', href: 'tel:112' },
      { label: '사이버범죄 신고하기', href: 'https://ecrm.police.go.kr', external: true },
    ],
  },
  {
    id: 'suicide109',
    name: '자살예방 상담전화 109',
    when: '죽고 싶은 마음이 들거나 스스로를 해치고 싶을 때',
    actions: [{ label: '109 전화', href: 'tel:109' }],
  },
  {
    id: 'emergency119',
    name: '구급 119',
    when: '다쳤거나 지금 생명이 위험할 때',
    actions: [{ label: '119 전화', href: 'tel:119' }],
  },
]

export const PRIORITY: Record<Exclude<SafetyLevel, 'none'>, string[]> = {
  harm: ['school117', 'youth1388', 'police'],
  harmImage: ['digital', 'kcsc1377', 'police'],
  crisis: ['suicide109', 'youth1388'],
}

export function orderedContacts(first: string[] = []): HelpContact[] {
  const top = first.map((id) => HELP_CONTACTS.find((c) => c.id === id)!).filter(Boolean)
  return [...top, ...HELP_CONTACTS.filter((c) => !first.includes(c.id))]
}

export function HelpCards({ first = [] }: { first?: string[] }) {
  return (
    <ul className="space-y-3">
      {orderedContacts(first).map((c) => (
        <li
          key={c.id}
          className={`rounded-2xl border p-4 ${first.includes(c.id) ? 'border-2 border-stop bg-stop-soft' : 'border-line bg-card'}`}
        >
          <h2 className="text-lg font-bold">{c.name}</h2>
          <p className="mt-1 text-sm text-muted">{c.when}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {c.actions.map((a) => (
              <a
                key={a.href}
                href={a.href}
                {...(a.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="btn btn-sm btn-primary"
              >
                {a.label}
              </a>
            ))}
          </div>
        </li>
      ))}
    </ul>
  )
}

export function HelpFootnote() {
  return (
    <p className="mt-6 text-sm text-muted">
      연락처 확인일: {CHECKED_AT}. PC에서는 전화가 걸리지 않을 수 있어요.
    </p>
  )
}
