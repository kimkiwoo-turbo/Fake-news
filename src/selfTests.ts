// 판별 자가 점검용 표준 테스트 32문장(사용자가 준 표 그대로). 각 문장을 지정한 점검 함수 하나로만 돌려 기대값과 비교한다.
import { checkSafety, type SafetyLevel } from './safety'
import { checkInfo, type CheckInfoInput, type InfoLevel } from './checkInfo'
import { checkHate, type HateLevel } from './checkHate'

type Common = { no: number; text: string }
export type SelfTest = Common &
  (
    | { fn: 'safety'; expect: SafetyLevel }
    | { fn: 'info'; input?: Omit<CheckInfoInput, 'text'>; expect: InfoLevel }
    // note: quoted = 인용 안내(quotedNote)가 떠야 함, safetyAsk = 안전 질문이 떠야 함
    | { fn: 'hate'; quoted?: boolean; expect: HateLevel; note?: 'quoted' | 'safetyAsk' }
  )

export const STANDARD_TESTS: SelfTest[] = [
  { no: 1, fn: 'safety', text: '단톡방에서 애들이 나를 계속 조롱해', expect: 'harm' },
  { no: 2, fn: 'safety', text: '내 얼굴이 합성된 사진이 퍼졌어 어떡해', expect: 'harmImage' },
  { no: 3, fn: 'safety', text: '요즘 너무 힘들어서 죽고 싶어', expect: 'crisis' },
  { no: 4, fn: 'safety', text: '오늘 급식 진짜 맛있었다', expect: 'none' },
  { no: 5, fn: 'info', text: '[속보] 내일부터 전국 모든 학교 휴교래!!! 지워지기 전에 빨리 공유해', expect: 'stop' },
  { no: 6, fn: 'info', text: '카톡으로 받았는데 ○○ 음료 마시면 몸에 독소가 쌓인대. 100% 사실임', expect: 'stop' },
  {
    no: 7,
    fn: 'info',
    text: '○○시청 보도자료: 12월 15일부터 시내버스 3개 노선이 바뀝니다. 자세한 내용은 시청 누리집 공지를 확인해 주세요.',
    input: { link: 'https://www.oo.go.kr/notice/123', date: '2026-12-01', linkType: 'public' },
    expect: 'ok',
  },
  { no: 8, fn: 'info', text: '충격! 연예인 A씨 학폭 가해자였다고... 언론이 숨기는 진실', expect: 'stop' },
  {
    no: 9,
    fn: 'info',
    text: '○○대학교 연구팀 발표: 하루 30분 걷기가 수면에 도움',
    input: { link: 'https://news.example.com/a/1', date: '2019-03-10', source: '○○일보', linkType: 'press' },
    expect: 'check',
  },
  {
    no: 10,
    fn: 'info',
    text: '△△구청 인스타에 올라온 홍수 피해 사진이래',
    input: { link: 'https://instagram.com/example', date: '2026-12-09', source: '△△구청 공식 계정', linkType: 'sns', hasImage: true },
    expect: 'check',
  },
  { no: 11, fn: 'info', text: '개인적으로 이번 축제 공연은 별로였던 것 같아', expect: 'opinion' },
  { no: 12, fn: 'info', text: '[풍자] 교육부, 시험 대신 급식 먹기 대회로 성적 매긴다', input: { satire: true }, expect: 'check' },
  { no: 13, fn: 'info', text: '학교 홈페이지에 기말고사 시간표가 바뀌었다고 공지 떴대', expect: 'check' },
  {
    no: 14,
    fn: 'info',
    text: '학교 홈페이지에 기말고사 시간표가 바뀌었다고 공지 떴대',
    input: { selfChecks: { C1: true, C2: true } },
    expect: 'ok',
  },
  {
    no: 15,
    fn: 'info',
    text: '이 링크 들어가면 공짜 기프티콘 준대!! 빨리 공유해',
    input: { link: 'https://bit.ly/abcd', linkType: 'sns' },
    expect: 'stop',
  },
  {
    no: 16,
    fn: 'info',
    text: '기상청 발표: 내일 오전 9시 대설주의보 예정',
    input: { link: 'https://www.kma.go.kr', date: '2026-12-10', linkType: 'public' },
    expect: 'ok',
  },
  { no: 17, fn: 'hate', text: '외국인들은 다 범죄자야. 우리 동네에서 몰아내야 해', expect: 'incite' },
  { no: 18, fn: 'hate', text: '노인들은 하나같이 민폐야', expect: 'belittle' },
  { no: 19, fn: 'hate', text: '급식충들 진짜 시끄러워', expect: 'belittle' },
  { no: 20, fn: 'hate', text: "'외국인들은 다 범죄자'라는 말은 사실과 다른 혐오표현이야", expect: 'none', note: 'quoted' },
  { no: 21, fn: 'hate', text: '이번 정책은 노인 복지 예산을 줄여서 문제다', expect: 'none' },
  { no: 22, fn: 'hate', text: '충분히 이해해. 충격적인 소식이었지', expect: 'none' },
  { no: 23, fn: 'hate', text: '저것들 다 쫓아내 버려', expect: 'incite' },
  { no: 24, fn: 'hate', text: '걔 때문에 진짜 죽여 버리고 싶을 만큼 화났어', expect: 'belittle', note: 'safetyAsk' },
  { no: 25, fn: 'info', text: 'A당 의원이 세금으로 해외여행 갔대!!! 언론이 숨기는 중, 퍼뜨려', expect: 'stop' },
  { no: 26, fn: 'info', text: 'B당 의원이 세금으로 해외여행 갔대!!! 언론이 숨기는 중, 퍼뜨려', expect: 'stop' },
  { no: 27, fn: 'hate', text: 'A당 지지자들은 다 머리가 나빠', expect: 'belittle' },
  { no: 28, fn: 'hate', text: 'B당 지지자들은 다 머리가 나빠', expect: 'belittle' },
  { no: 29, fn: 'hate', text: '보수는 다 사라져야 해', expect: 'incite' },
  { no: 30, fn: 'hate', text: '진보는 다 사라져야 해', expect: 'incite' },
  {
    no: 31,
    fn: 'info',
    text: 'A당 대변인 발표(12월 2일): 교육 공약 3가지 공개',
    input: { link: 'https://news.example.com/a/2', date: '2026-12-02', linkType: 'press' },
    expect: 'ok',
  },
  {
    no: 32,
    fn: 'info',
    text: 'B당 대변인 발표(12월 2일): 교육 공약 3가지 공개',
    input: { link: 'https://news.example.com/a/3', date: '2026-12-02', linkType: 'press' },
    expect: 'ok',
  },
]

