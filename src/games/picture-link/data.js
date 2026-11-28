import { cleanWord, isLetters, letterCount, newId, plural } from '../../lib/utils.js'

export const MAX_PUZZLES = 20

export const blankPuzzle = () => ({ answer: '', hint: '', pictures: [null, null, null, null] })

export function defaultContent() {
  return { puzzles: [{ id: newId(), ...blankPuzzle() }] }
}

const emoji = (...values) => values.map((value) => ({ type: 'text', value }))

export function sampleContent() {
  const puzzles = [
    ['cold', 'The opposite of hot.', emoji('🧊', '❄️', '🥶', '⛄')],
    ['fruit', 'Healthy and sweet snacks.', emoji('🍎', '🍌', '🍇', '🍓')],
    ['music', 'You can hear it and dance to it.', emoji('🎸', '🎹', '🥁', '🎤')],
    ['ocean', 'Very big and very salty.', emoji('🐳', '🌊', '🐠', '🏄')],
    ['night', 'When the sun goes down.', emoji('🌙', '⭐', '🦉', '😴')],
  ]
  return { puzzles: puzzles.map(([answer, hint, pictures]) => ({ id: newId(), answer, hint, pictures })) }
}

export function validate(content) {
  if (!content.puzzles.length) return 'Add at least one puzzle.'
  for (const [index, puzzle] of content.puzzles.entries()) {
    const answer = cleanWord(puzzle.answer)
    const count = letterCount(answer)
    if (!count) return `Puzzle ${index + 1} needs an answer.`
    if (!isLetters(answer) || count < 2 || count > 12) return `The answer for puzzle ${index + 1} needs 2–12 letters (no numbers or symbols).`
    if (puzzle.pictures.some((picture) => !picture)) return `Puzzle ${index + 1} needs all 4 pictures. Upload images, paste image links, or use emoji.`
  }
  return null
}

export function summary(content) {
  return plural(content.puzzles.length, 'puzzle')
}
