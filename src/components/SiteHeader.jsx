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
  return (
    <header className="site-header">
      <div className="wrap-wide header-inner">
        <a className="brand" href="#/">
          <span className="brand-mark"><BrandMark /></span>
          <span>ChalkPop<span className="brand-dot">.</span></span>
        </a>
        <div className="header-actions">{children}</div>
      </div>
    </header>
  )
}
