import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { clearAll } from '../store'
import { setCurrentCheck } from '../currentCheck'

export default function ClearAllButton() {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const cancelRef = useRef<HTMLButtonElement>(null)
  const openerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    cancelRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  function confirm() {
    clearAll()
    setCurrentCheck(null)
    setOpen(false)
    navigate('/start', { replace: true })
  }

  return (
    <>
      <button
        ref={openerRef}
        type="button"
        onClick={() => setOpen(true)}
        className="btn btn-danger-outline w-full"
      >
        내 기록 모두 지우기
      </button>
      {open && (
        <div className="fixed inset-0 z-40 grid place-items-center bg-ink/50 p-4" onClick={() => setOpen(false)}>
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="clear-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl bg-card p-5"
          >
            <p id="clear-title" className="text-lg font-bold">
              기록을 모두 지울까요? 되돌릴 수 없어요.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <button
                ref={cancelRef}
                type="button"
                onClick={() => {
                  setOpen(false)
                  openerRef.current?.focus()
                }}
                className="btn btn-secondary"
              >
                취소
              </button>
              <button type="button" onClick={confirm} className="btn btn-danger">
                모두 지우기
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
