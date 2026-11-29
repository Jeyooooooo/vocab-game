import { useEffect, useState } from 'react'

// Hash routing (#/play/abc) works on any static host and survives page refreshes
// without server rewrite rules.
function currentPath() {
  return window.location.hash.replace(/^#/, '') || '/'
}

export function useRoute() {
  const [path, setPath] = useState(currentPath)
  useEffect(() => {
    function onChange() {
      setPath(currentPath())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return path
}

export function navigate(path) {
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
