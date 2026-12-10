// Shared SVG filter that gives flat shapes a felt-fibre texture.
// Rendered once at the app root and referenced as url(#felt).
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
      </defs>
    </svg>
  )
}
