import { inkOn } from '../lib/colors.js'
import { FRAMES } from '../lib/frames.js'
import { labelColor } from '../lib/labels.js'
import LockIcon from './LockIcon.jsx'
import Sticker, { STICKERS } from './Sticker.jsx'
import Tape from './Tape.jsx'
import { TAPES } from '../lib/tapes.js'

// Stickers and labels of the page, front-most first. Tapping a row selects the
// item even when it is hidden under others or locked.
export default function LayerList({ items, selectedId, onSelect, onMove, onToggleLock }) {
  if (!items.length) return <p className="layer-empty">아직 붙인 스티커나 글씨가 없습니다.</p>
  const rows = items.map((it, i) => ({ it, i })).reverse()
  return (
    <ul className="layers">
      {rows.map(({ it, i }) => (
        <li key={it.id} className={`layer${it.id === selectedId ? ' is-active' : ''}${it.locked ? ' is-locked' : ''}`}>
          <button type="button" className="layer__pick" onClick={() => onSelect(it.id)}>
            <span className="layer__thumb">
              {it.type === 'label' ? (
                <span className="layer__label" style={{ background: labelColor(it.color), color: inkOn(labelColor(it.color)) }}>가</span>
              ) : it.type === 'photo' ? (
                <img className="layer__frame" src={FRAMES[it.frame]?.src} alt="" />
              ) : it.type === 'tape' ? (
                <span className="tape-thumb"><Tape item={it} /></span>
              ) : (
                <Sticker kind={it.kind} color={it.color} thread={it.thread} pattern={it.pattern} />
              )}
            </span>
            <span className="layer__name">{it.type === 'label' ? it.text || '글씨' : it.type === 'photo' ? FRAMES[it.frame]?.name ?? '사진 프레임' : it.type === 'tape' ? TAPES[it.kind]?.name ?? '띠' : STICKERS[it.kind]?.name ?? '스티커'}</span>
          </button>
          <button type="button" aria-label="앞으로" onClick={() => onMove(it.id, 1)} disabled={i === items.length - 1}>▲</button>
          <button type="button" aria-label="뒤로" onClick={() => onMove(it.id, -1)} disabled={i === 0}>▼</button>
          <button
            type="button"
            className={it.locked ? 'is-active' : ''}
            onClick={() => onToggleLock(it)}
            aria-label={it.locked ? '잠금 풀기' : '잠그기'}
            title={it.locked ? '잠금 풀기' : '잠그기'}
          >
            <LockIcon locked={it.locked} />
          </button>
        </li>
      ))}
    </ul>
  )
}
