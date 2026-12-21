import type { Settings } from './store'

// 글자 크기·움직임 설정을 화면 전체에 적용한다.
export const FONT_PX: Record<Settings['fontScale'], number> = { normal: 17, large: 20, xlarge: 20 }

export function applyDisplay(settings: Settings) {
  const root = document.documentElement
  root.style.fontSize = `${FONT_PX[settings.fontScale] ?? 17}px`
  if (settings.reduceMotion) root.setAttribute('data-reduce-motion', '')
  else root.removeAttribute('data-reduce-motion')
}
