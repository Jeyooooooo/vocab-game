import CrosswordArt from './crossword/CrosswordArt.jsx'
import CrosswordEditor from './crossword/CrosswordEditor.jsx'

const templates = [
  {
    id: 'crossword',
    name: 'Crossword Puzzle',
    category: 'Word game',
    description: 'Turn your lesson vocabulary into a crossword using your own words and clues.',
    path: '/crossword',
  },
]

const icons = {
  logo: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><path d="M17.5 14v7m-3.5-3.5h7" /></>,
  grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
  down: <path d="M12 4v15m-6-6 6 6 6-6" />,
}

function Icon({ name }) {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {icons[name]}
    </svg>
  )
}

function TemplateCard({ template }) {
  return (
    <article className="template-card">
      <div className="template-art">
        <CrosswordArt />
      </div>
      <div className="template-body">
        <p className="template-category">{template.category}</p>
        <h3>{template.name}</h3>
        <p className="template-description">{template.description}</p>
        <a className="preview-button template-link" href={template.path}>
          Open editor <Icon name="arrow" />
        </a>
      </div>
    </article>
  )
}

export default function App() {
  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="/">
            <span className="brand-icon"><Icon name="logo" /></span>
            <span>Classboard<span className="brand-period">.</span></span>
          </a>
          <span className="workspace-label">Teacher workspace</span>
        </div>
      </header>

      {window.location.pathname.replace(/\/$/, '') === '/crossword' ? <CrosswordEditor /> : <Dashboard />}
    </>
  )
}

function Dashboard() {
  return (
    <main id="top" className="dashboard">
      <section className="welcome" aria-labelledby="welcome-title">
        <div className="welcome-copy">
          <h1 id="welcome-title">Make it a<br />class game.</h1>
          <p className="welcome-description">Choose a game template and bring your own lesson content. Then invite students up to play.</p>
          <a className="browse-button" href="#templates">Browse templates <Icon name="down" /></a>
        </div>
        <div className="welcome-art">
          <CrosswordArt />
        </div>
      </section>

      <section id="templates" className="library" aria-labelledby="templates-title" tabIndex={-1}>
        <div className="library-heading">
          <div>
            <p className="library-label"><Icon name="grid" /> Template library</p>
            <h2 id="templates-title">Game templates</h2>
            <p>Pick a format for your next classroom activity.</p>
          </div>
          <span className="template-count">{templates.length} {templates.length === 1 ? 'template' : 'templates'}</span>
        </div>
        <div className="template-list">
          {templates.map((template) => (
            <TemplateCard key={template.id} template={template} />
          ))}
        </div>
      </section>
    </main>
  )
}
