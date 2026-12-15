// Shared SVG filters, rendered once at the app root.
// - #felt: flat shapes get a felt-fibre texture (photo frames).
// - #feltSticker: a whole felt sticker: slightly fuzzy hand-cut edge, fine
//   matte wool texture, a few stray fibres, and a soft shadow (see FeltSheet):
//   flat like a felt-book page.
// - #feltPiece: a felt piece sewn on top of another, with a smaller shadow.
// - #floss: embroidery thread sitting on the felt (small shadow under it).
// - #feltBand(Wide/Run/Small): turns a shape into a band set in from its
//   edge; used as a mask so a wide dashed stroke becomes edge stitches.
// - #feltBlush: soft wool blush on cheeks.
// Sticker filters use user units of the 100×100 sticker box.
const BOX = { filterUnits: 'userSpaceOnUse', x: -14, y: -14, width: 130, height: 130 }
const SHADE = '#3a2216'

// One flat sheet of matte felt lying on the surface below: no gloss or
// bevel, just a soft contact shadow under its cut edge and a faint wider one.
// Produces results top, contact and soft.
function FeltSheet({ src, alpha, small = false }) {
  return (
    <>
      <feComposite in={src} in2={alpha} operator="in" result="top" />
      <feGaussianBlur in={alpha} stdDeviation={small ? 0.45 : 0.7} result="cb" />
      <feOffset in="cb" dx={small ? 0.25 : 0.4} dy={small ? 0.55 : 0.9} result="co" />
      <feFlood floodColor={SHADE} floodOpacity={small ? 0.32 : 0.3} />
      <feComposite in2="co" operator="in" result="contact" />
      <feGaussianBlur in={alpha} stdDeviation={small ? 1 : 2.2} result="sb" />
      <feOffset in="sb" dx={small ? 0.4 : 1} dy={small ? 0.9 : 2.2} result="so" />
      <feFlood floodColor={SHADE} floodOpacity={small ? 0.1 : 0.14} />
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
          <feTurbulence type="fractalNoise" baseFrequency="0.35" numOctaves="2" seed="4" result="warp" />
          <feDisplacementMap in="SourceGraphic" in2="warp" scale="0.7" xChannelSelector="R" yChannelSelector="G" result="cut" />
          <feColorMatrix in="cut" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="a" />
          {/* Mottled wool: soft blotches plus fine fibres, mixed in with soft light. */}
          <feTurbulence type="fractalNoise" baseFrequency="0.12" numOctaves="2" seed="9" result="blotch" />
          <feTurbulence type="fractalNoise" baseFrequency="1.8" numOctaves="2" seed="3" result="fibre" />
          <feComposite in="blotch" in2="fibre" operator="arithmetic" k2="0.15" k3="0.85" result="n" />
          <feColorMatrix in="n" type="matrix" values="0.8 0 0 0 0.1  0.8 0 0 0 0.1  0.8 0 0 0 0.1  0 0 0 0 1" result="grain" />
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
            <feMergeNode in="fuzz" />
            <feMergeNode in="top" />
          </feMerge>
        </filter>

        <filter id="feltPiece" {...BOX} colorInterpolationFilters="sRGB">
          <FeltSheet src="SourceGraphic" alpha="SourceAlpha" small />
          <feMerge>
            <feMergeNode in="soft" />
            <feMergeNode in="contact" />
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
          <feDropShadow dx="0.25" dy="0.45" stdDeviation="0.3" floodColor={SHADE} floodOpacity="0.38" />
        </filter>

        <filter id="floss" {...BOX}>
          <feDropShadow dx="0.25" dy="0.45" stdDeviation="0.3" floodColor={SHADE} floodOpacity="0.38" />
        </filter>

        {/* Bands set in from the edge. feltBand / feltBandWide: as deep as an
            edge stitch is long. feltBandRun / feltBandSmall: thin, for running
            stitches round big and little pieces. */}
        {[['feltBand', 1.1, 4.3], ['feltBandWide', 1.3, 5.2], ['feltBandRun', 2.2, 3.6], ['feltBandSmall', 1.1, 2.4]].map(([id, o, i]) => (
          <filter key={id} id={id} {...BOX}>
            <feMorphology in="SourceGraphic" operator="erode" radius={o} result="out" />
            <feMorphology in="SourceGraphic" operator="erode" radius={i} result="in" />
            <feComposite in="out" in2="in" operator="out" />
          </filter>
        ))}

        <filter id="feltBlush" {...BOX}>
          <feGaussianBlur stdDeviation="1.4" />
        </filter>
      </defs>
    </svg>
  )
}
