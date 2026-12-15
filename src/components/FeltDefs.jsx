// Shared SVG filters, rendered once at the app root.
// - #felt: flat shapes get a felt-fibre texture (photo frames).
// - #feltSticker: a whole felt sticker: slightly fuzzy hand-cut edge, mottled
//   wool texture, a few stray fibres, and lit like a sheet of felt (see
//   FeltSheet): flat like a felt-book page, not stuffed, but with thickness.
// - #feltPiece: a felt piece sewn on top of another, lit the same way with a
//   thinner side and smaller shadows.
// - #floss: embroidery thread sitting on the felt (small shadow under it).
// - #feltBand: turns a shape into a thin band along its edge; used as a mask
//   so a wide dashed stroke becomes short stitches over the edge.
// - #feltBlush: soft wool blush on cheeks.
// Sticker filters use user units of the 100×100 sticker box.
const BOX = { filterUnits: 'userSpaceOnUse', x: -14, y: -14, width: 130, height: 130 }
const SHADE = '#3a2216'

// One sheet of felt lying on the surface below, lit from the upper left like
// the buttons: the cut edge rounds off over a unit or two (light on the upper
// left rim, shade on the lower right), the sheet's own darker side shows below
// it, and it casts a crisp contact shadow plus a soft one. The top stays flat.
// Produces results top, side, contact and soft.
function FeltSheet({ src, alpha, small = false }) {
  const k = small ? 0.62 : 1
  return (
    <>
      <feGaussianBlur in={alpha} stdDeviation={small ? 0.9 : 1.2} result="height" />
      <feDiffuseLighting in="height" surfaceScale={small ? 2.6 : 3.2} diffuseConstant="1" lightingColor="#fff" result="lit">
        <feDistantLight azimuth="225" elevation="55" />
      </feDiffuseLighting>
      {/* Flat top (N·L = sin 55°) maps to mid grey, so soft light leaves it alone. */}
      <feColorMatrix in="lit" type="matrix" values="1.7 0 0 0 -0.89  1.7 0 0 0 -0.89  1.7 0 0 0 -0.89  0 0 0 0 1" result="relief" />
      <feBlend in="relief" in2={src} mode="soft-light" result="litAll" />
      <feComposite in="litAll" in2={alpha} operator="in" result="top" />
      <feColorMatrix in={src} type="matrix" values="0.55 0 0 0 0  0 0.52 0 0 0  0 0 0.5 0 0  0 0 0 1 0" result="sideTone" />
      <feOffset in="sideTone" dx={0.35 * k} dy={1.1 * k} result="side" />
      <feGaussianBlur in={alpha} stdDeviation={0.7 * k} result="cb" />
      <feOffset in="cb" dx={0.6 * k} dy={1.5 * k} result="co" />
      <feFlood floodColor={SHADE} floodOpacity="0.38" />
      <feComposite in2="co" operator="in" result="contact" />
      <feGaussianBlur in={alpha} stdDeviation={small ? 1.6 : 3} result="sb" />
      <feOffset in="sb" dx={small ? 0.9 : 2.2} dy={small ? 1.8 : 3.6} result="so" />
      <feFlood floodColor={SHADE} floodOpacity={small ? 0.18 : 0.22} />
      <feComposite in2="so" operator="in" result="soft" />
    </>
  )
}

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
          <FeltSheet src="wool" alpha="a" />
          <feMerge>
            <feMergeNode in="soft" />
            <feMergeNode in="contact" />
            <feMergeNode in="side" />
            <feMergeNode in="fuzz" />
            <feMergeNode in="top" />
          </feMerge>
        </filter>

        <filter id="feltPiece" {...BOX} colorInterpolationFilters="sRGB">
          <FeltSheet src="SourceGraphic" alpha="SourceAlpha" small />
          <feMerge>
            <feMergeNode in="soft" />
            <feMergeNode in="contact" />
            <feMergeNode in="side" />
            <feMergeNode in="top" />
          </feMerge>
        </filter>

        {/* Edge stitches are cut out of a dashed stroke by a mask, so their ends
            are square; this rounds them off like a length of thread, then
            adds the thread's shadow. */}
        <filter id="flossEdge" {...BOX}>
          <feGaussianBlur in="SourceGraphic" stdDeviation="0.45" result="b" />
          <feComponentTransfer in="b" result="round">
            <feFuncA type="linear" slope="3.2" intercept="-1.1" />
          </feComponentTransfer>
          <feDropShadow dx="0.35" dy="0.6" stdDeviation="0.35" floodColor={SHADE} floodOpacity="0.5" />
        </filter>

        <filter id="floss" {...BOX}>
          <feDropShadow dx="0.35" dy="0.6" stdDeviation="0.35" floodColor={SHADE} floodOpacity="0.5" />
        </filter>

        <filter id="feltBand" {...BOX}>
          <feMorphology in="SourceGraphic" operator="dilate" radius="0.3" result="out" />
          <feMorphology in="SourceGraphic" operator="erode" radius="2.4" result="in" />
          <feComposite in="out" in2="in" operator="out" />
        </filter>

        {/* Thin rings just past the inner end of the edge stitches: where the needle goes in. */}
        <filter id="feltBandHole" {...BOX}>
          <feMorphology in="SourceGraphic" operator="erode" radius="2.1" result="out" />
          <feMorphology in="SourceGraphic" operator="erode" radius="3.1" result="in" />
          <feComposite in="out" in2="in" operator="out" />
        </filter>
        <filter id="feltBandWideHole" {...BOX}>
          <feMorphology in="SourceGraphic" operator="erode" radius="4.5" result="out" />
          <feMorphology in="SourceGraphic" operator="erode" radius="5.5" result="in" />
          <feComposite in="out" in2="in" operator="out" />
        </filter>

        <filter id="feltBandWide" {...BOX}>
          <feMorphology in="SourceGraphic" operator="dilate" radius="0.3" result="out" />
          <feMorphology in="SourceGraphic" operator="erode" radius="4.8" result="in" />
          <feComposite in="out" in2="in" operator="out" />
        </filter>

        <filter id="feltBlush" {...BOX}>
          <feGaussianBlur stdDeviation="1.4" />
        </filter>
      </defs>
    </svg>
  )
}
