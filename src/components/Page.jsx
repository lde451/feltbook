import { useRef } from 'react'
import { LAYOUTS } from '../lib/layouts.js'
import Slot from './Slot.jsx'
import Sticker from './Sticker.jsx'
import FeltLabel from './FeltLabel.jsx'
import PhotoFrame from './PhotoFrame.jsx'
import Transformable from './Transformable.jsx'
import { bgTexture } from '../lib/backgrounds.js'
import { withIndex } from '../lib/book.js'

// One square felt page. Used by the editor (editable), the viewer and thumbnails.
// `texture` overrides the felt photo URL for the page colour (e.g. a data URL
// when the page is drawn into an image, where outside files cannot load).
export default function Page({ page, texture, editable = false, selection, onSelect, onSlotClick, onItemChange, onCropChange }) {
  const ref = useRef(null)
  const layout = LAYOUTS[page.layout] ?? LAYOUTS.single
  const selectedItem =
    editable && selection?.kind === 'item' ? page.items.find((it) => it.id === selection.id) : null

  const tex = texture ?? bgTexture(page.bg.color)
  const isSel = (item) => Boolean(editable && selection?.kind === 'item' && selection.id === item.id)

  return (
    <div
      ref={ref}
      className={`page felt-bg pattern-${page.bg.pattern}${tex ? ' has-tex' : ''}`}
      style={{ '--felt-bg': page.bg.color, ...(tex && { '--page-tex': `url("${tex}")` }) }}
      onPointerDown={editable ? () => onSelect(null) : undefined}
    >
      <div className="page__clip">
        {/* Old fixed photo frames ("틀"). They are no longer offered; a page made
            with one still shows the frames that have a photo in them. */}
        {layout.slots.map((slot, i) => page.photos[i] && (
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
        {page.items.map((item) => (
          <Transformable
            key={item.id}
            item={item}
            pageRef={ref}
            editable={editable}
            selected={selection?.kind === 'item' && selection.id === item.id}
            // Keeps the window picked a moment earlier by the same tap (PhotoFrame's onHoleSelect).
            onSelect={() => onSelect((s) => (s?.kind === 'item' && s.id === item.id ? s : { kind: 'item', id: item.id }))}
            onChange={(patch) => onItemChange(item.id, patch)}
          >
            {item.type === 'label' ? (
              <FeltLabel item={item} />
            ) : item.type === 'photo' ? (
              <PhotoFrame
                item={item}
                editable={editable}
                selected={isSel(item)}
                hole={isSel(item) ? (selection.hole ?? 0) : 0}
                adjust={isSel(item) && selection.crop}
                onCropChange={onItemChange && ((crop) => onItemChange(item.id, { crops: withIndex(item.crops, selection.hole ?? 0, crop) }))}
                onHoleSelect={(hole) => onSelect((s) => ({ kind: 'item', id: item.id, hole, crop: s?.id === item.id && s.crop }))}
              />
            ) : (
              <Sticker kind={item.kind} color={item.color} thread={item.thread} pattern={item.pattern} border={item.border} />
            )}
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
