// 정보 점검 규칙. 단어 목록과 점수는 모두 RULES 한곳에서 고친다.
// 정당·정치인·언론사·종교 이름은 규칙에 넣지 않는다.
import { normalize } from './safety'

export const RULES = {
  I1: { name: '출처 없음', points: 3, sourceWords: ['발표', '보도', '공지', '보도자료', '공식', '밝혔', '에따르면'] },
  I2: {
    name: '흐린 출처',
    points: 2,
    words: ['카더라', '래요', '대요', '했대', '한대', '된대', '떴대', '준대', '그랬대', '하더라', '들었는데', '아는사람', '지인이', '단톡방에서', '찌라시', '익명제보'],
  },
  I3: { name: '날짜', noDate: 1, old: 3, oldDays: 365, future: 1 },
  I4: { name: '근거 없음', points: 1, quotes: ['"', "'", '“', '”', '‘', '’'], words: ['보도자료', '발표', '논문', '통계', '조사', '자료'] },
  I5: {
    name: '감정 자극',
    points: 2,
    words: ['충격', '경악', '긴급', '속보', '소름', '실화냐', '대박', '무조건', '절대', 'ㄷㄷ'],
    rawWords: ['100%'],
    exclamations: 3,
  },
  I6: { name: '공유 압박', points: 3, words: ['퍼뜨려', '공유해', '널리알려', '지워지기전에', '삭제되기전에', '언론이숨기', '아무도말안'] },
  I7: { name: '사진·영상', points: 1 },
  I8: {
    name: '링크 종류',
    public: -2,
    press: -1,
    sns: 1,
    publicDomains: ['.go.kr', '.ac.kr', '.hs.kr', '.ms.kr', '.es.kr'],
    shortDomains: ['bit.ly', 'han.gl', 'url.kr', 'me2.do', 'vo.la', 't.co', 'tinyurl.com', 'goo.gl', 'naver.me', 'buly.kr', 'tuney.kr'],
  },
  C1: { name: '다른 곳 2곳 이상 확인', points: -2 },
  C2: { name: '원출처 확인', points: -2 },
  levels: { stop: 5, check: 2 },
  opinionWords: ['생각한다', '생각해', '내생각', '개인적으로', '같아'],
  satire: { rawWords: ['[풍자]'], words: ['패러디'] },
} as const

export type LinkType = 'public' | 'press' | 'sns' | 'unknown'
export type InfoLevel = 'stop' | 'check' | 'ok' | 'opinion'

export type CheckInfoInput = {
  text?: string
  link?: string
  date?: string
  source?: string
  linkType?: LinkType
  hasImage?: boolean
  satire?: boolean
  selfChecks?: { C1?: boolean; C2?: boolean; satire?: boolean }
}

export type Signal = { id: string; name: string; points: number }

export type CheckInfoResult = {
  level: InfoLevel
  score: number
  signals: Signal[]
  opinion: boolean
  satire: boolean
}

const has = (t: string, words: readonly string[]) => words.some((w) => t.includes(w))

function dayStart(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
}

function parseDate(s: string): Date | null {
  const m = s.trim().match(/^(\d{4})[-./년\s]*(\d{1,2})[-./월\s]*(\d{1,2})/)
  if (!m) return null
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
  return Number.isNaN(d.getTime()) ? null : d
}

function linkHost(link: string): string {
  try {
    const url = new URL(/^https?:\/\//i.test(link) ? link : `https://${link}`)
    return url.hostname.toLowerCase()
  } catch {
    return link.toLowerCase()
  }
}

export function checkInfo(input: CheckInfoInput, now: Date = new Date()): CheckInfoResult {
  const raw = input.text ?? ''
  const t = normalize(raw)
  const source = (input.source ?? '').trim()
  const link = (input.link ?? '').trim()
  const signals: Signal[] = []
  const add = (id: string, name: string, points: number) => signals.push({ id, name, points })

  // I1 출처 없음
  if (!source && !link && !has(t, RULES.I1.sourceWords)) add('I1', RULES.I1.name, RULES.I1.points)

  // I2 흐린 출처
  if (has(t, RULES.I2.words)) add('I2', RULES.I2.name, RULES.I2.points)

  // I3 날짜
  const dateText = (input.date ?? '').trim()
  if (!dateText) {
    add('I3', `${RULES.I3.name} 없음`, RULES.I3.noDate)
  } else {
    const d = parseDate(dateText)
    if (d) {
      const diffDays = Math.round((dayStart(now) - dayStart(d)) / 86400000)
      if (diffDays > RULES.I3.oldDays) add('I3', `${RULES.I3.oldDays}일 넘은 ${RULES.I3.name}`, RULES.I3.old)
      else if (diffDays < 0) add('I3', `미래 ${RULES.I3.name}`, RULES.I3.future)
    }
  }

  // I4 근거 없음
  const hasNumber = /\p{N}/u.test(t)
  const hasQuote = RULES.I4.quotes.some((q) => raw.includes(q))
  if (!hasNumber && !hasQuote && !has(t, RULES.I4.words)) add('I4', RULES.I4.name, RULES.I4.points)

  // I5 감정 자극 (느낌표·100%는 원문에서 센다)
  const bangs = (raw.match(/[!！]/g) ?? []).length
  if (has(t, RULES.I5.words) || has(raw, RULES.I5.rawWords) || bangs >= RULES.I5.exclamations) {
    add('I5', RULES.I5.name, RULES.I5.points)
  }

  // I6 공유 압박
  if (has(t, RULES.I6.words)) add('I6', RULES.I6.name, RULES.I6.points)

  // I7 사진·영상
  if (input.hasImage && !source && !link) add('I7', RULES.I7.name, RULES.I7.points)

  // I8 링크 종류
  const host = link ? linkHost(link) : ''
  const isPublicHost = !!host && RULES.I8.publicDomains.some((d) => host.endsWith(d) || `${host}/`.includes(`${d}/`))
  const isShortHost = !!host && RULES.I8.shortDomains.some((d) => host === d || host.endsWith(`.${d}`))
  if (input.linkType === 'public' || isPublicHost) add('I8', `${RULES.I8.name}: 공공기관`, RULES.I8.public)
  else if (input.linkType === 'press') add('I8', `${RULES.I8.name}: 언론 보도`, RULES.I8.press)
  else if (input.linkType === 'sns' || isShortHost) add('I8', `${RULES.I8.name}: SNS·단축 주소`, RULES.I8.sns)

  // 자기 확인
  if (input.selfChecks?.C1) add('C1', RULES.C1.name, RULES.C1.points)
  if (input.selfChecks?.C2) add('C2', RULES.C2.name, RULES.C2.points)

  const score = signals.reduce((sum, s) => sum + s.points, 0)
  let level: InfoLevel = score >= RULES.levels.stop ? 'stop' : score >= RULES.levels.check ? 'check' : 'ok'

  // 의견: 흐린 출처·감정 자극·공유 압박이 없으면 점수와 관계없이 의견으로 본다
  const ids = new Set(signals.map((s) => s.id))
  const opinion = has(t, RULES.opinionWords) && !ids.has('I2') && !ids.has('I5') && !ids.has('I6')
  if (opinion) level = 'opinion'

  // 풍자: 공유 멈춤이면 더 확인 필요로 낮춘다
  const satire =
    has(raw, RULES.satire.rawWords) || has(t, RULES.satire.words) || !!input.satire || !!input.selfChecks?.satire
  if (satire && level === 'stop') level = 'check'

  return { level, score, signals, opinion, satire }
}
