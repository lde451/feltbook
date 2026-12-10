import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import FlipBook from '../components/FlipBook.jsx'
import { getBook, getSharedBook } from '../lib/api.js'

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

// /view/:id shows the owner's own book (with a way back to editing).
// /b/:shareId is the public link that anyone can open without logging in.
export default function Viewer() {
  const { id, shareId } = useParams()
  const [book, setBook] = useState(undefined)
  const mode = useMode()

  useEffect(() => {
    const load = shareId ? getSharedBook(shareId) : getBook(id)
    load.then(setBook).catch(() => setBook(null))
  }, [id, shareId])

  useEffect(() => {
    if (book?.title) document.title = `${book.title} · 펠트북`
  }, [book])

  return (
    <main className="viewer felt-bg felt-bg--green">
      <header className="viewer__bar">
        <h1>{book?.title ?? '펠트북'}</h1>
        {id ? (
          <Link to={`/edit/${id}`} className="viewer__edit">
            편집으로
          </Link>
        ) : (
          <Link to="/" className="viewer__edit">
            나도 만들기
          </Link>
        )}
      </header>
      {book === undefined && <p className="viewer__msg">불러오는 중…</p>}
      {book === null && <p className="viewer__msg">펠트북을 찾을 수 없습니다. 링크를 다시 확인해 주세요.</p>}
      {book && book.pages.length > 0 && <FlipBook pages={book.pages} mode={mode} />}
      {book && <p className="viewer__hint">책장을 누르거나 옆으로 밀어서 넘겨 보세요</p>}
    </main>
  )
}
