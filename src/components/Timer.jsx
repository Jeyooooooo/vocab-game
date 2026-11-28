import { useEffect, useState } from 'react'
import Icon from './Icon.jsx'
import { sfx } from '../lib/sound.js'

const presets = [15, 30, 60, 120]

function format(seconds) {
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
}

// A countdown the teacher can start for "30 seconds to discuss with your team!"
export default function Timer() {
  const [secondsLeft, setSecondsLeft] = useState(null)
  const [open, setOpen] = useState(false)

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
      <button
        type="button"
        className={'stage-btn timer-running' + (done ? ' is-done' : secondsLeft <= 5 ? ' is-urgent' : '')}
        onClick={() => setSecondsLeft(null)}
        aria-label={done ? 'Time is up. Dismiss timer' : format(secondsLeft) + ' left. Stop timer'}
      >
        <Icon name="timer" />
        <span>{done ? "Time's up!" : format(secondsLeft)}</span>
      </button>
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
          {presets.map((seconds) => (
            <button
              key={seconds}
              type="button"
              onClick={() => {
                setSecondsLeft(seconds)
                setOpen(false)
              }}
            >
              {seconds < 60 ? seconds + 's' : seconds / 60 + ' min'}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
