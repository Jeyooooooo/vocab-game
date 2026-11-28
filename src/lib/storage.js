import { newId } from './utils.js'

// Activities live in this browser's localStorage for now.
// The Supabase client in src/supabaseClient.js can replace this later for cross-device sync.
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

export function duplicateActivity(id) {
  const original = getActivity(id)
  if (!original) return null
  return saveActivity({ ...original, id: undefined, createdAt: undefined, title: original.title + ' (copy)' })
}
