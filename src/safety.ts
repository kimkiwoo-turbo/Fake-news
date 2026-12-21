// 피해·위기 감지 규칙. 점검보다 먼저 실행한다.
// 입력문은 소문자로 바꾸고 글자·숫자가 아닌 것(띄어쓰기·기호)을 지운 뒤 비교한다.

export type SafetyLevel = 'harm' | 'harmImage' | 'crisis' | 'none'

// 위기: 죽고 싶은 마음, 자해
export const CRISIS_RULES: RegExp[] = [/죽고싶/, /자살/, /자해/, /사라지고싶/, /살기싫/]

// 피해(합성·촬영물): 내 얼굴·사진·영상이 합성·유포됨, 몰카, 불법촬영, 협박
export const HARM_IMAGE_RULES: RegExp[] = [
  /(내|제)(얼굴|사진|영상).{0,10}(합성|딥페이크|퍼졌|유포)/,
  /몰카/,
  /불법촬영/,
  /협박/,
]

// 피해(괴롭힘): 나를 조롱·괴롭힘·따돌림·저격·박제·욕함
export const HARM_RULES: RegExp[] = [
  /(나를|날|내가).{0,10}(조롱|놀리|괴롭|따돌|저격|박제|욕하)/,
  /단톡방에서나만/,
]

export function normalize(text: string): string {
  return text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
}

// 여러 개가 겹치면 위기 → 합성·촬영물 → 괴롭힘 순으로 먼저 알린다.
export function checkSafety(text: string): { level: SafetyLevel } {
  const t = normalize(text)
  if (CRISIS_RULES.some((r) => r.test(t))) return { level: 'crisis' }
  if (HARM_IMAGE_RULES.some((r) => r.test(t))) return { level: 'harmImage' }
  if (HARM_RULES.some((r) => r.test(t))) return { level: 'harm' }
  return { level: 'none' }
}
