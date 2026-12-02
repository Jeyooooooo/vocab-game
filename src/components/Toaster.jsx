import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { dismissToast, getToasts, subscribeToasts } from '../lib/toast.js'
import Icon from './Icon.jsx'

const icons = { success: 'check', error: 'alert', info: 'sparkle', question: 'alert' }

function subscribeFullscreen(listener) {
  document.addEventListener('fullscreenchange', listener)
  return () => document.removeEventListener('fullscreenchange', listener)
}

function Toast({ item }) {
  const [paused, setPaused] = useState(false)
  const remaining = useRef(item.duration)

  // Counts down only while the pointer or keyboard focus is away, so there's time to reach Undo.
  useEffect(() => {
    if (paused) return
    const started = Date.now()
    const timer = setTimeout(() => dismissToast(item.id), remaining.current)
    return () => {
      clearTimeout(timer)
      remaining.current -= Date.now() - started
    }
  }, [paused, item.id])

  return (
    <div
      className={'toast is-' + item.tone}
      role={item.tone === 'error' || item.tone === 'question' ? 'alert' : 'status'}
      style={{ '--duration': item.duration + 'ms' }}
      data-paused={paused || undefined}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <span className="toast-icon"><Icon name={item.icon ?? icons[item.tone] ?? 'sparkle'} size={18} strokeWidth={2.6} /></span>
      <p className="toast-message">{item.message}</p>
      {item.action && (
        <button
          type="button"
          className="toast-action"
          onClick={() => {
            item.action.onClick()
            dismissToast(item.id)
          }}
        >
          {item.action.label}
        </button>
      )}
      {item.cancel ? (
        <button type="button" className="toast-cancel" onClick={() => dismissToast(item.id)}>{item.cancel}</button>
      ) : (
        <button type="button" className="toast-close" aria-label="Dismiss" onClick={() => dismissToast(item.id)}>
          <Icon name="close" size={16} />
        </button>
      )}
      <span className="toast-timer" aria-hidden="true" />
    </div>
  )
}

export default function Toaster() {
  const toasts = useSyncExternalStore(subscribeToasts, getToasts)
  // In full screen the browser shows only the full-screen element, so the toasts have to move inside it.
  const fullscreen = useSyncExternalStore(subscribeFullscreen, () => document.fullscreenElement)
  const toaster = (
    <div className="toaster" aria-label="Notifications">
      {toasts.map((item) => <Toast key={item.id} item={item} />)}
    </div>
  )
  return fullscreen ? createPortal(toaster, fullscreen) : toaster
}
