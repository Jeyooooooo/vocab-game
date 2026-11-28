import Editor from './PictureLinkEditor.jsx'
import Stage from './PictureLinkStage.jsx'
import { defaultContent, sampleContent, summary, validate } from './data.js'

export default {
  id: 'picture-link',
  name: 'Picture Link',
  tagline: 'Four pictures. One word. Who sees the link first?',
  description: 'Show four pictures that share one vocabulary word. The class builds the answer from scrambled letter tiles.',
  skills: ['Vocabulary', 'Visual thinking'],
  time: '5–10 min',
  color: '#ff7a2f',
  soft: '#ffeadb',
  ink: '#b04a0e',
  minTeams: 0,
  howToPlay: [
    'Look at the four pictures together. What one word connects them?',
    'Students raise hands to answer. Tap the letter tiles (or type) to spell their guess.',
    'Stuck? Reveal a hint or a letter. Each revealed letter makes the puzzle worth one point less.',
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
