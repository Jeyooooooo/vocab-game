import crossword from './crossword/index.js'
import mysteryWord from './mystery-word/index.js'
import pictureLink from './picture-link/index.js'
import quizBoard from './quiz-board/index.js'
import snakesLadders from './snakes-ladders/index.js'

// To add a game: create a folder with an index.js like the others and list it here.
export const games = [mysteryWord, pictureLink, quizBoard, snakesLadders, crossword]

export const gameById = Object.fromEntries(games.map((game) => [game.id, game]))

export function accentStyle(game) {
  return { '--accent': game.color, '--accent-soft': game.soft, '--accent-ink': game.ink }
}
