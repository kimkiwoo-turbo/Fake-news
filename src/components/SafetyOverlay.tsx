import { useEffect, useRef } from 'react'
import { HelpCards, HelpFootnote, PRIORITY } from '../helpContacts'
import { closeSafety, useSafetyLevel } from '../safetyOverlay'

const MESSAGES = {
  harm: '힘든 일을 겪고 있군요. 혼자 해결하지 않아도 돼요.',
  harmImage: '힘든 일을 겪고 있군요. 혼자 해결하지 않아도 돼요.',
  crisis: '지금 많이 힘들군요. 말해 줘서 고마워요.',
}

export default function SafetyOverlay() {
  const level = useSafetyLevel()
  const boxRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (level === 'none') return
    const box = boxRef.current
    const focusables = () => Array.from(box?.querySelectorAll<HTMLElement>('a[href], button') ?? [])
    focusables()[0]?.focus()
    box?.scrollTo(0, 0)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    // Esc로 닫히지 않고, Tab 초점이 도움 화면 밖으로 나가지 않게 한다.
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault()
        return
      }
      if (e.key !== 'Tab') return
      const items = focusables()
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      if (!box?.contains(document.activeElement)) {
        e.preventDefault()
        ;(e.shiftKey ? last : first).focus()
      } else if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [level])

  if (level === 'none') return null

  return (
    <div
      ref={boxRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="safety-title"
      className="fixed inset-0 z-50 overflow-y-auto bg-paper"
    >
      <div className="mx-auto max-w-xl px-4 pb-10 pt-8">
        <h1 id="safety-title" className="mb-6 text-2xl font-extrabold">
          {MESSAGES[level]}
        </h1>
        <HelpCards first={PRIORITY[level]} />
        <HelpFootnote />
        <button
          type="button"
          onClick={closeSafety}
          className="mt-6 w-full btn btn-primary text-lg"
        >
          안내를 확인했어요
        </button>
      </div>
    </div>
  )
}
