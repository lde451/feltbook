import { TAPES } from '../lib/tapes.js'

// A strip of tape: its picture repeated along the length at the tape's thickness, cut off
// at both ends.
export default function Tape({ item }) {
  const def = TAPES[item.kind]
  if (!def) return null
  return (
    <div
      className="tape"
      aria-label={def.name}
      style={{ backgroundImage: `url(${def.src})`, backgroundSize: 'auto 100%', backgroundRepeat: 'repeat-x' }}
    />
  )
}
