import FeltLogo from './FeltLogo.jsx'
import Page from './Page.jsx'

// The Instagram Story picture of one page (1080 × 1920, see story.css).
// clear: only the page, no margin or shadow, for people who put their own
// background behind it.
export default function StoryFrame({ page, title, clear = false }) {
  if (clear) {
    return (
      <div className="story story--clear">
        <div className="story__page">
          <Page page={page} />
        </div>
      </div>
    )
  }
  const bg = storyBackground(page.bg.color)
  const lightInk = luminance(bg) < 185
  return (
    <div
      className={`story pattern-${page.bg.pattern}${lightInk ? ' story--light-ink' : ''}`}
      style={{ '--story-bg': bg, '--story-ink': lightInk ? '#fffdf8' : '#3b2f2a' }}
    >
      {title && <div className="story__title">{title}</div>}
      <div className="story__page">
        <Page page={page} />
      </div>
      <div className="story__logo">
        <FeltLogo />
      </div>
    </div>
  )
}

// The page's colour a shade darker and a little greyer, so the page still
// stands out on it.
// Very dark pages get a lighter shade instead.
export function storyBackground(hex) {
  const n = parseInt(hex.slice(1), 16)
  const [h, s, l] = rgbToHsl((n >> 16) & 255, (n >> 8) & 255, n & 255)
  return l < 0.22 ? hslToHex(h, s, l + 0.1) : hslToHex(h, s * 0.7, l * 0.83)
}

// Like inkOn in colors.js, but white text is kept on mid tones too, as in the
// chosen design; only light backgrounds get dark text.
function luminance(hex) {
  const n = parseInt(hex.slice(1), 16)
  return 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)
}

function rgbToHsl(r, g, b) {
  r /= 255
  g /= 255
  b /= 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  if (max === min) return [0, 0, l]
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [h / 6, s, l]
}

function hslToHex(h, s, l) {
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s
  const p = 2 * l - q
  const ch = (t) => {
    t = (t + 1) % 1
    const v = t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p
    return Math.round(v * 255).toString(16).padStart(2, '0')
  }
  return `#${ch(h + 1 / 3)}${ch(h)}${ch(h - 1 / 3)}`
}
