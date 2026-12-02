// A tiny store for toast notifications. Call `toast()` from anywhere; <Toaster /> in App shows them.
// Toasts live outside the pages, so one raised just before navigating (e.g. after saving) still shows.

let toasts = []
let nextId = 1
const listeners = new Set()

function emit() {
  for (const listener of listeners) listener()
}

// tone: 'success' | 'error' | 'info'. action: { label, onClick } adds a button (e.g. Undo).
// icon: an Icon name to use instead of the tone's default. cancel: label of a second button that just closes it.
export function toast(message, { tone = 'info', action, cancel, duration, icon } = {}) {
  const id = nextId++
  const ms = duration ?? (action ? 8000 : tone === 'error' ? 7000 : 4500)
  toasts = [...toasts, { id, message, tone, action, cancel, icon, duration: ms }].slice(-4)
  emit()
  return id
}

export function dismissToast(id) {
  toasts = toasts.filter((item) => item.id !== id)
  emit()
}

// Asks before doing something that loses work. Nothing happens unless `yes` is pressed: pressing `no`
// or letting the toast run out both mean no. Only one question shows at a time.
let questionId = null

export function askToast(message, { yes, no, onYes }) {
  dismissQuestion()
  questionId = toast(message, { tone: 'question', duration: 12000, action: { label: yes, onClick: onYes }, cancel: no })
}

export function dismissQuestion() {
  if (questionId != null) dismissToast(questionId)
  questionId = null
}

export function subscribeToasts(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function getToasts() {
  return toasts
}
