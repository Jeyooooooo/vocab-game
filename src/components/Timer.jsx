import { useCallback, useEffect, useRef, useState } from 'react'
import Icon from './Icon.jsx'
import { sfx } from '../lib/sound.js'

const presets = [15, 30, 60, 120]

function format(seconds) {
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
}

// Covers the whole stage when the countdown hits zero, so the class can't miss it.
function TimeUpNotice({ seconds, onRetry, onExit, onClose }) {
  const retryRef = useRef(null)

  useEffect(() => {
    retryRef.current?.focus()
    // Captured on window so the game underneath doesn't also get the key (typing a guess, etc.).
    // Default actions still happen, so Tab and Enter keep working on the notice's buttons.
    function onKey(event) {
      event.stopPropagation()
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onClose])

  return (
    <div className="time-up" role="alertdialog" aria-modal="true" aria-labelledby="time-up-title">
      <div className="time-up-card">
        <span className="time-up-icon"><Icon name="timer" size={56} /></span>
        <h2 id="time-up-title">Time's up!</h2>
        <p>The {format(seconds)} countdown has finished.</p>
        <div className="time-up-actions">
          <button ref={retryRef} type="button" className="stage-cta" onClick={onRetry}>
            <Icon name="refresh" /> Try again
          </button>
          <button type="button" className="stage-cta ghost" onClick={onExit}>
            <Icon name="back" /> Exit game
          </button>
        </div>
        <button type="button" className="time-up-close" onClick={onClose}>Keep playing without the timer</button>
      </div>
    </div>
  )
}

// A countdown the teacher can start for "30 seconds to discuss with your team!"
export default function Timer({ onExit }) {
  const [secondsLeft, setSecondsLeft] = useState(null)
  const [duration, setDuration] = useState(null)
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setSecondsLeft(null), [])
  // Kept between runs so a teacher's usual "1 min 30 sec" is ready next time.
  const [custom, setCustom] = useState({ min: '1', sec: '30' })
  const clamp = (value, max) => Math.min(max, Math.max(0, Math.floor(Number(value) || 0)))
  const customTotal = clamp(custom.min, 99) * 60 + clamp(custom.sec, 59)

  function start(seconds) {
    setSecondsLeft(seconds)
    setDuration(seconds)
    setOpen(false)
  }

  useEffect(() => {
    if (!secondsLeft) return
    const timeout = setTimeout(() => {
      const next = secondsLeft - 1
      if (next === 0) sfx.buzz()
      else if (next <= 5) sfx.tick()
      setSecondsLeft(next)
    }, 1000)
    return () => clearTimeout(timeout)
  }, [secondsLeft])

  if (secondsLeft != null) {
    const done = secondsLeft === 0
    return (
      <>
      {done && <TimeUpNotice seconds={duration} onRetry={() => setSecondsLeft(duration)} onExit={onExit} onClose={close} />}
      <button
        type="button"
        className={'stage-btn timer-running' + (done ? ' is-done' : secondsLeft <= 5 ? ' is-urgent' : '')}
        onClick={() => setSecondsLeft(null)}
        aria-label={done ? 'Time is up. Dismiss timer' : format(secondsLeft) + ' left. Stop timer'}
      >
        <Icon name="timer" />
        <span>{done ? "Time's up!" : format(secondsLeft)}</span>
      </button>
      </>
    )
  }

  return (
    <div className="timer">
      <button type="button" className={'stage-btn' + (open ? ' is-on' : '')} aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name="timer" />
        <span className="hide-sm">Timer</span>
      </button>
      {open && (
        <div className="timer-menu" role="group" aria-label="Start a countdown">
          <div className="timer-presets">
            {presets.map((seconds) => (
              <button key={seconds} type="button" onClick={() => start(seconds)}>
                {seconds < 60 ? seconds + 's' : seconds / 60 + ' min'}
              </button>
            ))}
          </div>
          <form
            className="timer-custom"
            onSubmit={(event) => {
              event.preventDefault()
              if (customTotal > 0) start(customTotal)
            }}
          >
            <span className="timer-custom-label">Custom</span>
            <label>
              <input type="number" inputMode="numeric" min="0" max="99" value={custom.min} onChange={(event) => setCustom({ ...custom, min: event.target.value })} aria-label="Minutes" />
              <span>min</span>
            </label>
            <label>
              <input type="number" inputMode="numeric" min="0" max="59" value={custom.sec} onChange={(event) => setCustom({ ...custom, sec: event.target.value })} aria-label="Seconds" />
              <span>sec</span>
            </label>
            <button type="submit" className="timer-custom-start" disabled={customTotal <= 0}>
              <Icon name="play" size={18} /> Start
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
