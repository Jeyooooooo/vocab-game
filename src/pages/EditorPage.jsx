import { useRef, useState } from 'react'
import GameArt from '../components/GameArt.jsx'
import Icon from '../components/Icon.jsx'
import SiteHeader from '../components/SiteHeader.jsx'
import { accentStyle, gameById } from '../games/registry.js'
import { navigate, useLeaveGuard } from '../lib/router.js'
import { getActivity, requestPersistentStorage, saveActivity } from '../lib/storage.js'
import { askToast, dismissToast, toast } from '../lib/toast.js'
import NotFound from './NotFound.jsx'

export default function EditorPage({ gameId, activityId }) {
  const [existing] = useState(() => (activityId ? getActivity(activityId) : null))
  const game = gameById[existing?.gameId ?? gameId]
  const [title, setTitle] = useState(existing?.title ?? '')
  const [content, setContent] = useState(() => existing?.content ?? game?.defaultContent())
  // True once the teacher has typed something that isn't saved yet. An untouched example doesn't count.
  const [edited, setEdited] = useState(false)
  const errorToast = useRef(null)
  useLeaveGuard(edited ? "Leave without saving? What you've changed here will be lost." : null)

  if (!game) return <NotFound />

  // One error toast at a time: a new problem replaces the old one, and editing clears it.
  function showError(message) {
    clearError()
    errorToast.current = toast(message, { tone: 'error' })
  }

  function clearError() {
    if (errorToast.current) dismissToast(errorToast.current)
    errorToast.current = null
  }

  function change(updater) {
    setContent(updater)
    setEdited(true)
    clearError()
  }

  function save(andPlay) {
    const problem = title.trim() ? game.validate(content) : 'Give your activity a name so you can find it later.'
    if (problem) {
      showError(problem)
      return
    }
    try {
      const saved = saveActivity({ ...existing, gameId: game.id, title: title.trim(), content })
      clearError()
      requestPersistentStorage()
      // No toast before playing: it would sit on top of the game on the classroom screen.
      if (!andPlay) toast(`Saved “${saved.title}”.`, { tone: 'success' })
      navigate(andPlay ? '/play/' + saved.id : '/')
    } catch (problemSaving) {
      showError(problemSaving.message)
    }
  }

  function fillExample() {
    setContent(game.sampleContent())
    setEdited(false)
    setTitle((current) => (current.trim() ? current : game.sampleTitle))
    clearError()
  }

  function offerExample() {
    if (!edited) fillExample()
    else askToast("Replace what you've typed with the example?", { yes: 'Replace', no: 'Keep mine', onYes: fillExample })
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
                setEdited(true)
                clearError()
              }}
            />
          </label>
          {!existing && (
            <button type="button" className="example-link" onClick={offerExample}>
              <Icon name="sparkle" size={16} /> Not sure where to start? Fill in an example
            </button>
          )}
        </section>

        <game.Editor content={content} setContent={change} />

        <div className="editor-bar">
          <div className="editor-bar-inner">
            <p className="editor-bar-hint">Saved activities appear on your dashboard.</p>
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
