import { useEffect, useState } from 'react'
import Page from './Page.jsx'
import { defaultStoryFelt } from './StoryFrame.jsx'
import { BACKGROUNDS, bgTexture } from '../lib/backgrounds.js'

// "스토리로 저장": pick a page and a background, see the picture, then share
// it (phones: the share sheet has Instagram and "save image") or download it.
export default function StorySaver({ book, startPage = 0, onClose }) {
  const [index, setIndex] = useState(Math.min(startPage, book.pages.length - 1))
  const [clear, setClear] = useState(false)
  const [picked, setPicked] = useState(null) // outer felt chosen by the user; kept while switching pages
  const [image, setImage] = useState(null) // { blob, url, key }
  const [error, setError] = useState('')
  const page = book.pages[index]
  const felt = picked ?? defaultStoryFelt(page)
  const key = `${page.id}:${clear || felt}`

  useEffect(() => {
    let alive = true
    let url
    setError('')
    // Loaded only when needed: it brings React's server renderer and the CSS as text.
    import('../lib/storyImage.jsx')
      .then(({ makeStoryImage }) => makeStoryImage(page, { felt, clear }))
      .then((blob) => {
        url = URL.createObjectURL(blob)
        if (alive) setImage({ blob, url, key })
        else URL.revokeObjectURL(url)
      })
      .catch(() => alive && setError('이미지를 만들지 못했습니다. 잠시 후 다시 해 주세요.'))
    return () => {
      alive = false
      if (url) setTimeout(() => URL.revokeObjectURL(url), 1000)
    }
  }, [page, felt, clear, key])

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const ready = image?.key === key
  const name = `${(book.title || '펠트북').replace(/[\\/:*?"<>|]/g, '').trim() || '펠트북'}-${index === 0 ? '표지' : index}${clear ? '-투명' : ''}.png`
  const file = ready && typeof File !== 'undefined' ? new File([image.blob], name, { type: 'image/png' }) : null
  const canShare = Boolean(file && navigator.canShare?.({ files: [file] }))

  async function share() {
    try {
      await navigator.share({ files: [file] })
    } catch (e) {
      if (e?.name !== 'AbortError') setError('공유하지 못했습니다. "이미지 저장"을 눌러 주세요.')
    }
  }

  return (
    <div className="story-saver" onClick={onClose}>
      <section className="story-saver__box felt-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="스토리로 저장">
        <header className="story-saver__head">
          <h2>스토리로 저장</h2>
          <button type="button" className="story-saver__close" onClick={onClose} aria-label="닫기">✕</button>
        </header>

        <div className="story-saver__modes" role="radiogroup" aria-label="배경">
          {[[false, '펠트 배경'], [true, '투명 배경']].map(([v, label]) => (
            <button key={label} type="button" role="radio" aria-checked={clear === v} className={clear === v ? 'is-on' : ''} onClick={() => setClear(v)}>
              {label}
            </button>
          ))}
        </div>

        {!clear && (
          <div className="story-saver__felts" role="radiogroup" aria-label="배경 색">
            {BACKGROUNDS.map((bg) => (
              <button
                key={bg.key}
                type="button"
                role="radio"
                aria-checked={felt === bg.key}
                aria-label={bg.name}
                title={bg.name}
                className={felt === bg.key ? 'is-on' : ''}
                style={{ backgroundImage: `url("${bgTexture(bg.color)}")` }}
                onClick={() => setPicked(bg.key)}
              />
            ))}
          </div>
        )}

        <div className={`story-saver__preview${clear ? ' story-saver__preview--clear' : ''}`}>
          {ready ? <img src={image.url} alt={`${index === 0 ? '표지' : `${index}쪽`} 스토리 이미지`} /> : !error && <span>만드는 중…</span>}
          {error && <span>{error}</span>}
        </div>

        <div className="story-saver__pages" aria-label="페이지 고르기">
          {book.pages.map((p, i) => (
            <button key={p.id} type="button" className={i === index ? 'is-on' : ''} onClick={() => setIndex(i)} aria-label={i === 0 ? '표지' : `${i}쪽`}>
              <span className="story-saver__thumb"><Page page={p} /></span>
              <span>{i === 0 ? '표지' : i}</span>
            </button>
          ))}
        </div>

        <div className="story-saver__actions">
          {canShare && (
            <button type="button" className="felt-button stitched" onClick={share}>
              공유하기
            </button>
          )}
          <a
            className={`felt-button stitched${canShare ? ' story-saver__secondary' : ''}`}
            href={ready ? image.url : undefined}
            download={name}
            aria-disabled={!ready}
          >
            이미지 저장
          </a>
        </div>
        <p className="story-saver__hint">
          {clear ? '페이지만 여백 없이 저장됩니다. 원하는 배경 위에 올려 보세요.' : '인스타그램 스토리 크기(1080×1920)로 저장됩니다.'}
          {canShare && ' 공유하기를 누르면 인스타그램으로 바로 보내거나 사진에 저장할 수 있습니다.'}
        </p>
      </section>
    </div>
  )
}
