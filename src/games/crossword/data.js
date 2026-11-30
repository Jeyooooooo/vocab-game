import { cleanWord, isLetters, letterCount, newId, plural } from '../../lib/utils.js'

export const MAX_ENTRIES = 16
export const MAX_LETTERS = 15

export const blankEntry = () => ({ word: '', clue: '' })

// Team scoring: 'letter' = 1 point per letter, 'word' = the same points for every word.
// Crosswords saved before this setting existed have no `scoring` and keep 1 point per letter.
export const MAX_WORD_POINTS = 20
export const defaultScoring = () => ({ mode: 'letter', points: 2 })

export function pointsForWord(content, letters) {
  return content.scoring?.mode === 'word' ? content.scoring.points : letters
}

export function defaultContent() {
  return { scoring: defaultScoring(), entries: Array.from({ length: 3 }, () => ({ id: newId(), ...blankEntry() })) }
}

export function sampleContent() {
  const entries = [
    ['thunder', 'The loud noise you hear after lightning'],
    ['rainbow', 'An arc of colours in the sky after rain'],
    ['breeze', 'A light, gentle wind'],
    ['storm', 'Bad weather with strong wind and rain'],
    ['sunny', 'Bright weather with no clouds'],
    ['frost', 'Thin ice that forms on cold mornings'],
    ['humid', 'Warm and damp air'],
  ]
  return { scoring: defaultScoring(), entries: entries.map(([word, clue]) => ({ id: newId(), word, clue })) }
}

export function validate(content) {
  if (content.entries.length < 2) return 'Add at least 2 words so they can cross.'
  if (content.scoring?.mode === 'word') {
    const points = content.scoring.points
    if (!Number.isInteger(points) || points < 1 || points > MAX_WORD_POINTS) return `Points per word must be a whole number from 1 to ${MAX_WORD_POINTS}.`
  }
  const seen = new Set()
  for (const [index, entry] of content.entries.entries()) {
    const word = cleanWord(entry.word)
    const count = letterCount(word)
    if (count < 2 || count > MAX_LETTERS || !isLetters(word)) {
      return `Word ${index + 1} needs 2–${MAX_LETTERS} letters. Spaces, hyphens and apostrophes are skipped.`
    }
    if (!entry.clue.trim()) return `Write a clue for word ${index + 1}.`
    if (seen.has(word)) return `Word ${index + 1} (“${word}”) is already in the list.`
    seen.add(word)
  }
  return null
}

export function summary(content) {
  return plural(content.entries.length, 'word')
}
