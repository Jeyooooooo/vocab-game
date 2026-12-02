import { useEffect, useRef, useState } from 'react'
import GameArt from '../components/GameArt.jsx'
import Icon from '../components/Icon.jsx'
import SiteFooter from '../components/SiteFooter.jsx'
import SiteHeader from '../components/SiteHeader.jsx'
import { accentStyle, gameById, games } from '../games/registry.js'
import {
  deleteActivity,
  duplicateActivity,
  exportActivities,
  importActivities,
  loadActivities,
  requestPersistentStorage,
  restoreActivity,
} from '../lib/storage.js'
import { toast } from '../lib/toast.js'
import { plural } from '../lib/utils.js'

function scrollToSection(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const steps = [
  { icon: 'grid', title: 'Pick a game', text: 'Choose a template that suits your lesson.' },
  { icon: 'pencil', title: 'Add your words', text: 'Type your vocabulary, clues, pictures or questions.' },
  { icon: 'tv', title: 'Project & play', text: 'Open it on the classroom TV and let teams compete.' },
]

function HeroArt() {
  const tiles = [['S', 'correct'], ['M', 'present'], ['A', 'correct'], ['R', 'absent'], ['T', 'correct']]
  return (
    <div className="hero-art" aria-hidden="true">
      <div className="hero-tv">
        <div className="hero-screen">
          <div className="hero-screen-top">
            <span>Mystery Word</span>
            <span className="hero-timer"><Icon name="timer" size={14} /> 0:24</span>
          </div>
          <div className="hero-tiles">
            {tiles.map(([letter, mark], index) => (
              <span key={index} className={'is-' + mark} style={{ '--i': index }}>{letter}</span>
            ))}
          </div>
          <div className="hero-tiles is-empty">
            {tiles.map((_, index) => <span key={index} />)}
          </div>
          <div className="hero-scores">
            <span style={{ '--team': '#ff5f6d' }}>Red <b>12</b></span>
            <span style={{ '--team': '#3aa8ff' }}>Blue <b>9</b></span>
            <span style={{ '--team': '#ffc23d' }}>Gold <b>11</b></span>
          </div>
        </div>
        <div className="hero-stand" />
      </div>
      <span className="sticker sticker-1">🍎</span>
      <span className="sticker sticker-2">🎲</span>
      <span className="sticker sticker-3">⭐</span>
      <span className="sticker sticker-4">A+</span>
    </div>
  )
}

// A backup can come from an older version of the site or be edited by hand, so check every activity.
function isPlayable(activity) {
  const game = gameById[activity.gameId]
  if (!game || !activity.content || typeof activity.content !== 'object') return false
  try {
    return !game.validate(activity.content)
  } catch {
    return false
  }
}

// False when an activity's saved content is damaged, so its card can say so instead of crashing the page.
function isReadable(game, activity) {
  try {
    game.summary(activity.content)
    game.validate(activity.content)
    return true
  } catch {
    return false
  }
}

const countActivities = (count) => plural(count, 'activity', 'activities')

function BackupTools({ count, onImported }) {
  const fileInput = useRef(null)

  async function handleFile(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      const { added, skipped, invalid } = await importActivities(file, isPlayable)
      const parts = []
      if (added) parts.push(`Added ${countActivities(added)}.`)
      if (skipped) parts.push(`${countActivities(skipped)} ${skipped === 1 ? 'was' : 'were'} already here.`)
      if (invalid) parts.push(`${countActivities(invalid)} couldn't be read and ${invalid === 1 ? 'was' : 'were'} left out.`)
      toast(parts.join(' ') || 'That backup has no activities in it.', { tone: invalid ? 'error' : added ? 'success' : 'info' })
      if (added) {
        requestPersistentStorage()
        onImported()
      }
    } catch (error) {
      toast(error.message, { tone: 'error' })
    }
  }

  function handleExport() {
    const exported = exportActivities()
    toast(`Saved ${countActivities(exported)} to a backup file. Keep it somewhere safe, like Google Drive or a USB stick.`, { tone: 'success' })
  }

  return (
    <div className="backup">
      <div className="backup-actions">
        <button type="button" className="btn btn-light btn-small" onClick={handleExport} disabled={!count}>
          <Icon name="download" size={16} /> Back up to a file
        </button>
        <button type="button" className="btn btn-light btn-small" onClick={() => fileInput.current?.click()}>
          <Icon name="upload" size={16} /> Import a backup
        </button>
        <input ref={fileInput} type="file" accept=".json,application/json" hidden onChange={handleFile} />
      </div>
    </div>
  )
}

