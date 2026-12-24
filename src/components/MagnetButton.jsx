import MagnetIcon from './MagnetIcon.jsx'

// Turns the magnet on and off. A picture only, by the user's choice.
export default function MagnetButton({ on, onChange }) {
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
    </button>
  )
}
