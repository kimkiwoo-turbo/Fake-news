// 본문에서 검색어로 쓸 낱말 3~5개를 뽑는다: 숫자·날짜, 2글자 이상 명사처럼 보이는 낱말 중 자주 나오는 것.
import { RULES } from './checkInfo'

const SUFFIXES = [
  '에서부터', '으로부터', '이라고', '부터', '까지', '에서', '으로', '에게', '한테', '처럼', '보다', '이라', '라고',
  '래요', '대요', '이다', '은', '는', '이', '가', '을', '를', '에', '의', '도', '로', '와', '과', '만', '래', '요', '야',
]
// 동사·형용사처럼 끝나는 낱말은 뺀다
const VERB_ENDINGS = ['다', '해', '했', '하', '고', '서', '기', '게', '지', '네', '죠', '니', '면', '음', '는데', '한', '된', '던', '대']
const STOP = new Set<string>([
  '우리', '이거', '저거', '그거', '진짜', '정말', '지금', '여기', '거기', '그냥', '너무', '이번', '모두', '사람들', '전에', '후에', '때문', '때문에', '그런데', '근데',
  ...RULES.I5.words,
  ...RULES.I6.words,
  ...RULES.I2.words,
])

function stem(word: string): string {
  for (const s of SUFFIXES) {
    if (word.endsWith(s) && word.length - s.length >= 2) return word.slice(0, -s.length)
  }
  return word
}

export function extractKeywords(text: string, max = 5): string[] {
  const tokens = text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean)
  const count = new Map<string, { n: number; first: number }>()
  tokens.forEach((tok, i) => {
    const w = stem(tok)
    const isNumber = /\d/.test(w)
    if (!isNumber) {
      if (w.length < 2 || !/^[\p{L}]+$/u.test(w)) return
      if (STOP.has(w) || VERB_ENDINGS.some((e) => w.endsWith(e))) return
    }
    const c = count.get(w)
    if (c) c.n++
    else count.set(w, { n: 1, first: i })
  })
  return [...count.entries()]
    .sort((a, b) => b[1].n - a[1].n || a[1].first - b[1].first)
    .slice(0, max)
    .map(([w]) => w)
}
