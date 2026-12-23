import FeltLogo from './FeltLogo.jsx'
import Page from './Page.jsx'
import { bgPattern, bgTexture } from '../lib/backgrounds.js'
import storySnow from '../assets/patterns/story-snow.webp'

// The Instagram Story picture of one page (1080 × 1920, see story.css):
// the page on dark navy felt with the logo under it, no title (user's call).
// A snow page gets a light snowfall around it; a plain page gets a straight
// row of stitches near the top and bottom edges instead, never both.
// clear: only the page, no margin or shadow, for people who put their own
// background behind it.
export default function StoryFrame({ page, clear = false }) {
  if (clear) {
    return (
      <div className="story story--clear">
        <div className="story__page">
          <Page page={page} />
        </div>
      </div>
    )
  }
  const snow = Boolean(bgPattern(page.bg.pattern))
  const red = isNavy(page.bg.color)
  return (
    <div
      className={`story${red ? ' story--red' : ''}${snow ? ' story--snow' : ''}`}
      style={{
        '--story-tex': `url("${bgTexture(red ? '#c8403f' : '#45598a')}")`,
        ...(snow && { '--story-snow': `url("${storySnow}")` }),
      }}
    >
      {!snow && <StitchRows />}
      <div className="story__page">
        <Page page={page} />
      </div>
      <div className="story__logo">
        <FeltLogo />
      </div>
    </div>
  )
}

// Cream running stitch across the whole width: soft shadow, thread, light top edge.
function StitchRows() {
  return (
    <svg className="story__stitch" width="1080" height="1920" fill="none" strokeLinecap="round" strokeDasharray="30 30">
      {[72, 1848].map((y) => (
        <g key={y}>
          <path d={`M-15 ${y + 4}H1100`} stroke="rgba(10, 8, 20, 0.35)" strokeWidth="10" />
          <path d={`M-15 ${y}H1100`} stroke="#f7efe2" strokeWidth="9" />
          <path d={`M-15 ${y - 2}H1100`} stroke="rgba(255, 255, 255, 0.35)" strokeWidth="3" />
        </g>
      ))}
    </svg>
  )
}

// A darker blue page would blend into the navy felt, so it goes on red instead.
function isNavy(hex) {
  const n = parseInt(hex.slice(1), 16)
  const r = (n >> 16) & 255
  const g = (n >> 8) & 255
  const b = n & 255
  return b === Math.max(r, g, b) && b - r > 30 && (r + g + b) / 3 < 125
}
