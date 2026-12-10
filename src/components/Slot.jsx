import { useId } from 'react'
import { shapePath, insetPath } from '../lib/layouts.js'

// A photo frame: cream felt patch with stitching, coloured felt frame, photo inside.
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
        <g filter="url(#felt)">
          <path d={shapePath(shape, W, H)} fill="#f7f0e1" />
          <path d={insetPath(shape, W, H, 22)} fill={slot.frame} />
        </g>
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
        <path
          d={insetPath(shape, W, H, 31)}
          fill="none"
          stroke="#fff"
          strokeOpacity="0.85"
          strokeWidth="3"
          strokeDasharray="10 7"
          strokeLinecap="round"
        />
      </svg>
    </div>
  )
}
