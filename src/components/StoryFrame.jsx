import FeltLogo from './FeltLogo.jsx'
import Page from './Page.jsx'
import { BACKGROUNDS, bgPattern, bgTexture } from '../lib/backgrounds.js'
import stitchCream from '../assets/patterns/stitch-cream.webp'
import stitchWhite from '../assets/patterns/stitch-white.webp'
import stitchWhiteSoft from '../assets/patterns/stitch-white-soft.webp'
import storySnow from '../assets/patterns/story-snow.webp'

// How much the outer felt is darkened, so a page of the same colour still
// stands out on it. Thread is white, but cream on the pure white felt, where white would vanish.
// The pale felts use thread with a lighter shadow.
const FELTS = {
  navy: { shade: 'rgba(8, 12, 38, 0.42)' },
  red: { shade: 'rgba(40, 6, 12, 0.3)' },
  green: { shade: 'rgba(4, 20, 12, 0.3)' },
  black: { shade: 'rgba(0, 0, 0, 0.2)' },
  purewhite: { shade: 'rgba(60, 50, 40, 0.02)', thread: stitchCream },
  white: { shade: 'rgba(70, 45, 20, 0.07)', thread: stitchWhiteSoft },
  yellow: { shade: 'rgba(90, 50, 0, 0.08)', thread: stitchWhiteSoft },
  pink: { shade: 'rgba(90, 10, 30, 0.12)', thread: stitchWhiteSoft },
  sky: { shade: 'rgba(10, 40, 90, 0.14)', thread: stitchWhiteSoft },
}

// The Instagram Story picture of one page (1080 × 1920, see story.css):
// the page on a larger sheet of felt with the logo under it, no title (user's call).
// felt: key of the outer felt colour (BACKGROUNDS).
// A snow page gets a light snowfall around it; a plain page gets a straight
// row of stitches near the top and bottom edges instead, never both.
// clear: only the page, no margin or shadow, for people who put their own
// background behind it.
export default function StoryFrame({ page, felt = defaultStoryFelt(page), clear = false }) {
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
  const { shade, thread = stitchWhite } = FELTS[felt]
  const row = { backgroundImage: `url("${thread}")` }
  return (
    <div
      className={`story${snow ? ' story--snow' : ''}`}
      style={{
        '--story-shade': shade,
        '--story-tex': `url("${bgTexture(BACKGROUNDS.find((bg) => bg.key === felt).color)}")`,
        ...(snow && { '--story-snow': `url("${storySnow}")` }),
      }}
    >
      {!snow && (
        <>
          <div className="story__stitch story__stitch--top" style={row} />
          <div className="story__stitch story__stitch--bottom" style={row} />
        </>
      )}
      <div className="story__page">
        <Page page={page} />
      </div>
      <div className="story__logo">
        <FeltLogo />
      </div>
    </div>
  )
}

// The outer felt until the user picks one: navy, or red for a darker blue page,
// which would blend into the navy.
export function defaultStoryFelt(page) {
  const n = parseInt(page.bg.color.slice(1), 16)
  const r = (n >> 16) & 255
  const g = (n >> 8) & 255
  const b = n & 255
  return b === Math.max(r, g, b) && b - r > 30 && (r + g + b) / 3 < 125 ? 'red' : 'navy'
}
