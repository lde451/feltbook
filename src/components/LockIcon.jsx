// A padlock whose shackle swings open and shut (.lock-icon in editor.css).
export default function LockIcon({ locked }) {
  return (
    <svg className={`lock-icon${locked ? ' is-locked' : ''}`} viewBox="0 0 24 24" aria-hidden="true">
      <path className="lock-icon__shackle" d="M8 12V8a4 4 0 0 1 8 0v4" />
      <rect className="lock-icon__body" x="4.5" y="11" width="15" height="10.5" rx="2.5" />
      <circle className="lock-icon__hole" cx="12" cy="16.2" r="1.6" />
    </svg>
  )
}
