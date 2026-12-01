import { newId, plural } from '../../lib/utils.js'

export const MIN_CATEGORIES = 2
export const MAX_CATEGORIES = 6
// Every category keeps 5 question slots so switching between 3, 4 and 5 rows never deletes anything.
export const MAX_ROWS = 5
export const rowOptions = [3, 4, 5]

export const MAX_POINTS = 1000
// The classic board value for a row: 100, 200, 300…
export const defaultPoints = (row) => (row + 1) * 100
// Teachers can set each question's own points. Boards saved before that keep the classic values.
export const pointsFor = (question, row) => (Number.isFinite(question?.points) ? question.points : defaultPoints(row))

const blankQuestions = () => Array.from({ length: MAX_ROWS }, (_, row) => ({ prompt: '', answer: '', points: defaultPoints(row) }))
export const blankCategory = () => ({ name: '', questions: blankQuestions() })

export function defaultContent() {
  return { rows: 3, categories: Array.from({ length: 3 }, () => ({ id: newId(), ...blankCategory() })) }
}

export function sampleContent() {
  const categories = [
    ['Synonyms', [
      ['Give a synonym for “big”.', 'Large, huge, enormous'],
      ['Give a synonym for “quick”.', 'Fast, rapid, speedy'],
      ['Give a synonym for “begin”.', 'Start, commence'],
    ]],
    ['Opposites', [
      ['What is the opposite of “hot”?', 'Cold'],
      ['What is the opposite of “ancient”?', 'Modern'],
      ['What is the opposite of “generous”?', 'Selfish, mean'],
    ]],
    ['Spelling', [
      ['Spell the word for the colour of grass.', 'GREEN'],
      ['Spell the day after Tuesday.', 'WEDNESDAY'],
      ['Spell the word for a place where books are kept.', 'LIBRARY'],
    ]],
    ['Grammar', [
      ['What is the plural of “child”?', 'Children'],
      ['What is the past tense of “run”?', 'Ran'],
      ['What do we call a word that describes a noun?', 'An adjective'],
    ]],
  ]
  return {
    rows: 3,
    categories: categories.map(([name, questions]) => ({
      id: newId(),
      name,
      questions: blankQuestions().map((blank, row) => (questions[row] ? { ...blank, prompt: questions[row][0], answer: questions[row][1] } : blank)),
    })),
  }
}

export function validate(content) {
  const { rows, categories } = content
  if (!rowOptions.includes(rows)) return 'Choose how many questions each category has.'
  if (categories.length < MIN_CATEGORIES) return `Add at least ${MIN_CATEGORIES} categories.`
  if (categories.length > MAX_CATEGORIES) return `A board can have up to ${MAX_CATEGORIES} categories.`
  for (const [index, category] of categories.entries()) {
    if (!category.name.trim()) return `Give category ${index + 1} a name.`
    for (let row = 0; row < rows; row++) {
      const question = category.questions[row]
      const label = `question ${row + 1} in “${category.name.trim()}”`
      if (!question?.prompt.trim()) return `Write ${label}.`
      const points = pointsFor(question, row)
      if (!Number.isInteger(points) || points < 1 || points > MAX_POINTS) return `Points for ${label} must be a whole number from 1 to ${MAX_POINTS}.`
      if (!question.answer.trim()) return `Add the answer for ${label} so you can check it in class.`
    }
  }
  return null
}

export function summary(content) {
  return plural(content.categories.length, 'category', 'categories') + ' · ' + plural(content.categories.length * content.rows, 'question')
}
