import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import FlipBook from '../components/FlipBook.jsx'
import { loadBook } from '../lib/storage.js'

const PHONE = '(max-width: 760px)'

function useMode() {
  const [phone, setPhone] = useState(() => window.matchMedia(PHONE).matches)
  useEffect(() => {
    const mq = window.matchMedia(PHONE)
    const onChange = () => setPhone(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return phone ? 'single' : 'spread'
}

// Shows the locally saved book. Shared links (/b/:id) come with the accounts step.
export default function Viewer() {
  const [book, setBook] = useState(undefined)
  const mode = useMode()

  useEffect(() => {
    loadBook('local')
      .then(setBook)
      .catch(() => setBook(null))
  }, [])

  return (
    <main className="viewer felt-bg felt-bg--green">
      <header className="viewer__bar">
        <h1>{book?.title ?? '펠트북'}</h1>
        <Link to="/edit" className="viewer__edit">
          편집으로
        </Link>
      </header>
      {book === undefined && <p className="viewer__msg">불러오는 중…</p>}
      {book === null && <p className="viewer__msg">아직 만든 펠트북이 없습니다.</p>}
      {book && <FlipBook pages={book.pages} mode={mode} />}
      {book && <p className="viewer__hint">책장을 누르거나 옆으로 밀어서 넘겨 보세요</p>}
    </main>
  )
}
