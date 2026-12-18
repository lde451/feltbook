import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Page from '../components/Page.jsx'
import { FeltHeart } from '../components/BookStats.jsx'
import { createBook, deleteBook, listBooks, shareUrl, uploadPhoto } from '../lib/api.js'
import { newBook } from '../lib/book.js'
import { templateToPage, useTemplates } from '../lib/templates.js'
import { loadBook as loadLocalBook, saveBook as saveLocalBook } from '../lib/storage.js'
import { dataUrlToBlob } from '../lib/image.js'
import { supabase } from '../lib/supabase.js'
import { myBookStats } from '../lib/stats.js'
import { useAuth } from '../lib/auth.jsx'

export default function Books() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [books, setBooks] = useState(null)
  const [localBook, setLocalBook] = useState(null)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(null)
  const [stats, setStats] = useState({}) // { [bookId]: { likes, views } } from the shared links
  // Arriving from "나도 펠트북 만들기" on a shared book opens the chooser right away.
  const [choosing, setChoosing] = useState(Boolean(location.state?.startNew))
  const { groups } = useTemplates()

  // Forget that arrival so a reload or back navigation does not open the chooser again.
  useEffect(() => {
    if (location.state?.startNew) navigate('.', { replace: true, state: null })
  }, [location.state, navigate])

  useEffect(() => {
    listBooks()
      .then(setBooks)
      .catch(() => setError('펠트북 목록을 불러오지 못했습니다.'))
    myBookStats()
      .then(setStats)
      .catch(() => {})
    loadLocalBook('local')
      .then((b) => setLocalBook(b?.pages?.length && !b.importedAt ? b : null))
      .catch(() => {})
  }, [])

  // group null = blank book with the starter pages, otherwise every page of a template theme.
  async function create(group) {
    setBusy('create')
    try {
      const { title, pages } = group ? { title: group.theme, pages: group.templates.map(templateToPage) } : newBook()
      const book = await createBook({ title, pages })
      navigate(`/edit/${book.id}`)
    } catch {
      setError('새 펠트북을 만들지 못했습니다.')
      setBusy('')
    }
  }

  // Moves a book made before login (kept in this browser) to the account.
  async function importLocal() {
    setBusy('import')
    try {
      const pages = []
      for (const p of localBook.pages) {
        const photos = []
        for (const src of p.photos ?? []) {
          photos.push(src?.startsWith('data:') ? await uploadPhoto(await dataUrlToBlob(src)) : src)
        }
        pages.push({ ...p, photos })
      }
      const book = await createBook({ title: localBook.title, pages })
      // Keep the local copy but stop offering it again, so it is not imported twice.
      await saveLocalBook({ ...localBook, importedAt: new Date().toISOString() })
      navigate(`/edit/${book.id}`)
    } catch {
      setError('이 기기의 펠트북을 가져오지 못했습니다.')
      setBusy('')
    }
  }

  async function remove(book) {
    if (!confirm(`"${book.title}"을(를) 지울까요? 공유한 링크도 더 이상 열리지 않습니다.`)) return
    try {
      await deleteBook(book)
      setBooks((bs) => bs.filter((b) => b.id !== book.id))
    } catch {
      setError('지우지 못했습니다.')
    }
  }

  async function copyLink(book) {
    const url = shareUrl(book.shareId)
    try {
      await navigator.clipboard.writeText(url)
      setCopied(book.id)
      setTimeout(() => setCopied(null), 2000)
    } catch {
      prompt('아래 링크를 복사해 주세요', url)
    }
  }

  return (
    <main className="books felt-bg felt-bg--green">
      <header className="books__bar">
        <h1>내 펠트북</h1>
        <span className="books__who">{session.user.email}</span>
        <button type="button" className="books__logout" onClick={() => supabase.auth.signOut()}>
          로그아웃
        </button>
      </header>

      {error && <p className="books__error">{error}</p>}

      <div className="books__grid">
        <button type="button" className="books__new stitched" onClick={() => (groups?.length ? setChoosing(true) : create(null))} disabled={!!busy}>
          {busy === 'create' ? '만드는 중…' : '+ 새 펠트북 만들기'}
        </button>
        {localBook && (
          <button type="button" className="books__new books__new--import stitched" onClick={importLocal} disabled={!!busy}>
            {busy === 'import' ? '사진 올리는 중…' : '이 기기에서 만든 펠트북 가져오기'}
          </button>
        )}
        {books?.map((b) => (
          <article key={b.id} className="book-card felt-card">
            <Link to={`/edit/${b.id}`} className="book-card__cover">
              {b.pages[0] && <Page page={b.pages[0]} cover />}
            </Link>
            <h2>{b.title}</h2>
            <p className="book-card__stats">
              <FeltHeart filled className="book-card__heart" />
              {(stats[b.id]?.likes ?? 0).toLocaleString('ko-KR')}
              <span>조회 {(stats[b.id]?.views ?? 0).toLocaleString('ko-KR')}</span>
            </p>
            <p className={`book-card__share${shareOpen(b) ? '' : ' book-card__share--closed'}`}>
              {shareOpen(b) ? `공유 링크 ${formatDate(b.shareEndsAt)}까지` : '공유 기간이 끝났습니다'}
            </p>
            <div className="book-card__actions">
              <Link to={`/edit/${b.id}`}>꾸미기</Link>
              <Link to={`/view/${b.id}`}>보기</Link>
              {shareOpen(b) && (
                <button type="button" onClick={() => copyLink(b)}>
                  {copied === b.id ? '복사됨!' : '공유 링크 복사'}
                </button>
              )}
              <button type="button" className="danger" onClick={() => remove(b)}>
                지우기
              </button>
            </div>
          </article>
        ))}
      </div>
      {books === null && !error && <p className="books__msg">불러오는 중…</p>}

      {choosing && (
        <NewBookChooser groups={groups ?? []} busy={busy === 'create'} onPick={create} onClose={() => setChoosing(false)} />
      )}
    </main>
  )
}

