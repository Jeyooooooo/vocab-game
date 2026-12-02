import { useEffect, useRef } from 'react'

// For pop-ups drawn over a game. Focuses the returned ref's element, closes on Escape, and keeps key
// presses away from the game underneath. Focus goes back where it was when the pop-up closes.
export function useModal(onClose) {
  const focusRef = useRef(null)
  const closeRef = useRef(onClose)

  useEffect(() => {
    closeRef.current = onClose
  }, [onClose])

  useEffect(() => {
    const before = document.activeElement
    focusRef.current?.focus()
    // Captured on window so the game never sees the key. Default actions still happen,
    // so Tab and Enter keep working on the pop-up's own buttons.
    function onKey(event) {
      event.stopPropagation()
      if (event.key === 'Escape') closeRef.current()
    }
    window.addEventListener('keydown', onKey, true)
    return () => {
      window.removeEventListener('keydown', onKey, true)
      if (before?.isConnected) before.focus()
    }
  }, [])

  return focusRef
}
