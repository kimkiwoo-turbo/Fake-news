import { checkInfo, type CheckInfoInput, type CheckInfoResult } from './checkInfo'
import { update } from './store'
import type { CheckHateResult } from './checkHate'

// 방금 점검한 글과 결과. 화면 사이에서만 쓰고 저장하지 않는다(새로고침하면 사라진다).
export type CurrentCheck = {
  recordId: string
  input: CheckInfoInput
  quoted: boolean
  info: CheckInfoResult
  hate: CheckHateResult
}

let current: CurrentCheck | null = null

export function getCurrentCheck() {
  return current
}

export function setCurrentCheck(next: CurrentCheck | null) {
  current = next
}

// 자기 확인(C1·C2)을 바꾸고 정보 점수를 다시 계산해 기록에도 반영한다.
export function setSelfCheck(key: 'C1' | 'C2', value: boolean): CurrentCheck | null {
  if (!current) return null
  const cur = current
  const selfChecks = { C1: false, C2: false, ...cur.input.selfChecks, [key]: value }
  const input = { ...cur.input, selfChecks }
  const info = checkInfo(input)
  current = { ...cur, input, info }
  update((s) => ({
    ...s,
    checks: s.checks.map((c) =>
      c.id === cur.recordId
        ? { ...c, selfChecks, info: { level: info.level, score: info.score, signals: info.signals.map((x) => x.id) } }
        : c,
    ),
  }))
  return current
}
