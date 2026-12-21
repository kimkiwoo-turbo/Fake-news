import { useLocation } from 'react-router-dom'
import { SCREEN_NAMES } from '../screens'

export default function Placeholder() {
  const { pathname } = useLocation()
  return (
    <div>
      <h1 className="text-2xl font-extrabold">{SCREEN_NAMES[pathname]}</h1>
      <p className="mt-3 rounded-2xl border border-dashed border-line bg-card p-6 text-muted">준비 중</p>
    </div>
  )
}
