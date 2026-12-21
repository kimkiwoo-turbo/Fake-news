// 판별 연습 문제(모두 가상 게시물). 실제 인물·학교·기업·정당 이름은 넣지 않는다.
import { RULES } from './checkInfo'
import { HATE_RULES } from './checkHate'

export type PracticeAnswer = 'ok' | 'check' | 'stop'

export type PracticeItem = {
  id: string
  author: string
  text: string
  link?: string
  date?: string
  hasImage?: boolean
  answer: PracticeAnswer
  signals: string[]
  explain: string
}

export const SIGNAL_NAMES: Record<string, string> = {
  I1: RULES.I1.name,
  I2: RULES.I2.name,
  I3: '날짜 문제',
  I4: RULES.I4.name,
  I5: RULES.I5.name,
  I6: RULES.I6.name,
  I7: RULES.I7.name,
  I8: RULES.I8.name,
  C1: RULES.C1.name,
  C2: RULES.C2.name,
  H1: HATE_RULES.H1.name,
  H2: HATE_RULES.H2.name,
  H3: HATE_RULES.H3.name,
  H4: HATE_RULES.H4.name,
  OPINION: '의견 글',
  SATIRE: '풍자·패러디 표시',
}

export const ANSWER_LABELS: Record<PracticeAnswer, { icon: string; label: string }> = {
  ok: { icon: '🟢', label: '공유 OK' },
  check: { icon: '🟡', label: '더 확인' },
  stop: { icon: '🔴', label: '공유 멈춤' },
}

export const PRACTICE: PracticeItem[] = [
  {
    id: 'p01',
    author: '익명 계정',
    text: '내일 ○○중학교 휴교한대요!! 단톡방에서 돌고 있어요. 빨리 공유해 주세요',
    answer: 'stop',
    signals: ['I1', 'I2', 'I6'],
    explain: '누가 처음 말했는지 알 수 없고, "~한대요"처럼 전해 들은 말이에요. 휴교는 학교나 교육청이 공지하니 그곳에서 먼저 확인해야 해요.',
  },
  {
    id: 'p02',
    author: '○○시청',
    text: '[공지] 12월 28일부터 7번 버스 노선이 바뀝니다. 바뀌는 정류장은 공지 원문에서 확인해 주세요.',
    link: 'www.○○시.go.kr/notice',
    date: '어제 게시',
    answer: 'ok',
    signals: ['I8'],
    explain: '공공기관 공지 링크와 날짜가 함께 있어 원문을 바로 확인할 수 있어요. 공유할 때도 링크를 같이 붙이면 좋아요.',
  },
  {
    id: 'p03',
    author: '동네 소식 공유방',
    text: '○○대교 균열로 차량 통행 전면 금지! 다들 돌아가세요',
    link: '○○일보 기사',
    date: '2019년 3월 2일 기사',
    answer: 'check',
    signals: ['I3'],
    explain: '기사 날짜가 2019년이라 지금 일어난 일이 아닐 수 있어요. 오래된 기사가 오늘 일처럼 다시 퍼지는 경우가 많으니 최신 소식을 찾아봐요.',
  },
  {
    id: 'p04',
    author: '건강 정보 나눔',
    text: '지인이 그러는데 레몬물을 매일 마시면 감기에 절대 안 걸린대요. 병원에서는 이걸 말 안 해 준대요!!!',
    answer: 'stop',
    signals: ['I2', 'I5'],
    explain: '"지인이 그러는데"는 출처가 아니라 소문의 전달이에요. "절대" 같은 강한 말과 느낌표는 확인 전에 공유하게 만드는 신호예요.',
  },
  {
    id: 'p05',
    author: '익명 계정',
    text: '지금 ○○역 앞 상황이래요 ㄷㄷ',
    hasImage: true,
    answer: 'check',
    signals: ['I7'],
    explain: '사진만 있고 언제·어디서 찍었는지 알 수 없어요. 다른 날, 다른 곳의 사진일 수 있으니 이미지 검색으로 처음 올라온 곳을 찾아봐요.',
  },
  {
    id: 'p06',
    author: '청소년 생활 연구 모임',
    text: '청소년 1,000명 설문 결과, 하루 평균 휴대폰 사용 시간은 4시간이었어요. 조사 방법은 통계 원문에 있어요.',
    link: '○○연구원 통계 보고서 원문',
    date: '이번 주 발표',
    answer: 'ok',
    signals: ['C2', 'I4'],
    explain: '숫자의 근거가 되는 통계 원문 링크가 있어 직접 확인할 수 있어요. 원문에서 조사 대상과 날짜까지 보면 더 정확해요.',
  },
  {
    id: 'p07',
    author: '연예 핫이슈',
    text: '언론이 숨기는 진실! 배우 ○○○ 사실은 해외로 도망갔대요. 지워지기 전에 퍼뜨려 주세요',
    answer: 'stop',
    signals: ['I6', 'I1'],
    explain: '"언론이 숨기는", "지워지기 전에"는 확인할 시간을 빼앗는 대표적인 공유 압박이에요. 출처도 없어 한 사람에게 큰 피해를 줄 수 있어요.',
  },
  {
    id: 'p08',
    author: '학교 유머 계정',
    text: '[풍자] 교육청 발표: 내일부터 급식에 매일 마라탕이 나온대요 ㅋㅋ',
    answer: 'check',
    signals: ['SATIRE'],
    explain: '[풍자] 표시가 있는 패러디 글이에요. 표시 없이 캡처만 퍼지면 사실로 오해될 수 있으니 공유할 때 맥락을 함께 붙여요.',
  },
  {
    id: 'p09',
    author: '영화 좋아하는 사람',
    text: '이 영화 재미없었어. 개인적으로 결말이 너무 아쉬웠던 것 같아.',
    answer: 'ok',
    signals: ['OPINION'],
    explain: '개인의 감상을 말하는 의견 글이에요. 의견은 사실 확인 대상이 아니니, 다른 사람의 생각도 존중하면 돼요.',
  },
  {
    id: 'p10',
    author: '날씨 알림',
    text: '오늘 밤 ○○ 지역에 대설 특보가 내려졌어요. ○○일보와 △△뉴스도 같은 내용을 보도했어요.',
    link: '기상 특보 공식 안내 + 기사 2건',
    date: '오늘 오후 3시',
    answer: 'ok',
    signals: ['C1', 'I8'],
    explain: '공식 안내 링크와 두 곳 이상의 보도가 함께 있어 확인 단서가 충분해요. 특보는 자주 바뀌니 공유하기 전에 최신 시각을 한 번 더 봐요.',
  },
]
