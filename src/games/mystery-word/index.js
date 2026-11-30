import Editor from './MysteryWordEditor.jsx'
import Stage from './MysteryWordStage.jsx'
import { defaultContent, sampleContent, summary, validate } from './data.js'

export default {
  id: 'mystery-word',
  name: 'Mystery Word',
  tagline: 'Crack the hidden word, one guess at a time.',
  description: 'Teams take turns guessing a secret word from your lesson. Coloured tiles show which letters are right, misplaced or missing.',
  skills: ['Spelling', 'Deduction'],
  color: '#12b886',
  soft: '#dcf7ec',
  ink: '#0a7a58',
  minTeams: 0,
  howToPlay: [
    'Teams take turns calling out a guess. Type it in, then press “Submit answer”.',
    'Green = right letter in the right spot. Orange = in the word but somewhere else. Grey = not in the word.',
    'Read the definition at the top for a clue. Stuck? A hint shows one letter in its right spot, but costs the team 1 point (teams on 0 can’t use one).',
    'Solve it in fewer guesses for more points.',
  ],
  // Shown to students in the "How to play" pop-up. `teams` limits a rule to team / no-team games.
  rules: [
    { icon: 'bulb', text: 'Read the clue at the top. It tells you what the secret word means.' },
    { icon: 'pencil', text: 'Guess a word with the same number of letters.' },
    {
      icon: 'grid',
      text: 'The colours help you:',
      tiles: [['A', 'correct', 'Right spot'], ['B', 'present', 'Wrong spot'], ['C', 'absent', 'Not in the word']],
    },
    { icon: 'users', text: 'Teams take turns guessing. Get it in fewer tries to win more points!', teams: true },
    { icon: 'bulb', text: 'Stuck? A hint shows you one letter. It costs your team 1 point, so you need at least 1 point to use it.', teams: true },
    { icon: 'bulb', text: 'Stuck? Ask for a hint to see one letter.', teams: false },
  ],
  editorTitle: 'Choose your mystery words',
  editorHelp: 'Add the words the class has to guess, 3–10 letters each. A definition is optional; if you add one, it shows at the top of the screen as each word starts.',
  sampleTitle: 'Science starters',
  defaultContent,
  sampleContent,
  validate,
  summary,
  Editor,
  Stage,
}
