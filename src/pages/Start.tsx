import { Link, useNavigate } from 'react-router-dom'
import { update } from '../store'

export default function Start() {
  const navigate = useNavigate()

  function agree() {
    update((s) => ({ ...s, consent: new Date().toISOString() }))
    navigate('/home', { replace: true })
  }

  return (
    <div>
      <div className="mb-5 flex gap-1.5" aria-hidden="true">
        <span className="h-9 w-3 rounded-sm bg-pause" />
        <span className="h-9 w-3 rounded-sm bg-pause" />
      </div>
      <h1 className="text-[2.5rem] font-extrabold leading-tight">공유 전 체크</h1>
      <p className="mt-2 text-lg font-medium text-muted">퍼뜨리기 전에, 3분만 확인해요</p>

      <ol className="mt-8 space-y-3">
        <li className="flex gap-3 rounded-2xl card p-4">
          <span className="font-bold">①</span>
          <p>이 앱은 판결을 내리지 않아요. 출처·날짜·근거·표현을 점검해 확인할 점을 알려 주는 연습 도구예요.</p>
        </li>
        <li className="flex gap-3 rounded-2xl card p-4">
          <span className="font-bold">②</span>
          <p>로그인이 없고, 점검한 글은 저장하지 않아요. 글 속 다른 사람의 이름·연락처는 지우고 넣어 주세요.</p>
        </li>
        <li className="flex gap-3 rounded-2xl border-2 border-stop bg-stop-soft p-4">
          <span className="font-bold">③</span>
          <div>
            <p className="font-bold">괴롭힘·합성 사진 피해를 입었다면 점검보다 먼저 도움·신고 안내를 눌러 주세요.</p>
            <Link
              to="/help"
              className="mt-3 btn btn-sm btn-danger"
            >
              도움·신고 안내
            </Link>
          </div>
        </li>
      </ol>

      <button
        type="button"
        onClick={agree}
        className="mt-8 w-full btn btn-primary text-lg"
      >
        알겠어요, 시작할게요
      </button>
    </div>
  )
}
