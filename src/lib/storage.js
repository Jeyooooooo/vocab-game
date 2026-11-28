import { newId } from './utils.js'

// Activities live in this browser's localStorage for now.
// The Supabase client in src/supabaseClient.js can replace this later for cross-device sync.
// Kept from the app's old name (Classboard) so saved activities aren't lost.
const KEY = 'classboard.activities.v1'

export function loadActivities() {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) || '[]')
    return Array.isArray(list) ? list.sort((a, b) => b.updatedAt - a.updatedAt) : []
  } catch {
    return []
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

// Saves every activity to a .json file the teacher can keep, email or open on another computer.
export function exportActivities() {
  const activities = loadActivities()
  const data = { format: FILE_FORMAT, version: 1, exportedAt: new Date().toISOString(), activities }
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `chalkpop-backup-${new Date().toISOString().slice(0, 10)}.json`
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  return activities.length
}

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
  const result = { added: 0, skipped: 0, invalid: 0 }
  for (const activity of incoming) {
    if (!activity || typeof activity !== 'object' || typeof activity.title !== 'string' || !isValid(activity)) {
      result.invalid++
      continue
    }
    const match = list.find((item) => item.id === activity.id)
    if (match && JSON.stringify(match) === JSON.stringify(activity)) {
      result.skipped++
      continue
    }
    const now = Date.now()
    list.unshift({
      ...activity,
      id: match || !activity.id ? newId() : activity.id,
      title: match ? activity.title + ' (imported)' : activity.title,
      createdAt: Number(activity.createdAt) || now,
      updatedAt: Number(activity.updatedAt) || now,
    })
    result.added++
  }
  if (result.added) write(list)
  return result
}
