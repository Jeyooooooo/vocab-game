import { cleanWord, isLetters, letterCount, newId, plural } from '../../lib/utils.js'

export const MAX_WORDS = 30

export const blankWord = () => ({ word: '', hint: '' })

export function defaultContent() {
  return { maxGuesses: 6, checkDictionary: true, words: [{ id: newId(), ...blankWord() }] }
}

export function sampleContent() {
  const words = [
    ['planet', 'A large round object in space that moves around a star, like Earth or Mars.'],
    ['ocean', 'A huge body of salt water that covers much of the Earth.'],
    ['magnet', 'An object that pulls iron and steel towards it.'],
    ['fossil', 'The remains of an ancient plant or animal, turned to stone.'],
    ['cloud', 'A mass of tiny water drops floating in the sky.'],
  ]
  return { maxGuesses: 6, checkDictionary: true, words: words.map(([word, hint]) => ({ id: newId(), word, hint })) }
}

export function validate(content) {
  if (!content.words.length) return 'Add at least one word.'
  const seen = new Set()
  for (const [index, item] of content.words.entries()) {
    const word = cleanWord(item.word)
    const count = letterCount(word)
    if (!count) return `Word ${index + 1} is empty.`
    if (!isLetters(word) || count < 3 || count > 10) return `Word ${index + 1} needs 3–10 letters (no numbers or symbols).`
    if (seen.has(word)) return `Word ${index + 1} (“${word}”) is already in the list.`
    seen.add(word)
  }
  return null
}

export function summary(content) {
  return plural(content.words.length, 'word')
}

// Marks each letter of a guess, handling repeated letters the fair way:
// a letter is only "present" as many times as it still appears unmatched in the answer.
export function scoreGuess(guess, answer) {
  const guessLetters = Array.from(guess)
  const answerLetters = Array.from(answer)
  const marks = guessLetters.map(() => 'absent')
  const remaining = {}
  answerLetters.forEach((letter, index) => {
    if (guessLetters[index] === letter) marks[index] = 'correct'
    else remaining[letter] = (remaining[letter] ?? 0) + 1
  })
  guessLetters.forEach((letter, index) => {
    if (marks[index] !== 'correct' && remaining[letter]) {
      marks[index] = 'present'
      remaining[letter]--
    }
  })
  return marks
}
