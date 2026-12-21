import { useSyncExternalStore } from 'react'
import { checkSafety, type SafetyLevel } from './safety'

// 지금 화면 위에 덮어 띄울 도움 화면의 상태
let current: SafetyLevel = 'none'
const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((fn) => fn())
}

let afterClose: (() => void) | null = null

// afterClose: "안내를 확인했어요"로 닫은 뒤 이어서 할 일
export function showSafety(level: SafetyLevel, then?: () => void) {
  current = level
  afterClose = then ?? null
  emit()
}

export function closeSafety() {
  current = 'none'
  const next = afterClose
  afterClose = null
  emit()
  next?.()
}

// 글을 점검하기 전에 부른다. 피해·위기 표현이 있으면 도움 화면을 띄우고 true를 돌려준다.
export function guardText(text: string): boolean {
  const { level } = checkSafety(text)
  if (level !== 'none') showSafety(level)
  return level !== 'none'
}

export function useSafetyLevel(): SafetyLevel {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    () => current,
    () => current,
  )
}
