import { useState } from 'react'
import GameArt from '../components/GameArt.jsx'
import Icon from '../components/Icon.jsx'
import SiteHeader from '../components/SiteHeader.jsx'
import { accentStyle, gameById } from '../games/registry.js'
import { navigate } from '../lib/router.js'
import { getActivity, requestPersistentStorage, saveActivity } from '../lib/storage.js'
import NotFound from './NotFound.jsx'

export default function EditorPage({ gameId, activityId }) {
  const [existing] = useState(() => (activityId ? getActivity(activityId) : null))
  const game = gameById[existing?.gameId ?? gameId]
  const [title, setTitle] = useState(existing?.title ?? '')
  const [content, setContent] = useState(() => existing?.content ?? game?.defaultContent())
  const [error, setError] = useState('')

  if (!game) return <NotFound />

  function change(updater) {
    setContent(updater)
    setError('')
  }

  function save(andPlay) {
    const problem = title.trim() ? game.validate(content) : 'Give your activity a name so you can find it later.'
    if (problem) {
      setError(problem)
      return
    }
    try {
      const saved = saveActivity({ ...existing, gameId: game.id, title: title.trim(), content })
      requestPersistentStorage()
      navigate(andPlay ? '/play/' + saved.id : '/')
    } catch (problemSaving) {
      setError(problemSaving.message)
    }
  }

  function fillExample() {
    setContent(game.sampleContent())
    if (!title.trim()) setTitle(game.sampleTitle)
    setError('')
  }

  return (
    <div style={accentStyle(game)}>
      <SiteHeader>
        <a className="nav-link" href="#/"><Icon name="back" size={18} /> Dashboard</a>
      </SiteHeader>
      <main className="wrap editor">
        <header className="editor-head">
          <div className="editor-art"><GameArt id={game.id} /></div>
          <div>
            <p className="eyebrow is-accent">{existing ? 'Editing' : 'New'} · {game.name}</p>
            <h1>{game.editorTitle}</h1>
            <p>{game.editorHelp}</p>
          </div>
        </header>

        <section className="panel">
          <label className="field field-title">
            <span>Activity name</span>
            <input
              value={title}
              maxLength={80}
              placeholder="e.g. Unit 3 · Weather words"
              onChange={(event) => {
                setTitle(event.target.value)
                setError('')
              }}
            />
          </label>
          {!existing && (
            <button type="button" className="example-link" onClick={fillExample}>
              <Icon name="sparkle" size={16} /> Not sure where to start? Fill in an example
            </button>
          )}
        </section>

        <game.Editor content={content} setContent={change} />

        <div className="editor-bar">
          <div className="editor-bar-inner">
            {error ? <p className="form-error" role="alert">{error}</p> : <p className="editor-bar-hint">Saved activities appear on your dashboard.</p>}
            <div className="editor-bar-actions">
              <button type="button" className="btn btn-light" onClick={() => save(false)}>Save</button>
              <button type="button" className="btn btn-accent" onClick={() => save(true)}><Icon name="play" /> Save &amp; play</button>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
