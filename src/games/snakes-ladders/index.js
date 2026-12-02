import Editor from './SnakesLaddersEditor.jsx'
import Stage from './SnakesLaddersStage.jsx'
import { defaultContent, sampleContent, summary, validate } from './data.js'

export default {
  id: 'snakes-ladders',
  name: 'Snakes & Ladders',
  tagline: 'Answer right, roll the die, race to the top.',
  description: 'The classic board race for 2–4 teams. Each turn a team answers one of your question cards before it can roll.',
  skills: ['Review', 'Speaking'],
  color: '#2f8bff',
  soft: '#dfeeff',
  ink: '#1559b8',
  minTeams: 2,
  hideScores: true,
  howToPlay: [
    'On their turn, a team draws a question card and answers it out loud.',
    'Reveal the answer. If they got it right, they roll the die and move.',
    'Ladders take you up and snakes send you down. The first team to the last square wins!',
    'The snakes and ladders are in new places every game.',
  ],
  // Shown to students in the "How to play" pop-up.
  rules: [
    { icon: 'card', text: 'On your turn, your team answers a question card.' },
    { icon: 'check', text: 'Right answer? Roll the die and move. Wrong answer? Stay where you are.' },
    { icon: 'arrow', text: 'Ladders take you up. Snakes slide you down!' },
    { icon: 'trophy', text: 'The first team to reach the last square wins!' },
  ],
  editorTitle: 'Write your question cards',
  editorHelp: 'Write the questions teams must answer before they roll. Add the answer too so you can check it quickly.',
  sampleTitle: 'Grammar & vocabulary mix',
  defaultContent,
  sampleContent,
  validate,
  summary,
  Editor,
  Stage,
}
