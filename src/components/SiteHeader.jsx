import Icon from './Icon.jsx'

export default function SiteHeader({ children }) {
  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <a className="brand" href="#/">
          <span className="brand-mark"><Icon name="logo" size={22} /></span>
          <span>Classboard<span className="brand-dot">.</span></span>
        </a>
        <div className="header-actions">{children}</div>
      </div>
    </header>
  )
}
