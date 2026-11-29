import { useEffect, useRef, useState } from 'react'
import FinalScreen from '../../components/FinalScreen.jsx'
import Icon from '../../components/Icon.jsx'
import { sfx } from '../../lib/sound.js'
import { shuffle } from '../../lib/utils.js'
import { boards, squarePosition } from './data.js'

const snakeColors = ['#ff5f6d', '#b57bff', '#ff9f43', '#ff5fb7', '#2fd08f', '#3aa8ff']
const tokenOffsets = [[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.2], [0.2, 0.2]]
const pips = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] }
const STEP_MS = 280

function Ladder({ from, to }) {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const length = Math.hypot(dx, dy)
  const ux = dx / length
  const uy = dy / length
  const px = -uy * 15
  const py = ux * 15
  const a = { x: from.x + ux * 12, y: from.y + uy * 12 }
  const b = { x: to.x - ux * 12, y: to.y - uy * 12 }
  const rungs = Math.max(2, Math.round((length - 24) / 32))
  return (
    <g className="sl-ladder">
      <line x1={a.x + px} y1={a.y + py} x2={b.x + px} y2={b.y + py} />
      <line x1={a.x - px} y1={a.y - py} x2={b.x - px} y2={b.y - py} />
      {Array.from({ length: rungs }, (_, i) => {
        const t = (i + 0.5) / rungs
        const cx = a.x + (b.x - a.x) * t
        const cy = a.y + (b.y - a.y) * t
        return <line key={i} className="rung" x1={cx + px} y1={cy + py} x2={cx - px} y2={cy - py} />
      })}
    </g>
  )
}

function Snake({ from, to, color }) {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const length = Math.hypot(dx, dy)
  const px = -dy / length
  const py = dx / length
  const wiggle = Math.min(70, length * 0.28)
  const c1 = { x: from.x + dx * 0.3 + px * wiggle, y: from.y + dy * 0.3 + py * wiggle }
  const c2 = { x: from.x + dx * 0.7 - px * wiggle, y: from.y + dy * 0.7 - py * wiggle }
  const d = `M${from.x} ${from.y} C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${to.x} ${to.y}`
  return (
    <g className="sl-snake">
      <path d={d} stroke="rgba(0,0,0,.25)" strokeWidth="20" transform="translate(3 5)" />
      <path d={d} stroke={color} strokeWidth="18" />
      <path d={d} stroke="rgba(255,255,255,.45)" strokeWidth="5" strokeDasharray="1 16" />
      <circle cx={from.x} cy={from.y} r="17" fill={color} />
      <circle cx={from.x - 6} cy={from.y - 4} r="4.5" fill="#fff" />
      <circle cx={from.x + 6} cy={from.y - 4} r="4.5" fill="#fff" />
      <circle cx={from.x - 6} cy={from.y - 3} r="2" fill="#1b1640" />
      <circle cx={from.x + 6} cy={from.y - 3} r="2" fill="#1b1640" />
    </g>
  )
}

function Die({ value, rolling }) {
  return (
    <div className={'die' + (rolling ? ' is-rolling' : '')} aria-label={'Die shows ' + value}>
      {Array.from({ length: 9 }, (_, i) => <span key={i} className={pips[value].includes(i + 1) ? 'pip' : ''} />)}
    </div>
  )
}

