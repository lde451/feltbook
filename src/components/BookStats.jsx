import { useState } from 'react'

// Felt heart with a running stitch, used for the like button and counts.
export function FeltHeart({ filled, className }) {
  const d = 'M12 21s-7.5-4.6-9.6-9.2C.9 8.4 2.9 4.6 6.6 4.3c2.2-.2 4 1 5.4 3 1.4-2 3.2-3.2 5.4-3 3.7.3 5.7 4.1 4.2 7.5C19.5 16.4 12 21 12 21z'
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d={d} fill={filled ? 'var(--felt-red)' : 'rgba(255,255,255,0.18)'} stroke={filled ? '#9e2c2c' : '#fff'} strokeWidth="1.4" />
      <path
        d={d}
        fill="none"
        stroke="#fff"
        strokeWidth="0.9"
        strokeDasharray="1.6 1.4"
        strokeLinecap="round"
        transform="translate(12 12.4) scale(0.74) translate(-12 -12.4)"
        opacity={filled ? 0.9 : 0.6}
      />
    </svg>
  )
}

const fmt = (n) => (n == null ? '–' : n.toLocaleString('ko-KR'))

// Visitor on a shared link: like button (once per visit) and the view count.
// Owner: the same numbers, read only.
export default function BookStats({ stats, liked, onLike }) {
  const [burst, setBurst] = useState(0)

  function like() {
    if (liked) return
    setBurst((b) => b + 1)
    onLike()
  }

  return (
    <div className="book-stats">
      {onLike ? (
        <button
          type="button"
          className={`book-stats__like${liked ? ' is-liked' : ''}`}
          onClick={like}
          aria-pressed={liked}
          aria-label={liked ? `좋아요를 눌렀습니다, 좋아요 ${fmt(stats?.likes)}개` : `좋아요 누르기, 지금 ${fmt(stats?.likes)}개`}
        >
          <span className="book-stats__heart">
            <FeltHeart filled={liked} className={burst ? 'is-pop' : ''} key={burst} />
            {burst > 0 &&
              [0, 1, 2].map((i) => <FeltHeart key={`${burst}-${i}`} filled className={`book-stats__float book-stats__float--${i}`} />)}
          </span>
          <span>{liked ? '좋아요!' : '좋아요'}</span>
          <b>{fmt(stats?.likes)}</b>
        </button>
      ) : (
        <span className="book-stats__item" aria-label={`좋아요 ${fmt(stats?.likes)}개`}>
          <FeltHeart filled className="book-stats__icon" />
          <b>{fmt(stats?.likes)}</b>
        </span>
      )}
      <span className="book-stats__item" aria-label={`조회 ${fmt(stats?.views)}번`}>
        <span>조회</span>
        <b>{fmt(stats?.views)}</b>
      </span>
    </div>
  )
}
