// A horseshoe magnet; crossed out and grey while the magnet is off.
export default function MagnetIcon({ off = false }) {
  return (
    <svg className="magnet-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" strokeWidth="5" aria-hidden="true">
      <path d="M6.5 15v-3.5a5.5 5.5 0 0 1 11 0V15" stroke={off ? '#a89c8e' : '#c8403f'} />
      <path d="M6.5 15v4.5M17.5 15v4.5" stroke={off ? '#d3cabd' : '#8b9096'} />
      {off && (
        <>
          <path d="M3.5 3.5l17 17" stroke="#fff" />
          <path d="M3.5 3.5l17 17" stroke="#3b2f2a" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
    </svg>
  )
}