export default function SnakesLaddersStage({ content, teams, setActiveTeam }) {
  const board = boards[content.boardSize] ?? boards[30]
  const size = board.cols * board.rows
  const { questions } = content
  const freshDeck = () => shuffle(questions.map((_, index) => index))

  const [positions, setPositions] = useState(() => teams.map(() => 0))
  const [turn, setTurn] = useState(0)
  const [phase, setPhase] = useState('draw')
  const [deck, setDeck] = useState(freshDeck)
  const [card, setCard] = useState(null)
  const [die, setDie] = useState(1)
  const [note, setNote] = useState(null)
  const [winner, setWinner] = useState(null)
  const timers = useRef([])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => {
    setActiveTeam(winner == null ? turn : null)
  }, [turn, winner, setActiveTeam])

  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms))
  const team = teams[turn]

  function nextTeam() {
    setTurn((current) => (current + 1) % teams.length)
    setPhase('draw')
    setCard(null)
  }

  function draw() {
    const pile = deck.length ? deck : freshDeck()
    setCard(questions[pile[0]])
    setDeck(pile.slice(1))
    setPhase('ask')
    setNote(null)
    sfx.pop()
  }

  function judge(correct) {
    if (correct) {
      setPhase('roll')
      setNote({ tone: 'good', text: 'Correct! Roll the die to move.' })
      sfx.good()
    } else {
      setNote({ tone: 'bad', text: `Not this time. ${team.name} stay where they are.` })
      sfx.bad()
      nextTeam()
    }
  }

  function roll() {
    setPhase('rolling')
    setNote(null)
    const value = 1 + Math.floor(Math.random() * 6)
    for (let i = 0; i < 9; i++) {
      later(() => {
        setDie(1 + Math.floor(Math.random() * 6))
        sfx.tick()
      }, i * 70)
    }
    later(() => {
      setDie(value)
      setPhase('rolled')
      sfx.pop()
    }, 680)
    later(() => move(value), 1500)
  }

  function move(value) {
    const mover = turn
    const start = positions[mover]
    const target = Math.min(size, start + value)
    const setSquare = (square) => setPositions((current) => current.map((p, i) => (i === mover ? square : p)))
    setPhase('moving')
    for (let step = 1; step <= target - start; step++) {
      later(() => {
        setSquare(start + step)
        sfx.tap()
      }, step * STEP_MS)
    }
    later(() => {
      if (target >= size) {
        setWinner(mover)
        return
      }
      const up = board.ladders[target]
      const down = board.snakes[target]
      if (up) {
        setSquare(up)
        sfx.climb()
        setNote({ tone: 'good', text: `${teams[mover].name} rolled ${value} and climbed a ladder to ${up}!` })
      } else if (down) {
        setSquare(down)
        sfx.slide()
        setNote({ tone: 'bad', text: `${teams[mover].name} rolled ${value}… and slid down a snake to ${down}!` })
      } else {
        setNote({ tone: 'plain', text: `${teams[mover].name} rolled ${value} and moved to square ${target}.` })
      }
      later(nextTeam, up || down ? 900 : 350)
    }, (target - start) * STEP_MS + 350)
  }

  function restart() {
    timers.current.forEach(clearTimeout)
    timers.current = []
    setPositions(teams.map(() => 0))
    setTurn(0)
    setPhase('draw')
    setDeck(freshDeck())
    setCard(null)
    setNote(null)
    setWinner(null)
  }

  if (winner != null) {
    return <FinalScreen teams={teams} winnerIndex={winner} kicker={`First to square ${size}!`} onRestart={restart} />
  }

  const spotlight = ['ask', 'judge', 'roll', 'rolling', 'rolled'].includes(phase)
  const ladderStarts = new Set(Object.keys(board.ladders).map(Number))
  const snakeHeads = new Set(Object.keys(board.snakes).map(Number))

  return (
    <div className="sl">
      <div className="sl-board-area">
        <div className="sl-board" style={{ '--cols': board.cols, '--rows': board.rows }}>
          {Array.from({ length: size }, (_, i) => {
            const square = i + 1
            const { col, row } = squarePosition(square, board)
            let kind = (col + row) % 2 ? ' is-a' : ' is-b'
            if (ladderStarts.has(square)) kind += ' is-ladder'
            if (snakeHeads.has(square)) kind += ' is-snake'
            if (square === size) kind += ' is-finish'
            return (
              <div key={square} className={'sl-cell' + kind} style={{ gridColumn: col + 1, gridRow: row + 1 }}>
                <span>{square}</span>
                {square === size && <Icon name="trophy" size={28} />}
              </div>
            )
          })}
          <svg className="sl-overlay" viewBox={`0 0 ${board.cols * 100} ${board.rows * 100}`} aria-hidden="true">
            {Object.entries(board.ladders).map(([from, to]) => (
              <Ladder key={from} from={squarePosition(Number(from), board)} to={squarePosition(to, board)} />
            ))}
            {Object.entries(board.snakes).map(([from, to], index) => (
              <Snake key={from} from={squarePosition(Number(from), board)} to={squarePosition(to, board)} color={snakeColors[index % snakeColors.length]} />
            ))}
          </svg>
          {teams.map((t, index) => {
            if (!positions[index]) return null
            const { col, row } = squarePosition(positions[index], board)
            const [ox, oy] = tokenOffsets[index]
            return (
              <span
                key={index}
                className={'sl-token' + (index === turn ? ' is-turn' : '')}
                style={{ '--team': t.color, left: ((col + 0.5 + ox) / board.cols) * 100 + '%', top: ((row + 0.5 + oy) / board.rows) * 100 + '%' }}
                aria-label={t.name + ' on square ' + positions[index]}
              >
                {index + 1}
              </span>
            )
          })}
        </div>
        <div className="sl-start">
          <span>Start</span>
          {teams.map((t, index) =>
            positions[index] ? null : (
              <span key={index} className="sl-token is-static" style={{ '--team': t.color }}>{index + 1}</span>
            ),
          )}
        </div>
      </div>

      <aside className="side-panel sl-panel">
        <div className="turn-banner" style={{ '--team': team.color }}>
          <span>It's your turn</span>
          <strong>{team.name}</strong>
        </div>

        {phase === 'draw' && (
          <div className="sl-card-area">
            <button type="button" className="sl-deck" onClick={draw}>
              <Icon name="card" size={40} />
              <strong>Draw a question card</strong>
              <span>Answer it correctly to roll the die</span>
            </button>
          </div>
        )}

        {note && <p className={'sl-note is-' + note.tone} aria-live="polite">{note.text}</p>}

        <ol className="sl-standings">
          {teams.map((t, index) => (
            <li key={index} style={{ '--team': t.color }} className={index === turn ? 'is-turn' : ''}>
              <span className="sl-token is-static">{index + 1}</span>
              <span className="sl-standing-name">{t.name}</span>
              <span className="sl-standing-square">{positions[index] ? 'Square ' + positions[index] : 'Start'}</span>
            </li>
          ))}
        </ol>
      </aside>

      {spotlight && (
        <div className="sl-spotlight" role="dialog" aria-modal="true" aria-label={team.name + "'s turn"}>
          <div className="sl-spot-inner">
            <p className="sl-spot-team" style={{ '--team': team.color }}>
              <span className="sl-token is-static">{turn + 1}</span>
              {team.name}
            </p>
            {(phase === 'ask' || phase === 'judge') && card && (
              <div className="sl-card is-big" key={card.id}>
                <p className="sl-card-label">Question</p>
                <p className="sl-card-prompt">{card.prompt}</p>
                {phase === 'judge' && (
                  <p className="sl-card-answer"><span>Answer</span>{card.answer}</p>
                )}
                {phase === 'ask' ? (
                  <button type="button" className="stage-cta" onClick={() => setPhase('judge')}>
                    <Icon name="eye" /> Show answer
                  </button>
                ) : (
                  <div className="sl-judge">
                    <button type="button" className="stage-cta is-good" onClick={() => judge(true)}><Icon name="check" /> Correct</button>
                    <button type="button" className="stage-cta is-bad" onClick={() => judge(false)}><Icon name="close" /> Not quite</button>
                  </div>
                )}
              </div>
            )}
            {(phase === 'roll' || phase === 'rolling' || phase === 'rolled') && (
              <div className="sl-roll is-big">
                <p className="sl-roll-title">{phase === 'rolled' ? `You rolled ${die}!` : phase === 'rolling' ? 'Rolling…' : 'Correct! Roll the die'}</p>
                <Die value={die} rolling={phase === 'rolling'} />
                {phase === 'roll' && (
                  <button type="button" className="stage-cta" onClick={roll}>Roll the die</button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
