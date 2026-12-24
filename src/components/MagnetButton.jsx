import MagnetIcon from './MagnetIcon.jsx'

// Turns the magnet on and off. iconOnly: no words, for the narrow bar on phones.
export default function MagnetButton({ on, onChange, iconOnly = false }) {
  return (
    <button
      type="button"
      className="magnet-button"
      aria-pressed={on}
      aria-label="자석"
      title={on ? '자석 끄기' : '자석 켜기 (가운데와 90도에 착 붙어요)'}
      onClick={() => onChange(!on)}
    >
      <MagnetIcon off={!on} />
      {!iconOnly && (on ? '자석 켜짐' : '자석 꺼짐')}
    </button>
  )
}
