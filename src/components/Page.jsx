import { useRef } from 'react'
import { LAYOUTS } from '../lib/layouts.js'
import Slot from './Slot.jsx'
import Sticker from './Sticker.jsx'
import FeltLabel from './FeltLabel.jsx'
import Transformable from './Transformable.jsx'
import CoverStitch from './CoverStitch.jsx'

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

