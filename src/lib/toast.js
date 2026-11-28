// A tiny store for toast notifications. Call `toast()` from anywhere; <Toaster /> in App shows them.
// Toasts live outside the pages, so one raised just before navigating (e.g. after saving) still shows.

let toasts = []
let nextId = 1
const listeners = new Set()

function emit() {
  for (const listener of listeners) listener()
}

// tone: 'success' | 'error' | 'info'. action: { label, onClick } adds a button (e.g. Undo).
// icon: an Icon name to use instead of the tone's default.
export function toast(message, { tone = 'info', action, duration, icon } = {}) {
  const id = nextId++
  const ms = duration ?? (action ? 8000 : tone === 'error' ? 7000 : 4500)
  toasts = [...toasts, { id, message, tone, action, icon, duration: ms }].slice(-4)
  emit()
  return id
}

export function dismissToast(id) {
  toasts = toasts.filter((item) => item.id !== id)
  emit()
}

export function subscribeToasts(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function getToasts() {
  return toasts
}
