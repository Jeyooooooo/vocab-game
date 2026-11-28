import Editor from './MysteryWordEditor.jsx'
import Stage from './MysteryWordStage.jsx'
import { defaultContent, sampleContent, summary, validate } from './data.js'

export default {
  id: 'mystery-word',
  name: 'Mystery Word',
  tagline: 'Crack the hidden word, one guess at a time.',
  description: 'Teams take turns guessing a secret word from your lesson. Coloured tiles show which letters are right, misplaced or missing.',
  skills: ['Spelling', 'Deduction'],
  time: '5–15 min',
  color: '#12b886',
  soft: '#dcf7ec',
  ink: '#0a7a58',
  minTeams: 0,
  howToPlay: [
    'Teams take turns calling out a guess. Type it in and press Enter.',
    'Green = right letter in the right spot. Orange = in the word but somewhere else. Grey = not in the word.',
    'Solve it in fewer guesses for more points. Use the hint if the class gets stuck.',
  ],
  editorTitle: 'Choose your mystery words',
  editorHelp: 'Add the words the class has to guess, 3–10 letters each. Hints are optional and stay hidden until you reveal them.',
  sampleTitle: 'Science starters',
  defaultContent,
  sampleContent,
  validate,
  summary,
  Editor,
  Stage,
}