const shareOpen = (book) => book.shareEndsAt > new Date()
const formatDate = (d) => `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}.`

// Start blank, or from a book made of every page of one template theme.
function NewBookChooser({ groups, busy, onPick, onClose }) {
  const covers = useMemo(
    () => [
      { key: 'blank', group: null, name: '빈 펠트북', hint: '처음부터 직접 꾸미기', page: newBook().pages[0] },
      ...groups.map((g) => ({
        key: g.theme,
        group: g,
        name: g.theme,
        hint: `꾸며진 ${g.templates.length}쪽, 사진만 넣기`,
        page: { ...g.templates[0].page, photos: [] },
      })),
    ],
    [groups],
  )
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !busy && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [busy, onClose])
  return (
    <div className="chooser" onClick={busy ? undefined : onClose}>
      <section className="chooser__box felt-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="새 펠트북 고르기">
        <header className="chooser__head">
          <h2>어떤 펠트북으로 시작할까요?</h2>
          <button type="button" className="chooser__close" onClick={onClose} disabled={busy} aria-label="닫기">✕</button>
        </header>
        {groups.length > 0 && <p className="chooser__lead">완성된 테마를 고르면 페이지가 모두 꾸며져 있어서 사진만 넣으면 됩니다. 스티커와 글씨는 나중에 얼마든지 바꿀 수 있습니다.</p>}
        <div className="chooser__grid">
          {covers.map((c) => (
            <button key={c.key} type="button" className="chooser__card" onClick={() => onPick(c.group)} disabled={busy}>
              <span className="chooser__cover"><Page page={c.page} cover /></span>
              <strong>{c.name}</strong>
              <span className="chooser__hint">{c.hint}</span>
            </button>
          ))}
        </div>
        {busy && <p className="chooser__busy">만드는 중…</p>}
      </section>
    </div>
  )
}
