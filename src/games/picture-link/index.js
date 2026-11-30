import Editor from './PictureLinkEditor.jsx'
import Stage from './PictureLinkStage.jsx'
import { defaultContent, sampleContent, summary, validate } from './data.js'

export default {
  id: 'picture-link',
  name: 'Picture Link',
  tagline: 'Four pictures. One word. Who sees the link first?',
  description: 'Show four pictures that share one vocabulary word. The class builds the answer from scrambled letter tiles.',
  skills: ['Vocabulary', 'Visual thinking'],
  color: '#ff7a2f',
  soft: '#ffeadb',
  ink: '#b04a0e',
  minTeams: 0,
  howToPlay: [
    'Look at the four pictures together. What one word connects them?',
    'Students raise hands to answer. Tap the letter tiles (or type) to spell their guess.',
    'Stuck? Reveal a letter. With teams, it costs the team that asks 1 point, and teams on 0 can’t ask.',
  ],
  // Shown to students in the "How to play" pop-up. `teams` limits a rule to team / no-team games.
  rules: [
    { icon: 'eye', text: 'Look at the 4 pictures. They all go with one word.' },
    { icon: 'pencil', text: 'Raise your hand, say the word, and spell it with the letter tiles.' },
    { icon: 'trophy', text: 'A right answer wins 3 points. A letter hint costs your team 1 point, so you need at least 1 point to use one.', teams: true },
    { icon: 'bulb', text: 'Stuck? Your teacher can show you a letter.', teams: false },
  ],
  editorTitle: 'Build your picture puzzles',
  editorHelp: 'For each puzzle, add four pictures and the one word that links them.',
  sampleTitle: 'Everyday words',
  defaultContent,
  sampleContent,
  validate,
  summary,
  Editor,
  Stage,
}