function ActivityCard({ activity, onChange }) {
  const game = gameById[activity.gameId]
  if (!game) return null
  const readable = isReadable(game, activity)
  const edited = new Date(activity.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })

  return (
    <li className="activity-card" style={accentStyle(game)}>
      <div className="activity-art"><GameArt id={game.id} /></div>
      <div className="activity-body">
        <p className="activity-game">{game.name}</p>
        <h3>{activity.title}</h3>
        <p className="activity-meta">
          {readable ? `${game.summary(activity.content)} · Edited ${edited}` : "This activity is damaged and can't be opened."}
        </p>
      </div>
      <div className="activity-actions">
        {readable && (
          <>
            <a className="btn btn-accent" href={'#/play/' + activity.id}><Icon name="play" /> Play</a>
            <a className="icon-btn" href={'#/edit/' + activity.id} aria-label={'Edit ' + activity.title} title="Edit"><Icon name="edit" /></a>
            <button
              type="button"
              className="icon-btn"
              aria-label={'Duplicate ' + activity.title}
              title="Duplicate"
              onClick={() => {
                try {
                  const copy = duplicateActivity(activity.id)
                  onChange()
                  if (copy) toast(`Made a copy: “${copy.title}”.`, { tone: 'success' })
                } catch (error) {
                  toast(error.message, { tone: 'error' })
                }
              }}
            >
              <Icon name="copy" />
            </button>
          </>
        )}
        <button
          type="button"
          className="icon-btn danger"
          aria-label={'Delete ' + activity.title}
          title="Delete"
          onClick={() => {
            // Delete straight away and offer Undo, instead of asking first.
            deleteActivity(activity.id)
            onChange()
            toast(`Deleted “${activity.title}”.`, {
              icon: 'trash',
              action: {
                label: 'Undo',
                onClick: () => {
                  try {
                    restoreActivity(activity)
                    onChange()
                  } catch (error) {
                    toast(error.message, { tone: 'error' })
                  }
                },
              },
            })
          }}
        >
          <Icon name="trash" />
        </button>
      </div>
    </li>
  )
}

export default function Dashboard() {
  const [activities, setActivities] = useState(loadActivities)
  const refresh = () => setActivities(loadActivities())

  // Re-ask on each visit: browsers often grant it only once the site has been used for a while.
  useEffect(() => {
    if (activities.length) requestPersistentStorage()
  }, [activities.length])

  return (
    <>
      <SiteHeader>
        <button type="button" className="nav-link hide-sm" onClick={() => scrollToSection('games')}>Games</button>
        <button type="button" className="nav-link" onClick={() => scrollToSection('mine')}>
          My activities{activities.length > 0 && <span className="nav-count">{activities.length}</span>}
        </button>
        <a className="nav-link hide-sm" href="#/about">About</a>
      </SiteHeader>

      <main>
        <section className="hero wrap-wide">
          <div className="hero-copy">
            <p className="eyebrow"><Icon name="sparkle" size={16} /> Vocabulary games for the whole class</p>
            <h1>Turn your word list into a <span className="hero-highlight">class game show.</span></h1>
            <p className="hero-lead">
              Pick a game, add your lesson's words, and put it on the classroom TV. Teams compete, everyone joins in,
              and students don't need their own devices.
            </p>
            <div className="hero-ctas">
              <button type="button" className="btn btn-primary btn-lg" onClick={() => scrollToSection('games')}>
                <Icon name="plus" /> Create an activity
              </button>
              <a className="btn btn-light btn-lg" href="#/demo/mystery-word">
                <Icon name="play" /> Try a demo
              </a>
            </div>
          </div>
          <HeroArt />
          <div className="steps" role="list" aria-label="How it works">
          {steps.map((step, index) => (
            <div key={step.title} className="step" role="listitem">
              <span className="step-icon"><Icon name={step.icon} size={24} /></span>
              <div>
                <p className="step-number">Step {index + 1}</p>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            </div>
          ))}
          </div>
        </section>

        <div className="workspace wrap-wide">
        <section id="games" className="section library">
          <div className="section-head">
            <div>
              <p className="eyebrow"><Icon name="grid" size={16} /> Game library</p>
              <h2>Choose a game</h2>
              <p>Every game is a template. You add the content, and it handles the rest.</p>
            </div>
          </div>
          <div className="game-grid">
            {games.map((game) => (
              <article key={game.id} className="game-card" style={accentStyle(game)}>
                <div className="game-card-art"><GameArt id={game.id} /></div>
                <div className="game-card-body">
                  <div className="game-tags">
                    {game.skills.map((skill) => <span key={skill}>{skill}</span>)}
                  </div>
                  <h3>{game.name}</h3>
                  <p className="game-tagline">{game.tagline}</p>
                  <p className="game-description">{game.description}</p>
                  <div className="game-card-actions">
                    <a className="btn btn-accent" href={'#/create/' + game.id}><Icon name="plus" /> Create</a>
                    <a className="btn btn-ghost" href={'#/demo/' + game.id}><Icon name="play" /> Try demo</a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="mine" className="section mine-panel">
          <div className="section-head">
            <div>
              <p className="eyebrow"><Icon name="card" size={16} /> Ready to play</p>
              <h2>My activities</h2>
              <p>Saved in this browser. Back them up to a file to keep a copy or to move them to another computer.</p>
            </div>
            <BackupTools count={activities.length} onImported={refresh} />
          </div>
          {activities.length ? (
            <ul className="activity-list">
              {activities.map((activity) => (
                <ActivityCard key={activity.id} activity={activity} onChange={refresh} />
              ))}
            </ul>
          ) : (
            <div className="empty-state">
              <div className="empty-tiles" aria-hidden="true">
                {Array.from('READY').map((letter, index) => <span key={index} style={{ '--i': index }}>{letter}</span>)}
              </div>
              <h3>No activities yet</h3>
              <p>Pick a game above to make your first one. It takes about two minutes.</p>
              <button type="button" className="btn btn-primary" onClick={() => scrollToSection('games')}>
                <Icon name="plus" /> Create an activity
              </button>
            </div>
          )}
        </section>
        </div>
      </main>

      <SiteFooter />
    </>
  )
}
