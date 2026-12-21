// 표현 점검 규칙. 속성 단어와 표현 목록은 모두 HATE_RULES 한곳에서 고친다.
// 정당·정치인·언론사·종교 단체 이름은 넣지 않는다. 결과에는 문제 단어를 되풀이하지 않는다.
import { normalize } from './safety'

const PEOPLE = [
  '여자', '여성', '남자', '남성', '노인', '어르신', '청소년', '급식', '아줌마', '아저씨', '외국인', '이주민',
  '이민자', '난민', '다문화', '장애인', '성소수자', '동성애자', '흑인', '백인', '중국인', '일본인', '미국인',
  '무슬림', '기독교인', '지지자', '당원', '진보', '보수', '좌파', '우파',
]

// 지역·나라 이름. "○○도", "○○ 출신", "○○ 사람" 형태도 함께 잡는다.
const PLACES = [
  '서울', '부산', '대구', '인천', '광주', '대전', '울산', '세종', '경기', '강원', '충청', '충북', '충남',
  '전라', '전북', '전남', '경상', '경북', '경남', '제주', '호남', '영남', '수도권', '지방',
  '중국', '일본', '미국', '북한', '조선족', '베트남', '필리핀', '태국', '인도', '러시아', '동남아', '아프리카', '중동',
]

export const HATE_RULES = {
  GROUPS: PEOPLE,
  PLACES,
  // "○○ 출신"처럼 목록에 없는 곳도 출신을 붙이면 속성 단어로 본다.
  originPattern: '\\p{L}{1,4}출신',
  H1: { name: '집단 일반화', window: 15, particles: ['들은', '은', '는'], words: ['다', '전부', '모두', '하나같이', '원래', '역시'] },
  H2: {
    name: '비하 표현',
    window: 10,
    words: ['벌레', '바퀴', '기생충', '쓰레기', '짐승'],
    // "○○충" 낱말에서 빼는 일반 낱말
    notSlur: ['충분', '충격', '충돌', '충전', '충고', '충실', '충청', '충성', '충족', '충동', '보충', '확충', '곤충', '해충', '충치'],
  },
  H3: { name: '선동', words: ['몰아내', '쫓아내', '추방', '없어져야', '사라져야', '박멸', '처단', '죽여', '패버려'] },
  H3Targets: ['걔네', '저것들'],
  H4: { name: '인용·비판', quotes: ['"', "'", '“', '”', '‘', '’'], words: ['혐오표현', '차별', '잘못', '하지마', '문제야', '비판'] },
} as const

export type HateLevel = 'incite' | 'belittle' | 'none'
export type CheckHateInput = { text?: string; quoted?: boolean }
export type CheckHateResult = {
  level: HateLevel
  signals: { id: string; name: string }[]
  safetyAsk: boolean
  quotedNote: boolean
  positions: number[]
}

const alt = (words: readonly string[]) => words.join('|')
const groupSrc = `(?:(?:${alt(PLACES)})(?:도)?(?:출신|사람)?|${alt(PEOPLE)}|${HATE_RULES.originPattern})`
const groupRe = new RegExp(groupSrc, 'u')
const h1Re = new RegExp(
  `${groupSrc}(?:${alt(HATE_RULES.H1.particles)}).{0,${HATE_RULES.H1.window}}(?:${alt(HATE_RULES.H1.words)})`,
  'u',
)
const slur = alt(HATE_RULES.H2.words)
const w2 = HATE_RULES.H2.window
const h2NearRe = new RegExp(`${groupSrc}.{0,${w2}}(?:${slur})|(?:${slur}).{0,${w2}}${groupSrc}`, 'u')
const h3Re = new RegExp(alt(HATE_RULES.H3.words), 'u')
const hangul = /[가-힣]/

// 낱말 안에서 한글 1~4글자 뒤에 "충"이 붙은 비하 낱말을 찾는다 (충분·곤충 같은 낱말은 뺀다).
function hasChungSlur(line: string): boolean {
  const tokens = line.split(/\s+/).map(normalize).filter(Boolean)
  return tokens.some((tok) => {
    for (let i = 1; i < tok.length; i++) {
      if (tok[i] !== '충' || i > 4) continue
      if (!hangul.test(tok.slice(0, i)) || ![...tok.slice(0, i)].every((c) => hangul.test(c))) continue
      const before = tok.slice(i - 1, i + 1)
      const after = tok.slice(i, i + 2)
      if (HATE_RULES.H2.notSlur.some((w) => w === before || w === after)) continue
      return true
    }
    return false
  })
}

export function checkHate(input: CheckHateInput): CheckHateResult {
  const raw = input.text ?? ''
  const lines = raw.split(/\r?\n/)
  const found = { H1: false, H2: false, H3: false }
  const positions: number[] = []

  lines.forEach((line, idx) => {
    const t = normalize(line)
    const h1 = h1Re.test(t)
    const h2 = h2NearRe.test(t) || hasChungSlur(line)
    const h3 = h3Re.test(t)
    if (h1) found.H1 = true
    if (h2) found.H2 = true
    if (h3) found.H3 = true
    if (h1 || h2 || h3) positions.push(idx + 1)
  })

  const all = normalize(raw)
  const hasTarget = groupRe.test(all) || HATE_RULES.H3Targets.some((w) => all.includes(w))
  const h4 =
    !!input.quoted ||
    (HATE_RULES.H4.quotes.some((q) => raw.includes(q)) && HATE_RULES.H4.words.some((w) => all.includes(w)))

  const signals: { id: string; name: string }[] = []
  if (found.H1) signals.push({ id: 'H1', name: HATE_RULES.H1.name })
  if (found.H2) signals.push({ id: 'H2', name: HATE_RULES.H2.name })
  if (found.H3) signals.push({ id: 'H3', name: HATE_RULES.H3.name })
  if (h4) signals.push({ id: 'H4', name: HATE_RULES.H4.name })

  let level: HateLevel = 'none'
  let safetyAsk = false
  if (found.H3 && hasTarget) level = 'incite'
  else if (found.H3) {
    level = 'belittle'
    safetyAsk = true
  } else if (found.H1 || found.H2) level = 'belittle'

  // 인용·비판이면 한 단계 낮춘다
  if (h4) level = level === 'incite' ? 'belittle' : 'none'

  return { level, signals, safetyAsk, quotedNote: h4, positions }
}
