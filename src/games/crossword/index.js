import Editor from './CrosswordEditor.jsx'
import Stage from './CrosswordStage.jsx'
import { defaultContent, sampleContent, summary, validate } from './data.js'

export default {
  id: 'crossword',
  name: 'Crossword',
  tagline: 'Your word list, turned into a puzzle in one click.',
  description: 'Type your words and clues. The grid builds itself, and the class solves it together on the big screen.',
  skills: ['Definitions', 'Spelling'],
  time: '10–20 min',
  color: '#7b5cff',
  soft: '#ece6ff',
  ink: '#4a2fc4',
  minTeams: 0,
  howToPlay: [
    'Pick a clue from the list. Its squares light up on the grid.',
    'Students raise hands to answer, then type the word in. Click a square twice to switch between Across and Down.',
    'Use “Check answers” to show mistakes, or reveal a word if the class is stuck. Give points with the scoreboard.',
  ],
  editorTitle: 'Make a crossword',
  editorHelp: 'Add words from your lesson with a clue for each. The grid is built for you.',
  sampleTitle: 'Weather words',
  defaultContent,
  sampleContent,
  validate,
  summary,
  Editor,
  Stage,
}
