import { newId, plural } from '../../lib/utils.js'

export const MAX_QUESTIONS = 60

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
