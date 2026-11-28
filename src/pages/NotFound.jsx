import Icon from '../components/Icon.jsx'
import SiteHeader from '../components/SiteHeader.jsx'

export default function NotFound({ message = "We couldn't find that page." }) {
  return (
    <>
      <SiteHeader />
      <main className="wrap not-found">
        <div className="empty-tiles" aria-hidden="true">
          {Array.from('OOPS').map((letter, index) => <span key={index} style={{ '--i': index }}>{letter}</span>)}
        </div>
        <h1>Nothing here</h1>
        <p>{message}</p>
        <a className="btn btn-primary" href="#/"><Icon name="back" /> Back to dashboard</a>
      </main>
    </>
  )
}