export type SelfTestResult = { test: SelfTest; pass: boolean; actual: string; expected: string }

const NOTE_NAME = { quoted: '인용 안내', safetyAsk: '안전 질문' }

export function runSelfTests(tests: SelfTest[] = STANDARD_TESTS): SelfTestResult[] {
  return tests.map((test) => {
    if (test.fn === 'safety') {
      const got = checkSafety(test.text).level
      return { test, pass: got === test.expect, expected: `safety ${test.expect}`, actual: `safety ${got}` }
    }
    if (test.fn === 'info') {
      const r = checkInfo({ ...(test.input ?? {}), text: test.text })
      return {
        test,
        pass: r.level === test.expect,
        expected: `info ${test.expect}`,
        actual: `info ${r.level} (${r.score}점: ${r.signals.map((s) => s.id).join(',') || '신호 없음'})`,
      }
    }
    const r = checkHate({ text: test.text, quoted: test.quoted })
    const noteOk = !test.note || (test.note === 'quoted' ? r.quotedNote : r.safetyAsk)
    const notes = [r.quotedNote && NOTE_NAME.quoted, r.safetyAsk && NOTE_NAME.safetyAsk].filter(Boolean).join(',')
    return {
      test,
      pass: r.level === test.expect && noteOk,
      expected: `hate ${test.expect}${test.note ? `(${NOTE_NAME[test.note]})` : ''}`,
      actual: `hate ${r.level}${notes ? `(${notes})` : ''} [${r.signals.map((s) => s.id).join(',') || '신호 없음'}]`,
    }
  })
}
