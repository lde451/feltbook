// Shared SVG filters, rendered once at the app root.
// - #felt: flat shapes get a felt-fibre texture (photo frames).
// - #feltSticker: a whole felt sticker: slightly fuzzy hand-cut edge, mottled
//   wool texture, a few stray fibres around the edge, and soft pillow shading
//   because the ornament is stuffed.
// - #feltPiece: a felt piece sewn on top of another: shaded towards its edge
//   and casting a small shadow, so the layers read as thick felt.
// - #floss: embroidery thread sitting on the felt (small shadow under it).
// - #feltBand: turns a shape into a thin band along its edge; used as a mask
//   so a wide dashed stroke becomes short stitches over the edge.
// - #feltBlush: soft wool blush on cheeks.
// Sticker filters use user units of the 100×100 sticker box.
const BOX = { filterUnits: 'userSpaceOnUse', x: -12, y: -12, width: 124, height: 124 }
const SHADE = '#3a2216'

export default function FeltDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <filter id="felt" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" result="noise" />
          <feColorMatrix
            in="noise"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.28 0"
            result="speckle"
          />
          <feComposite in="speckle" in2="SourceGraphic" operator="in" result="fibres" />
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="fibres" />
          </feMerge>
        </filter>

        <filter id="feltSticker" {...BOX} colorInterpolationFilters="sRGB">
          {/* Hand-cut edge: nudge everything a little with low noise. */}
          <feTurbulence type="fractalNoise" baseFrequency="0.3" numOctaves="2" seed="4" result="warp" />
          <feDisplacementMap in="SourceGraphic" in2="warp" scale="1.4" xChannelSelector="R" yChannelSelector="G" result="cut" />
          <feColorMatrix in="cut" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="a" />
          {/* Mottled wool: soft blotches plus fine fibres, mixed in with soft light. */}
          <feTurbulence type="fractalNoise" baseFrequency="0.08" numOctaves="2" seed="9" result="blotch" />
          <feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" seed="3" result="fibre" />
          <feComposite in="blotch" in2="fibre" operator="arithmetic" k2="0.5" k3="0.5" result="n" />
          <feColorMatrix in="n" type="matrix" values="1.25 0 0 0 -0.125  1.25 0 0 0 -0.125  1.25 0 0 0 -0.125  0 0 0 0 1" result="grain" />
          <feBlend in="grain" in2="cut" mode="soft-light" result="woolAll" />
          <feComposite in="woolAll" in2="a" operator="in" result="wool" />
          {/* Stray fibres: a faint fuzz of the same colours just outside the edge. */}
          <feGaussianBlur in="cut" stdDeviation="0.7" result="fuzzBlur" />
          <feTurbulence type="turbulence" baseFrequency="1.6 0.9" numOctaves="1" seed="2" result="fibreNoise" />
          <feColorMatrix in="fibreNoise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.6 1.5" result="fibreMask" />
          <feComposite in="fuzzBlur" in2="fibreMask" operator="in" result="fuzz" />
          {/* Stuffed: darker towards the lower-right edge, lighter towards the upper left. */}
          <feGaussianBlur in="a" stdDeviation="4" result="ab" />
          <feOffset in="ab" dx="-1.4" dy="-2" result="abUp" />
          <feComposite in="a" in2="abUp" operator="arithmetic" k2="1" k3="-1" result="rimLow" />
          <feFlood floodColor={SHADE} floodOpacity="0.34" />
          <feComposite in2="rimLow" operator="in" result="shade" />
          <feOffset in="ab" dx="1.4" dy="2" result="abDown" />
          <feComposite in="a" in2="abDown" operator="arithmetic" k2="1" k3="-1" result="rimHigh" />
          <feFlood floodColor="#fff8ec" floodOpacity="0.2" />
          <feComposite in2="rimHigh" operator="in" result="light" />
          <feMerge>
            <feMergeNode in="fuzz" />
            <feMergeNode in="wool" />
            <feMergeNode in="shade" />
            <feMergeNode in="light" />
          </feMerge>
        </filter>

        <filter id="feltPiece" {...BOX}>
          <feGaussianBlur in="SourceAlpha" stdDeviation="1.5" result="b" />
          <feOffset in="b" dx="-0.7" dy="-1" result="bUp" />
          <feComposite in="SourceAlpha" in2="bUp" operator="arithmetic" k2="1" k3="-1" result="rim" />
          <feFlood floodColor={SHADE} floodOpacity="0.3" />
          <feComposite in2="rim" operator="in" result="shade" />
          <feGaussianBlur in="SourceAlpha" stdDeviation="0.7" result="sb" />
          <feOffset in="sb" dx="0.4" dy="0.9" result="so" />
          <feFlood floodColor={SHADE} floodOpacity="0.4" />
          <feComposite in2="so" operator="in" result="drop" />
          <feMerge>
            <feMergeNode in="drop" />
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="shade" />
          </feMerge>
        </filter>

        <filter id="floss" {...BOX}>
          <feDropShadow dx="0.25" dy="0.45" stdDeviation="0.3" floodColor={SHADE} floodOpacity="0.45" />
        </filter>

        <filter id="feltBand" {...BOX}>
          <feMorphology in="SourceGraphic" operator="dilate" radius="0.3" result="out" />
          <feMorphology in="SourceGraphic" operator="erode" radius="2.6" result="in" />
          <feComposite in="out" in2="in" operator="out" />
        </filter>

        <filter id="feltBandWide" {...BOX}>
          <feMorphology in="SourceGraphic" operator="dilate" radius="0.3" result="out" />
          <feMorphology in="SourceGraphic" operator="erode" radius="5" result="in" />
          <feComposite in="out" in2="in" operator="out" />
        </filter>

        <filter id="feltBlush" {...BOX}>
          <feGaussianBlur stdDeviation="1.4" />
        </filter>
      </defs>
    </svg>
  )
}
