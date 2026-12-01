import Editor from './QuizBoardEditor.jsx'
import Stage from './QuizBoardStage.jsx'
import { defaultContent, sampleContent, summary, validate } from './data.js'

export default {
  id: 'quiz-board',
  name: 'Quiz Board',
  tagline: 'Pick a category, pick the points, answer to win.',
  description: 'A game-show board of categories and point values. Teams take turns choosing a tile. Harder questions are worth more.',
  skills: ['Review', 'Any topic'],
  color: '#e8488a',
  soft: '#ffe3ef',
  ink: '#ad1f5c',
  minTeams: 0,
  howToPlay: [
    'The team whose turn it is picks a category and a point value.',
    'Read the question out loud. Show the answer when the class is ready.',
    'Tap the team that got it right to give them the points. The board is done when every tile is used.',
  ],
  // Shown to students in the "How to play" pop-up. `teams` limits a rule to team / no-team games.
  rules: [
    { icon: 'grid', text: 'On your turn, your team picks a topic and a number.', teams: true },
    { icon: 'grid', text: 'Pick a topic and a number.', teams: false },
    { icon: 'trophy', text: 'Bigger numbers mean harder questions, but more points!', teams: true },
    { icon: 'users', text: 'Listen to the question and raise your hand to answer.' },
    { icon: 'check', text: 'Get it right to win those points for your team!', teams: true },
    { icon: 'sparkle', text: 'The game ends when every box is used.' },
  ],
  editorTitle: 'Build your quiz board',
  editorHelp: 'Add categories and write questions for each one, from easiest to hardest. Each question starts at 100, 200, 300… points, and you can change any of them.',
  sampleTitle: 'Vocabulary review',
  defaultContent,
  sampleContent,
  validate,
  summary,
  Editor,
  Stage,
}
