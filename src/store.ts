import { useSyncExternalStore } from 'react'

// 기록은 이 키 하나에만 저장한다. 점검한 글 원문은 저장하지 않는다.
export const STORE_KEY = 'shareCheck.v1'

export type Settings = {
  fontScale: 'normal' | 'large' | 'xlarge'
  reduceMotion: boolean
  saveText: boolean
  useAI: boolean
}

export type CheckRecord = {
  at: string
  text?: string
  [key: string]: unknown
}

export type StoreState = {
  schema: 1
  consent: string | null
  settings: Settings
  checks: CheckRecord[]
  practice: { answered: number; correct: number; missed: Record<string, number> }
}

function initialState(): StoreState {
  return {
    schema: 1,
    consent: null,
    settings: { fontScale: 'normal', reduceMotion: false, saveText: false, useAI: false },
    checks: [],
    practice: { answered: 0, correct: 0, missed: {} },
  }
}

function storage(): Storage | null {
  try {
    const ls = window.localStorage
    const probe = '__shareCheck_probe__'
    ls.setItem(probe, '1')
    ls.removeItem(probe)
    return ls
  } catch {
    return null
  }
}

function normalize(raw: unknown): StoreState {
  const base = initialState()
  if (!raw || typeof raw !== 'object') return base
  const r = raw as Partial<StoreState>
  if (r.schema !== 1) return base
  return {
    schema: 1,
    consent: typeof r.consent === 'string' ? r.consent : null,
    settings: { ...base.settings, ...(r.settings ?? {}) },
    checks: Array.isArray(r.checks) ? r.checks : [],
    practice: { ...base.practice, ...(r.practice ?? {}) },
  }
}

let memory: StoreState | null = null
const listeners = new Set<() => void>()

export function load(): StoreState {
  if (memory) return memory
  const ls = storage()
  let parsed: unknown = null
  if (ls) {
    try {
      const text = ls.getItem(STORE_KEY)
      parsed = text ? JSON.parse(text) : null
    } catch {
      parsed = null
    }
  }
  memory = normalize(parsed)
  return memory
}

const DAY = 86400000
export const KEEP_RECORD_DAYS = 180
export const KEEP_TEXT_DAYS = 30

// 저장할 때마다 180일 지난 기록은 지우고, 30일 지난 기록의 원문은 지운다.
function prune(state: StoreState, now = Date.now()): StoreState {
  const checks = state.checks
    .filter((c) => now - new Date(c.at).getTime() <= KEEP_RECORD_DAYS * DAY)
    .map((c) => {
      if (c.text === undefined || now - new Date(c.at).getTime() <= KEEP_TEXT_DAYS * DAY) return c
      const { text: _drop, ...rest } = c
      return rest as CheckRecord
    })
  return { ...state, checks }
}

export function save(input: StoreState): void {
  const next = prune(input)
  memory = next
  const ls = storage()
  if (ls) {
    try {
      ls.setItem(STORE_KEY, JSON.stringify(next))
    } catch {
      // 저장 공간이 없거나 막혀 있어도 메모리로 계속 동작한다.
    }
  }
  listeners.forEach((fn) => fn())
}

export function update(fn: (draft: StoreState) => StoreState): StoreState {
  const next = fn(structuredClone(load()))
  save(next)
  return next
}

export function clearAll(): void {
  const ls = storage()
  if (ls) {
    try {
      ls.removeItem(STORE_KEY)
    } catch {
      // 무시
    }
  }
  memory = initialState()
  listeners.forEach((fn) => fn())
}

function subscribe(fn: () => void) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function useStore(): StoreState {
  return useSyncExternalStore(subscribe, load, load)
}

export function todayCheckCount(state: StoreState): number {
  const today = new Date().toDateString()
  return state.checks.filter((c) => new Date(c.at).toDateString() === today).length
}
