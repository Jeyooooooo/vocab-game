export default function SiteFooter() {
  return (
    <footer className="site-footer wrap-wide">
      <span>© {new Date().getFullYear()} ChalkPop. All rights reserved.</span>
      <span className="footer-links">
        <span>Activities are saved in this browser.</span>
        <a href="#/about">About</a>
      </span>
    </footer>
  )
}
