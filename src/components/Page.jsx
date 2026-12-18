import { useRef } from 'react'
import { LAYOUTS } from '../lib/layouts.js'
import Slot from './Slot.jsx'
import Sticker from './Sticker.jsx'
import FeltLabel from './FeltLabel.jsx'
import Transformable from './Transformable.jsx'

// One square felt page. Used by the editor (editable) and, later, the viewer.
// `cover` adds the thick binding stitch down the left edge of the front cover.
export default function Page({ page, cover = false, editable = false, selection, onSelect, onSlotClick, onItemChange, onCropChange }) {
  const ref = useRef(null)
  const layout = LAYOUTS[page.layout] ?? LAYOUTS.single
  const selectedItem =
    editable && selection?.kind === 'item' ? page.items.find((it) => it.id === selection.id) : null

  return (
    <div
      ref={ref}
      className={`page felt-bg pattern-${page.bg.pattern}`}
      style={{ '--felt-bg': page.bg.color }}
      onPointerDown={editable ? () => onSelect(null) : undefined}
    >
      <div className="page__clip">
        {layout.slots.map((slot, i) => (
          <Slot
            key={`${page.layout}-${i}`}
            slot={slot}
            photo={page.photos[i]}
            crop={page.crops?.[i]}
            editable={editable}
            selected={selection?.kind === 'slot' && selection.index === i}
            onClick={() => onSlotClick(i)}
            onCropChange={onCropChange && ((crop) => onCropChange(i, crop))}
          />
        ))}
        {cover && <CoverStitch bg={page.bg.color} />}
        {page.items.map((item) => (
          <Transformable
            key={item.id}
            item={item}
            pageRef={ref}
            editable={editable}
            selected={selection?.kind === 'item' && selection.id === item.id}
            onSelect={() => onSelect({ kind: 'item', id: item.id })}
            onChange={(patch) => onItemChange(item.id, patch)}
          >
            {item.type === 'label' ? <FeltLabel item={item} /> : <Sticker kind={item.kind} color={item.color} thread={item.thread} pattern={item.pattern} border={item.border} />}
          </Transformable>
        ))}
      </div>
      {selectedItem && (
        <div className="page__overlay">
          <Transformable
            part="overlay"
            item={selectedItem}
            pageRef={ref}
            editable
            selected
            onSelect={() => {}}
            onChange={(patch) => onItemChange(selectedItem.id, patch)}
          />
        </div>
      )}
    </div>
  )
}

// A row of thick running stitches down the cover's left edge, like a hand-bound
// book. Cream thread on dark felt, brown thread on light felt so it always shows.
// Drawn under stickers and labels so they can sit on top of it.
function CoverStitch({ bg }) {
  const thread = isLight(bg) ? '#7a4e3a' : '#fff6e4'
  const line = { x1: 7, y1: 5.2, x2: 7, y2: 95, strokeDasharray: '4.6 3', strokeLinecap: 'round' }
  return (
    <svg className="page__stitch" viewBox="0 0 100 100" aria-hidden="true">
      <line {...line} transform="translate(0.35 0.45)" stroke="rgba(0,0,0,0.28)" strokeWidth="1.9" />
      <line {...line} stroke={thread} strokeWidth="1.7" />
      <line {...line} transform="translate(-0.3 0)" stroke="#fff" strokeOpacity="0.35" strokeWidth="0.45" />
    </svg>
  )
}

function isLight(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex ?? '')
  if (!m) return false
  const n = parseInt(m[1], 16)
  const lum = 0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)
  return lum > 170
}
