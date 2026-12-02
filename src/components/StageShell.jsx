import { useEffect, useRef, useState } from 'react'
import Icon from './Icon.jsx'
import Scoreboard from './Scoreboard.jsx'
import Timer from './Timer.jsx'
import { accentStyle } from '../games/registry.js'
import { isLeaveGuarded } from '../lib/router.js'
import { isSoundOn, setSoundOn } from '../lib/sound.js'
import { useModal } from '../lib/useModal.js'
import { keepFocus } from '../lib/utils.js'

// Our own pop-up rather than the browser's, which would drop the class out of full screen.
function ExitConfirm({ onStay, onExit }) {
  const stayRef = useModal(onStay)
  return (
    <div className="mw-confirm" role="alertdialog" aria-modal="true" aria-labelledby="exit-title">
      <div className="mw-confirm-card">
        <h2 id="exit-title" className="cw-claim-title">Leave the game?</h2>
        <p className="mw-confirm-note">The scores and progress will be lost.</p>
        <button ref={stayRef} type="button" className="stage-cta mw-confirm-submit" onClick={onStay}>
          <Icon name="play" /> Keep playing
        </button>
        <button type="button" className="mw-confirm-edit" onClick={onExit}>
          <Icon name="back" size={18} /> Exit game
        </button>
      </div>
    </div>
  )
}

// The full-screen "TV view" every game is played in.
export default function StageShell({ game, title, teams, onScore, activeTeam, onExit, children }) {
  const stageRef = useRef(null)
  const [fullscreen, setFullscreen] = useState(false)
  const [sound, setSound] = useState(isSoundOn)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    function sync() {
      setFullscreen(document.fullscreenElement === stageRef.current)
    }
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])

  function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen()
    else stageRef.current.requestFullscreen?.().catch(() => {})
  }

  function toggleSound() {
    setSoundOn(!sound)
    setSound(!sound)
  }

  return (
    <div ref={stageRef} className="stage" style={accentStyle(game)}>
      <header className="stage-bar">
        <button type="button" className="stage-btn" onClick={() => (isLeaveGuarded() ? setLeaving(true) : onExit())} {...keepFocus}>
          <Icon name="back" />
          <span className="hide-sm">Exit</span>
        </button>
        <div className="stage-title">
          <span className="stage-game">{game.name}</span>
          <strong>{title}</strong>
        </div>
        <div className="stage-tools">
          {/* Games with their own stopwatch (time attack) don't need the countdown too. */}
          {!game.stopwatch && <Timer onExit={onExit} stageRef={stageRef} />}
          <button type="button" className="stage-btn" onClick={toggleSound} aria-label={sound ? 'Mute sounds' : 'Turn sounds on'} title={sound ? 'Mute sounds' : 'Turn sounds on'}>
            <Icon name={sound ? 'soundOn' : 'soundOff'} />
          </button>
          <button type="button" className="stage-btn" onClick={toggleFullscreen} aria-label={fullscreen ? 'Exit fullscreen' : 'Fullscreen'} title={fullscreen ? 'Exit fullscreen' : 'Fullscreen'}>
            <Icon name={fullscreen ? 'shrink' : 'expand'} />
            <span className="hide-sm">{fullscreen ? 'Exit full screen' : 'Full screen'}</span>
          </button>
        </div>
      </header>
      <main className="stage-main">{children}</main>
      {leaving && <ExitConfirm onStay={() => setLeaving(false)} onExit={onExit} />}
      {teams.length > 0 && !game.hideScores && (
        <footer className="stage-foot">
          <Scoreboard teams={teams} onScore={onScore} activeTeam={activeTeam} />
        </footer>
      )}
    </div>
  )
}
