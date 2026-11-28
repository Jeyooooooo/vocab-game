// Checks a guess against the free public dictionary API.
// If the network is unavailable the guess is allowed so the lesson never gets stuck.
const cache = new Map()

export async function isRealWord(word) {
  const key = word.toLowerCase()
  if (cache.has(key)) return cache.get(key)
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 4000)
  try {
    const response = await fetch('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(key), {
      signal: controller.signal,
    })
    if (response.status === 404) {
      cache.set(key, false)
      return false
    }
    if (response.ok) cache.set(key, true)
    return true
  } catch {
    return true
  } finally {
    clearTimeout(timer)
  }
}
