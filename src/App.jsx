import ErrorBoundary from './components/ErrorBoundary.jsx'
import Toaster from './components/Toaster.jsx'
import AboutPage from './pages/AboutPage.jsx'
import Dashboard from './pages/Dashboard.jsx'
import EditorPage from './pages/EditorPage.jsx'
import NotFound from './pages/NotFound.jsx'
import PlayPage from './pages/PlayPage.jsx'
import { matchRoute, useRoute } from './lib/router.js'

const routes = [
  ['/', () => <Dashboard />],
  ['/about', () => <AboutPage />],
  ['/create/:gameId', ({ gameId }) => <EditorPage gameId={gameId} />],
  ['/edit/:id', ({ id }) => <EditorPage activityId={id} />],
  ['/play/:id', ({ id }) => <PlayPage activityId={id} />],
  ['/demo/:gameId', ({ gameId }) => <PlayPage demoGameId={gameId} />],
]

function Page({ path }) {
  for (const [pattern, render] of routes) {
    const params = matchRoute(path, pattern)
    // Keyed by path so every page starts fresh when the URL changes.
    if (params) return <ErrorBoundary key={path}>{render(params)}</ErrorBoundary>
  }
  return <NotFound />
}

export default function App() {
  const path = useRoute()
  return (
    <>
      <Page path={path} />
      <Toaster />
    </>
  )
}
