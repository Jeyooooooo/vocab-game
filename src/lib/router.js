import { useEffect, useState } from 'react'
import { askToast, dismissQuestion } from './toast.js'

// Hash routing (#/play/abc) works on any static host and survives page refreshes
// without server rewrite rules.
function currentPath() {
  return window.location.hash.replace(/^#/, '') || '/'
}

// A page with something to lose (unsaved edits, a game in progress) sets a question to ask before leaving.
let leaveQuestion = null
let leaveFreely = 0

export function isLeaveGuarded() {
  return leaveQuestion != null && leaveFreely === 0
}

// True if leaving is fine. Otherwise asks in a toast, and `leave` runs if the answer is yes.
function mayLeave(leave) {
  if (!isLeaveGuarded()) return true
  askToast(leaveQuestion, {
    yes: 'Leave',
    no: 'Stay',
    onYes: () => {
      leaveQuestion = null
      leave()
    },
  })
  return false
}

// Pass a question to ask before leaving this page, or null when leaving is fine.
export function useLeaveGuard(question) {
  useEffect(() => {
    if (!question) return
    leaveQuestion = question
    // Closing or refreshing the tab: browsers show their own wording here.
    function onUnload(event) {
      if (isLeaveGuarded()) event.preventDefault()
    }
    window.addEventListener('beforeunload', onUnload)
    return () => {
      leaveQuestion = null
      window.removeEventListener('beforeunload', onUnload)
    }
  }, [question])
}

// Turns the question off while mounted, e.g. on the final scores screen when the game is over.
export function useLeaveFreely() {
  useEffect(() => {
    leaveFreely++
    return () => {
      leaveFreely--
    }
  }, [])
}

export function useRoute() {
  const [path, setPath] = useState(currentPath)
  useEffect(() => {
    // Links are checked before they change the address, so staying leaves the browser history untouched.
    function onClick(event) {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      const link = event.target.closest?.('a[href^="#"]')
      if (!link || link.hash === window.location.hash) return
      if (!mayLeave(() => navigate(link.hash))) event.preventDefault()
    }
    // The Back button has already changed the address by now. Put this page's address back while asking;
    // the page being left for is then one step back again.
    function onChange(event) {
      if (!mayLeave(() => window.history.back())) {
        window.history.pushState(null, '', event.oldURL)
        return
      }
      dismissQuestion()
      setPath(currentPath())
      window.scrollTo(0, 0)
    }
    document.addEventListener('click', onClick, true)
    window.addEventListener('hashchange', onChange)
    return () => {
      document.removeEventListener('click', onClick, true)
      window.removeEventListener('hashchange', onChange)
    }
  }, [])
  return path
}

// Goes straight there without asking: callers have already saved or confirmed.
export function navigate(path) {
  leaveQuestion = null
  window.location.hash = path
}

export function matchRoute(path, pattern) {
  const actual = path.split('/').filter(Boolean)
  const expected = pattern.split('/').filter(Boolean)
  if (actual.length !== expected.length) return null
  const params = {}
  for (const [index, part] of expected.entries()) {
    if (part.startsWith(':')) {
      try {
        params[part.slice(1)] = decodeURIComponent(actual[index])
      } catch {
        return null
      }
    } else if (part !== actual[index]) return null
  }
  return params
}
