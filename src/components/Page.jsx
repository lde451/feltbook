import { memo, useRef, useState } from 'react'
import { LAYOUTS } from '../lib/layouts.js'
import Slot from './Slot.jsx'
import Sticker, { STICKERS } from './Sticker.jsx'
import FeltLabel from './FeltLabel.jsx'
import PhotoFrame from './PhotoFrame.jsx'
import Transformable from './Transformable.jsx'
import Tape from './Tape.jsx'
import { onPicked } from './PanZoom.jsx'
import { bgPattern, bgStitch, bgTexture } from '../lib/backgrounds.js'
import { withIndex } from '../lib/book.js'
import { pullToQuarter } from '../lib/magnet.js'

// One square felt page. Used by the editor (editable), the viewer and thumbnails.
// `texture` overrides the felt photo URL for the page colour (e.g. a data URL
// when the page is drawn into an image, where outside files cannot load).
// `tapSelect`: the page sits in a PanZoom, so items are picked by a tap, not by touching down.
// `magnet`: moved items catch on the middle of the page, turned ones on quarter turns.
export default memo(function Page({ page, texture, editable = false, tapSelect = false, magnet = false, selection, onSelect, onSlotClick, onEmptyHoleTap, onItemChange, onCropChange }) {
  const ref = useRef(null)
  const layout = LAYOUTS[page.layout] ?? LAYOUTS.single
  const selectedItem =
    editable && selection?.kind === 'item' ? page.items.find((it) => it.id === selection.id) : null
  const touches = useRef(new Map())
  const [lines, setLines] = useState(null) // middle lines the dragged item is caught on: { v, h }
  const pinch = useRef(null) // set while two fingers resize/rotate the selected item

  // Two fingers scale and turn the selected sticker or label. Inside a PanZoom at least one
  // of them has to be on it; otherwise they zoom the book.
  // Runs in the capture phase so the second finger neither deselects nor starts a drag.
  function touchDown(e) {
    if (e.pointerType !== 'touch') return
    touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY, picked: onPicked(e.target) })
    // While a frame's photo is being positioned, two fingers zoom the photo instead (PhotoFrame).
    if (touches.current.size !== 2 || !selectedItem || selection?.crop) return
    if (tapSelect && ![...touches.current.values()].some((t) => t.picked)) return
    e.stopPropagation()
    e.currentTarget.setPointerCapture(e.pointerId)
    const [a, b] = [...touches.current.values()]
    pinch.current = {
      dist: Math.hypot(b.x - a.x, b.y - a.y) || 1,
      angle: Math.atan2(b.y - a.y, b.x - a.x),
      start: selectedItem,
    }
  }

  function touchMove(e) {
    if (!touches.current.has(e.pointerId)) return
    touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const pz = pinch.current
    if (!pz || touches.current.size < 2) return
    e.stopPropagation()
    const [a, b] = [...touches.current.values()]
    const { start } = pz
    const k = Math.hypot(b.x - a.x, b.y - a.y) / pz.dist
    const w = Math.min(140, Math.max(4, start.w * k))
    const h = start.h * (w / start.w)
    let rot = (start.rot || 0) + ((Math.atan2(b.y - a.y, b.x - a.x) - pz.angle) * 180) / Math.PI
    rot = ((rot + 540) % 360) - 180
    if (magnet) rot = pullToQuarter(rot)
    onItemChange(start.id, {
      w,
      h,
      x: start.x + start.w / 2 - w / 2,
      y: start.y + start.h / 2 - h / 2,
      rot: Math.round(rot),
    })
  }

  function touchUp(e) {
    touches.current.delete(e.pointerId)
    if (touches.current.size < 2) pinch.current = null
  }

  const tex = texture ?? bgTexture(page.bg.color)
  const pattern = bgPattern(page.bg.pattern)
  const isSel = (item) => Boolean(editable && selection?.kind === 'item' && selection.id === item.id)

  return (
    <div
      ref={ref}
      className={`page felt-bg${tex ? ' has-tex' : ''}${pattern ? ' has-pattern' : ''}`}
      style={{ '--felt-bg': page.bg.color, '--page-stitch': `url("${bgStitch(page.bg.color)}")`, ...(tex && { '--page-tex': `url("${tex}")` }), ...(pattern && { '--page-pattern': `url("${pattern}")` }) }}
      onPointerDown={editable && !tapSelect ? () => onSelect(null) : undefined}
      onClick={editable && tapSelect ? (e) => !e.target.closest('.item, .slot, .item__handle') && onSelect(null) : undefined}
      onPointerDownCapture={editable ? touchDown : undefined}
      onPointerMoveCapture={editable ? touchMove : undefined}
      onPointerUpCapture={editable ? touchUp : undefined}
      onPointerCancelCapture={editable ? touchUp : undefined}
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
            pinchRef={pinch}
            tapSelect={tapSelect}
            editable={editable}
            selected={selection?.kind === 'item' && selection.id === item.id}
            magnet={magnet}
            onLines={setLines}
            // Keeps the window picked a moment earlier by the same tap (PhotoFrame's onHoleSelect).
            onSelect={() => onSelect((s) => (s?.kind === 'item' && s.id === item.id ? s : { kind: 'item', id: item.id }))}
            onTap={onEmptyHoleTap && item.type === 'photo' ? (el) => {
              const hole = el.closest('[data-empty-hole]')
              if (hole) onEmptyHoleTap(item.id, Number(hole.dataset.emptyHole))
            } : undefined}
            onChange={(patch) => onItemChange(item.id, patch)}
          >
            {item.type === 'label' ? (
              <FeltLabel item={item} />
            ) : item.type === 'tape' ? (
              <Tape item={item} />
            ) : item.type === 'photo' ? (
              <PhotoFrame
                item={item}
                editable={editable}
                tapSelect={tapSelect}
                selected={isSel(item)}
                hole={isSel(item) ? (selection.hole ?? 0) : 0}
                adjust={isSel(item) && selection.crop}
                onCropChange={onItemChange && ((crop) => onItemChange(item.id, { crops: withIndex(item.crops, selection.hole ?? 0, crop) }))}
                onHoleSelect={(hole) => onSelect((s) => ({ kind: 'item', id: item.id, hole, crop: s?.id === item.id && s.crop }))}
              />
            ) : (
              <Sticker kind={item.kind} color={item.color} thread={item.thread} pattern={item.pattern}
                rot={STICKERS[item.kind]?.turns ? item.rot : undefined} />
            )}
          </Transformable>
        ))}
      </div>
      {selectedItem && (
        <div className="page__overlay">
          {lines?.v && <span className="page__middle page__middle--v" />}
          {lines?.h && <span className="page__middle page__middle--h" />}
          <Transformable
            part="overlay"
            item={selectedItem}
            pageRef={ref}
            pinchRef={pinch}
            editable
            selected
            magnet={magnet}
            onSelect={() => {}}
            onChange={(patch) => onItemChange(selectedItem.id, patch)}
          />
        </div>
      )}
    </div>
  )
})
