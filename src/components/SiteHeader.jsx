import { Children, useEffect, useRef, useState } from 'react'
import Icon from './Icon.jsx'

// The ChalkPop mark: a stick of chalk with a burst at its tip. Same drawing as public/favicon.svg,
// minus the purple tile, which .brand-mark provides.
function BrandMark() {
  return (
    <svg aria-hidden="true" width="34" height="34" viewBox="0 0 40 40">
      <g transform="rotate(-45 20 20)">
        <rect x="5" y="16.5" width="20" height="7" rx="2.5" fill="#fff" />
        <rect x="8.5" y="16.5" width="6" height="7" fill="var(--coral)" />
      </g>
      <path d="M27.5 16.5h4.5M26.6 13.4l3.4-3.4M23.5 12.5V8" fill="none" stroke="var(--sun)" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="31.5" cy="22.5" r="1.6" fill="#fff" />
      <circle cx="17.5" cy="10" r="1.3" fill="#fff" />
    </svg>
  )
}

export default function SiteHeader({ children }) {
  const [open, setOpen] = useState(false)
  const headerRef = useRef(null)
  // With several nav links, phones get a hamburger menu instead of a cramped row.
  const collapsible = Children.toArray(children).length > 1

  useEffect(() => {
    if (!open) return
    function onPointer(event) {
      if (!headerRef.current?.contains(event.target)) setOpen(false)
    }
    function onKey(event) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <header ref={headerRef} className="site-header">
      <div className="wrap-wide header-inner">
        <a className="brand" href="#/">
          <span className="brand-mark"><BrandMark /></span>
          <span>ChalkPop<span className="brand-dot">.</span></span>
        </a>
        {collapsible && (
          <button
            type="button"
            className="menu-toggle"
            aria-expanded={open}
            aria-controls="site-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen(!open)}
          >
            <Icon name={open ? 'close' : 'menu'} size={24} />
          </button>
        )}
        <nav
          id="site-nav"
          className={'header-actions' + (collapsible ? ' is-collapsible' : '') + (open ? ' is-open' : '')}
          onClick={(event) => {
            if (event.target.closest('a, button')) setOpen(false)
          }}
        >
          {children}
        </nav>
      </div>
    </header>
  )
}
