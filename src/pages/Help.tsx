import { HelpCards, HelpFootnote } from '../helpContacts'

export default function Help() {
  return (
    <div>
      <h1 className="mb-5 text-2xl font-extrabold">혼자 해결하지 않아도 돼요</h1>
      <HelpCards />
      <HelpFootnote />
    </div>
  )
}
