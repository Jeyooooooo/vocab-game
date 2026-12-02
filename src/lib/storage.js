import { newId } from './utils.js'

// Activities live in this browser's localStorage for now.
// The Supabase client in src/supabaseClient.js can replace this later for cross-device sync.
// Kept from the app's old name (Classboard) so saved activities aren't lost.
const KEY = 'classboard.activities.v1'

export function loadActivities() {
  let raw
  try {
    raw = localStorage.getItem(KEY)
  } catch {
    return []
  }
  if (!raw) return []
  try {
    const list = JSON.parse(raw)
    if (!Array.isArray(list)) throw new Error('Not a list')
    // Skip only the entries that can't be read, never the whole list.
    return list
      .filter((item) => item && typeof item === 'object' && item.id)
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
  } catch {
    setAsideUnreadable(raw)
    return []
  }
}

// Moves data that can't be read to its own key, so the next save doesn't overwrite it and it can still be rescued.
function setAsideUnreadable(raw) {
  try {
    localStorage.removeItem(KEY)
    localStorage.setItem(KEY + '.unreadable.' + Date.now(), raw)
  } catch {
    try {
      localStorage.setItem(KEY, raw)
    } catch {
      // Storage is blocked: nothing can be written over it either.
    }
  }
}

function write(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list))
  } catch {
    throw new Error('Browser storage is full. Use smaller pictures or delete activities you no longer need.')
  }
}

export function getActivity(id) {
  return loadActivities().find((activity) => activity.id === id) ?? null
}

export function saveActivity(activity) {
  const list = loadActivities()
  const now = Date.now()
  const saved = { ...activity, id: activity.id ?? newId(), createdAt: activity.createdAt ?? now, updatedAt: now }
  const index = list.findIndex((item) => item.id === saved.id)
  if (index >= 0) list[index] = saved
  else list.unshift(saved)
  write(list)
  return saved
}

export function deleteActivity(id) {
  write(loadActivities().filter((activity) => activity.id !== id))
}

// Puts a deleted activity back exactly as it was (same id and dates), for Undo.
export function restoreActivity(activity) {
  const list = loadActivities()
  if (list.some((item) => item.id === activity.id)) return
  list.push(activity)
  write(list)
}

export function duplicateActivity(id) {
  const original = getActivity(id)
  if (!original) return null
  return saveActivity({ ...original, id: undefined, createdAt: undefined, title: original.title + ' (copy)' })
}

// Ask the browser not to clear this site's storage on its own (Safari's 7-day rule, low-disk cleanup).
// Browsers may say no. Clearing browsing data by hand still removes everything.
export async function requestPersistentStorage() {
  try {
    if (!navigator.storage?.persist) return false
    if (await navigator.storage.persisted()) return true
    return await navigator.storage.persist()
  } catch {
    return false
  }
}

// Kept from the app's old name (Classboard) so older backup files still import.
const FILE_FORMAT = 'classboard-activities'

// Today as 2026-12-03 on this computer's own calendar. (toISOString uses UTC, which can still be yesterday.)
function localDate() {
  const now = new Date()
  const two = (number) => String(number).padStart(2, '0')
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`
}

// Saves every activity to a .json file the teacher can keep, email or open on another computer.
export function exportActivities() {
  const activities = loadActivities()
  const data = { format: FILE_FORMAT, version: 1, exportedAt: new Date().toISOString(), activities }
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `chalkpop-backup-${localDate()}.json`
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  return activities.length
}

const IMPORTED = ' (imported)'

// The same for an activity and for the "(imported)" copy made from it, so importing a file twice adds nothing new.
function fingerprint({ gameId, title, content }) {
  return JSON.stringify([gameId, title.endsWith(IMPORTED) ? title.slice(0, -IMPORTED.length) : title, content])
}

// Ids end up in page addresses (#/play/…), so anything unusual from a hand-edited file gets a new one.
const isUsableId = (id) => typeof id === 'string' && /^[\w-]+$/.test(id)

// Reads a backup file and adds its activities. Activities already here are kept: an identical copy is
// skipped, and a different version of the same activity is added alongside it rather than replacing it.
// `isValid(activity)` lets the caller reject unknown games or broken content.
export async function importActivities(file, isValid) {
  let data
  try {
    data = JSON.parse(await file.text())
  } catch {
    throw new Error("That file isn't a ChalkPop backup.")
  }
  const incoming = data?.format === FILE_FORMAT && Array.isArray(data.activities) ? data.activities : null
  if (!incoming) throw new Error("That file isn't a ChalkPop backup.")

  const list = loadActivities()
  const alreadyHere = new Set(list.filter((item) => typeof item.title === 'string').map(fingerprint))
  const result = { added: 0, skipped: 0, invalid: 0 }
  for (const activity of incoming) {
    if (!activity || typeof activity !== 'object' || typeof activity.title !== 'string' || !isValid(activity)) {
      result.invalid++
      continue
    }
    if (alreadyHere.has(fingerprint(activity))) {
      result.skipped++
      continue
    }
    alreadyHere.add(fingerprint(activity))
    const match = list.some((item) => item.id === activity.id)
    const now = Date.now()
    list.unshift({
      ...activity,
      id: match || !isUsableId(activity.id) ? newId() : activity.id,
      title: match ? activity.title + IMPORTED : activity.title,
      createdAt: Number(activity.createdAt) || now,
      updatedAt: Number(activity.updatedAt) || now,
    })
    result.added++
  }
  if (result.added) write(list)
  return result
}

// Best times for time-attack games, per activity: { [activityKey]: { ms, words, at } }.
// `words` is a signature of the puzzle's answers, so a record is dropped once the teacher edits the words.
// Records are tiny, so they aren't removed when an activity is deleted (that keeps Undo lossless).
const BEST_KEY = 'classboard.bestTimes.v1'

function loadBestTimes() {
  try {
    const map = JSON.parse(localStorage.getItem(BEST_KEY) || '{}')
    return map && typeof map === 'object' ? map : {}
  } catch {
    return {}
  }
}

export function getBestTime(activityKey, words) {
  const record = loadBestTimes()[activityKey]
  return record && record.words === words && Number.isFinite(record.ms) ? record.ms : null
}

export function saveBestTime(activityKey, words, ms) {
  const map = loadBestTimes()
  map[activityKey] = { ms, words, at: Date.now() }
  try {
    localStorage.setItem(BEST_KEY, JSON.stringify(map))
  } catch {
    // Storage full: the record just isn't kept. Not worth interrupting the game over.
  }
}

export function clearBestTime(activityKey) {
  const map = loadBestTimes()
  delete map[activityKey]
  try {
    localStorage.setItem(BEST_KEY, JSON.stringify(map))
  } catch {
    // Ignore, as above.
  }
}
