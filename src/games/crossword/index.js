import Editor from './CrosswordEditor.jsx'
import Stage from './CrosswordStage.jsx'
import { defaultContent, sampleContent, summary, validate } from './data.js'

export default {
  id: 'crossword',
  name: 'Crossword',
  tagline: 'Your word list, turned into a puzzle in one click.',
  description: 'Type your words and clues. The grid builds itself, and the class solves it together on the big screen.',
  skills: ['Definitions', 'Spelling'],
  color: '#7b5cff',
  soft: '#ece6ff',
  ink: '#4a2fc4',
  minTeams: 0,
  stopwatch: true,
  howToPlay: [
    'It’s a race against the clock! The stopwatch starts as soon as the game opens and stops when the puzzle is solved.',
    'Pick a clue from the list. Its squares light up on the grid.',
    'Students raise hands to answer, then type the word in. Click a square twice to switch between Across and Down.',
    'Playing in teams? When a word is filled in correctly, tap the team that got it. Points follow the Scoring setting (1 per letter unless you changed it).',
    'Use “Check answers” to show mistakes, or reveal a word if the class is stuck. Revealed words earn no points.',
  ],
  // Shown to students in the "How to play" pop-up. `teams` limits a rule to team / no-team games.
  rules: [
    { icon: 'grid', text: 'Pick a clue. Its boxes light up on the puzzle.' },
    { icon: 'pencil', text: 'Raise your hand and say the answer. It gets typed into the boxes.' },
    {
      icon: 'trophy',
      // Follows the crossword's scoring setting.
      text: (content) =>
        content.scoring?.mode === 'word'
          ? `Get it right and your team wins ${content.scoring.points} ${content.scoring.points === 1 ? 'point' : 'points'}!`
          : 'Get it right and your team wins 1 point for every letter!',
      teams: true,
    },
    { icon: 'timer', text: 'The clock is running! Fill in the whole puzzle as fast as you can.' },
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
