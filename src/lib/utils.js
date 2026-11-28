// Turns teacher input like "ice-cream" or "Photo synthesis" into grid-ready letters.
export function cleanWord(value) {
  return value.normalize('NFC').toUpperCase().replace(/[\s'’-]/gu, '')
}

export function isLetters(word) {
  return /^\p{L}+$/u.test(word)
}

export function letterCount(word) {
  return Array.from(word).length
}

export function shuffle(list) {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export function newId() {
  return globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2)
}

export function plural(count, word, many = word + 's') {
  return count + ' ' + (count === 1 ? word : many)
}

// Helpers for editors that manage a list inside the activity content.
// Uses functional updates so async work (like image uploads) never overwrites newer edits.
export function listOps(content, setContent, key, blank) {
  return {
    items: content[key],
    update: (id, patch) =>
      setContent((current) => ({
        ...current,
        [key]: current[key].map((item) => (item.id === id ? { ...item, ...patch } : item)),
      })),
    add: () => setContent((current) => ({ ...current, [key]: [...current[key], { id: newId(), ...blank() }] })),
    remove: (id) => setContent((current) => ({ ...current, [key]: current[key].filter((item) => item.id !== id) })),
  }
}

// Spread onto stage buttons so a mouse click doesn't steal keyboard focus
// (otherwise pressing Enter would re-click the last button instead of submitting).
export const keepFocus = { onMouseDown: (event) => event.preventDefault() }

export function isTypingTarget(target) {
  const tag = target?.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable
}
