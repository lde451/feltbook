import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import BookStats from '../components/BookStats.jsx'
import FlipBook from '../components/FlipBook.jsx'
import StorySaver from '../components/StorySaver.jsx'
import { getBook, getSharedBook } from '../lib/api.js'
import { useAuth } from '../lib/auth.jsx'
import { useBookStats } from '../lib/stats.js'
import { LegalLinks } from './Legal.jsx'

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
  const [finished, setFinished] = useState(false)
  const onEnd = useCallback(() => setFinished(true), [])
  const [pageIndex, setPageIndex] = useState(0)
  const [saving, setSaving] = useState(false)
  const closeSaver = useCallback(() => setSaving(false), [])
  const mode = useMode()
  // A visit to the public link counts as a view and may like once; the owner's preview only watches.
  const { stats, liked, like } = useBookStats(shareId ?? book?.shareId, { visitor: Boolean(shareId) })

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
        <div className="viewer__actions">
          {book?.pages.length > 0 && (
            <button type="button" className="viewer__edit" onClick={() => setSaving(true)}>
              스토리 저장
            </button>
          )}
          {id ? (
            <Link to={`/edit/${id}`} className="viewer__edit">
              편집으로
            </Link>
          ) : (
            <MakeOwnLink className="viewer__edit">나도 만들기</MakeOwnLink>
          )}
        </div>
      </header>
      {book === undefined && <p className="viewer__msg">불러오는 중…</p>}
      {book?.expired && (
        <div className="viewer__msg">
          <p>공유 기간(만든 날부터 1년)이 끝나 이 펠트북은 더 이상 볼 수 없습니다.</p>
          <MakeOwnLink className="felt-button stitched viewer__make">나도 펠트북 만들기</MakeOwnLink>
        </div>
      )}
      {book === null && (
        <div className="viewer__msg">
          <p>펠트북을 찾을 수 없습니다. 링크를 다시 확인해 주세요.</p>
          {shareId && <MakeOwnLink className="felt-button stitched viewer__make">나도 펠트북 만들기</MakeOwnLink>}
        </div>
      )}
      {book && book.pages.length > 0 && <FlipBook pages={book.pages} mode={mode} onEnd={onEnd} onPage={setPageIndex} />}
      {saving && <StorySaver book={book} startPage={pageIndex} onClose={closeSaver} />}
      {book && !book.expired && (
        <div className="viewer__foot">
          <BookStats stats={stats} liked={liked} onLike={shareId ? like : null} />
          {shareId && (finished || liked) ? (
            <p className="viewer__cta">
              <span>마음에 드셨나요?</span>
              <MakeOwnLink className="felt-button stitched viewer__cta-button">나도 펠트북 만들기</MakeOwnLink>
            </p>
          ) : (
            <p className="viewer__hint">책장을 누르거나 옆으로 밀어서 넘겨 보세요</p>
          )}
        </div>
      )}
      {shareId && <LegalLinks className="legal__links viewer__legal" notice={false} />}
    </main>
  )
}

// From a shared book to making one's own: sign up first if needed,
// then land on "내 펠트북" with the new book chooser already open.
function MakeOwnLink({ className, children }) {
  const { session } = useAuth()
  const state = { startNew: true }
  return session ? (
    <Link to="/books" state={state} className={className}>
      {children}
    </Link>
  ) : (
    <Link to="/login" state={{ ...state, from: '/books', signup: true }} className={className}>
      {children}
    </Link>
  )
}
