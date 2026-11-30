import { newId, plural } from '../../lib/utils.js'

export const MAX_QUESTIONS = 60

// Ladders climb from the first square to the second; snakes slide from the head down to the tail.
export const boards = {
  20: { cols: 5, rows: 4, ladders: { 3: 12, 7: 15, 11: 18 }, snakes: { 9: 2, 16: 8, 19: 13 } },
  30: { cols: 6, rows: 5, ladders: { 2: 14, 7: 16, 11: 22, 19: 28 }, snakes: { 13: 4, 21: 9, 27: 17, 29: 20 } },
  50: {
    cols: 10,
    rows: 5,
    ladders: { 3: 19, 8: 27, 15: 34, 22: 41, 36: 46 },
    snakes: { 17: 6, 25: 12, 31: 20, 39: 23, 44: 29, 49: 33 },
  },
}

// Square 1 is bottom-left and the path zig-zags upward.
export function squarePosition(square, board) {
  const fromBottom = Math.floor((square - 1) / board.cols)
  const step = (square - 1) % board.cols
  const col = fromBottom % 2 === 0 ? step : board.cols - 1 - step
  const row = board.rows - 1 - fromBottom
  return { col, row, x: (col + 0.5) * 100, y: (row + 0.5) * 100 }
}

export const blankQuestion = () => ({ prompt: '', answer: '' })

export function defaultContent() {
  return { boardSize: 30, questions: Array.from({ length: 3 }, () => ({ id: newId(), ...blankQuestion() })) }
}

export function sampleContent() {
  const questions = [
    ['What is the opposite of “ancient”?', 'Modern'],
    ['Give a synonym for “happy”.', 'Joyful, glad, cheerful'],
    ['Spell the word that means “a place where books are kept”.', 'LIBRARY'],
    ['What do we call a word that describes a noun?', 'An adjective'],
    ['Use “enormous” in a sentence.', 'Any sentence that uses it correctly'],
    ['What is the plural of “child”?', 'Children'],
    ['Give a word that rhymes with “bright”.', 'Light, night, kite…'],
    ['What is the past tense of “run”?', 'Ran'],
    ['What is the opposite of “generous”?', 'Selfish, mean'],
    ['Which word means “very tired”: exhausted or excited?', 'Exhausted'],
    ['Name three fruits in English.', 'Any three fruits'],
    ['What is a synonym for “begin”?', 'Start, commence'],
  ]
  return { boardSize: 30, questions: questions.map(([prompt, answer]) => ({ id: newId(), prompt, answer })) }
}

export function validate(content) {
  if (content.questions.length < 3) return 'Add at least 3 questions so every team gets a fresh one.'
  for (const [index, question] of content.questions.entries()) {
    if (!question.prompt.trim()) return `Question ${index + 1} is empty.`
    if (!question.answer.trim()) return `Add the answer for question ${index + 1} so you can check it in class.`
  }
  return null
}

export function summary(content) {
  return plural(content.questions.length, 'question') + ' · ' + content.boardSize + ' squares'
}
