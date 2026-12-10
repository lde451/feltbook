import { useId } from 'react'
import { shapePath, insetPath } from '../lib/layouts.js'

// A photo frame: white felt border with stitching, photo inside.
// Drawn in units where the page is 1000 wide so stroke sizes match across slots.
export default function Slot({ slot, photo, editable, selected, onClick }) {
  const clipId = `clip${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const W = slot.w * 10
  const H = slot.h * 10
  const { shape } = slot

  return (
    <div
      className={`slot${editable ? ' slot--editable' : ''}${selected ? ' is-selected' : ''}`}
      style={{ left: `${slot.x}%`, top: `${slot.y}%`, width: `${slot.w}%`, height: `${slot.h}%` }}
      onClick={editable ? onClick : undefined}
    >
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        <defs>
          <clipPath id={clipId}>
            <path d={insetPath(shape, W, H, 40)} />
          </clipPath>
        </defs>
        <path d={shapePath(shape, W, H)} fill="#fffdf8" filter="url(#felt)" />
        <path
          d={insetPath(shape, W, H, 10)}
          fill="none"
          stroke="#b79f88"
          strokeWidth="3"
          strokeDasharray="12 8"
          strokeLinecap="round"
        />
        {photo ? (
          <image
            href={photo}
            x="40"
            y="40"
            width={W - 80}
            height={H - 80}
            preserveAspectRatio="xMidYMid slice"
            clipPath={`url(#${clipId})`}
          />
        ) : (
          <>
            <path d={insetPath(shape, W, H, 40)} fill="#dfe7ee" />
            {editable && (
              <text x={W / 2} y={H / 2} className="slot__hint" textAnchor="middle" dominantBaseline="middle">
                + 사진
              </text>
            )}
          </>
        )}
      </svg>
    </div>
  )
}
