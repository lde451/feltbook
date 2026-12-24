import { useEffect, useState } from 'react'
import MenuIcon from './MenuIcon.jsx'

// The phone editor's "≡" button and the list it opens (children: a function of `close`).
export default function BarMenu({ children }) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <div className="bar-menu">
      <button type="button" className="bar-menu__toggle" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="메뉴">
        <MenuIcon />
      </button>
      {open && (
        <>
          <div className="bar-menu__away" onClick={() => setOpen(false)} />
          <div className="bar-menu__list">{children(() => setOpen(false))}</div>
        </>
      )}
    </div>
  )
}
