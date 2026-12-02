import { useEffect, useState } from 'react'
import Confetti from '../../components/Confetti.jsx'
import FinalScreen from '../../components/FinalScreen.jsx'
import Icon from '../../components/Icon.jsx'
import PictureView from '../../components/PictureView.jsx'
import TeamPicker from '../../components/TeamPicker.jsx'
import { sfx } from '../../lib/sound.js'
import { cleanWord, isTypingTarget, keepFocus, shuffle } from '../../lib/utils.js'

const fillerLetters = 'AAEEIIOOURRSSTTLLNNDDCMPBGHKWY'

// Answer letters plus a few decoys, shuffled into an even number of tiles.
function buildBoard(answer) {
  const letters = Array.from(answer)
  let total = Math.min(16, Math.max(12, letters.length + 4))
  if (total % 2) total++
  const decoys = Array.from({ length: total - letters.length }, () => fillerLetters[Math.floor(Math.random() * fillerLetters.length)])
  return {
    bank: shuffle([...letters, ...decoys]).map((letter, id) => ({ id, letter, used: false })),
    slots: letters.map(() => null),
  }
}

function clearLoose({ slots, bank }) {
  const freed = new Set(slots.filter((slot) => slot && !slot.locked).map((slot) => slot.tileId))
  return {
    slots: slots.map((slot) => (slot && !slot.locked ? null : slot)),
    bank: bank.map((tile) => (freed.has(tile.id) ? { ...tile, used: false } : tile)),
  }
}

export default function PictureLinkStage({ content, teams, award }) {
  const { puzzles } = content
  const [round, setRound] = useState(0)
  const [board, setBoard] = useState(() => buildBoard(cleanWord(puzzles[0].answer)))
  const [status, setStatus] = useState('playing')
  const [askingHint, setAskingHint] = useState(false)
  const [wrong, setWrong] = useState(0)
  const [burst, setBurst] = useState(0)
  const [awarded, setAwarded] = useState(null)
  const [finished, setFinished] = useState(false)

  const puzzle = puzzles[round]
  const answer = cleanWord(puzzle.answer)
  const answerLetters = Array.from(answer)
  const { slots, bank } = board
  // Same rule as Mystery Word: a revealed letter costs the team that asked 1 point, and a team
  // on 0 can't ask. The puzzle itself stays worth 3. Without teams, letters are free.
  const points = 3
  const hasTeams = teams.length > 0
  const anyCanPay = teams.some((team) => team.score >= 1)
  // The last letter can't be bought: it would finish the puzzle with nobody winning it.
  const lettersLeft = slots.filter((slot) => !slot?.locked).length > 1
  const canReveal = lettersLeft && (!hasTeams || anyCanPay)
  const full = slots.every(Boolean)

  function commit(next) {
    setBoard(next)
    if (!next.slots.every(Boolean)) return
    if (next.slots.map((slot) => slot.letter).join('') === answer) {
      setStatus('won')
      setBurst((count) => count + 1)
      sfx.win()
    } else {
      setWrong((count) => count + 1)
      sfx.bad()
    }
  }

  function place(tile) {
    if (status !== 'playing' || tile.used) return
    const index = slots.findIndex((slot) => !slot)
    if (index < 0) return
    sfx.tap()
    commit({
      slots: slots.map((slot, i) => (i === index ? { tileId: tile.id, letter: tile.letter, locked: false } : slot)),
      bank: bank.map((t) => (t.id === tile.id ? { ...t, used: true } : t)),
    })
  }

  function release(index) {
    const slot = slots[index]
    if (status !== 'playing' || !slot || slot.locked) return
    setBoard({
      slots: slots.map((s, i) => (i === index ? null : s)),
      bank: bank.map((tile) => (tile.id === slot.tileId ? { ...tile, used: false } : tile)),
    })
  }

  function revealLetter(payer = null) {
    if (status !== 'playing' || !lettersLeft) return
    const cleared = clearLoose(board)
    const open = cleared.slots.flatMap((slot, i) => (slot ? [] : [i]))
    if (!open.length) return
    const index = open[Math.floor(Math.random() * open.length)]
    const tile = cleared.bank.find((t) => !t.used && t.letter === answerLetters[index])
    if (!tile) return
    if (payer != null) award(payer, -1)
    setAskingHint(false)
    sfx.pop()
    commit({
      slots: cleared.slots.map((slot, i) => (i === index ? { tileId: tile.id, letter: tile.letter, locked: true } : slot)),
      bank: cleared.bank.map((t) => (t.id === tile.id ? { ...t, used: true } : t)),
    })
  }

  function revealAnswer() {
    setStatus('revealed')
    setBoard({ ...board, slots: answerLetters.map((letter) => ({ tileId: -1, letter, locked: true })) })
    sfx.bad()
  }

  function startRound(index) {
    setRound(index)
    setBoard(buildBoard(cleanWord(puzzles[index].answer)))
    setStatus('playing')
    setAskingHint(false)
    setWrong(0)
    setAwarded(null)
  }

  function next() {
    if (round + 1 >= puzzles.length) setFinished(true)
    else startRound(round + 1)
  }

  function restart() {
    startRound(0)
    setFinished(false)
  }

  useEffect(() => {
    function onKeyDown(event) {
      if (finished || event.ctrlKey || event.metaKey || event.altKey || isTypingTarget(event.target)) return
      if (event.key === 'Enter' && status !== 'playing' && event.target.tagName !== 'BUTTON') {
        // Wait until a team has been given the points, and ignore a held-down Enter.
        const waitingForTeam = status === 'won' && hasTeams && awarded == null
        if (!event.repeat && !waitingForTeam) next()
      } else if (event.key === 'Backspace' && status === 'playing') {
        event.preventDefault()
        const last = slots.findLastIndex((slot) => slot && !slot.locked)
        if (last >= 0) release(last)
      } else if (Array.from(event.key).length === 1 && /\p{L}/u.test(event.key)) {
        const tile = bank.find((t) => !t.used && t.letter === event.key.toUpperCase())
        if (tile) place(tile)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  if (finished) return <FinalScreen teams={teams} kicker="All puzzles done!" onRestart={restart} />

  return (
    <div className="pl">
      <Confetti burst={burst} />
      <div className="pl-pictures" key={round}>
        {puzzle.pictures.map((picture, index) => (
          <div key={index} className="pl-pic" style={{ '--i': index }}>
            <PictureView picture={picture} />
          </div>
        ))}
      </div>

      <div className="pl-side">
        <p className="round-pill">Puzzle {round + 1} of {puzzles.length}</p>
        <h2 className="pl-question">What one word links all four pictures?</h2>

        <div
          key={'slots-' + wrong}
          className={'pl-slots' + (wrong ? ' shake' : '')}
          style={{ '--len': answerLetters.length }}
          aria-label="Your answer"
        >
          {slots.map((slot, index) => (
            <button
              key={index}
              type="button"
              className={'pl-slot' + (slot ? ' is-filled' : '') + (slot?.locked ? ' is-locked' : '') + (status === 'won' ? ' is-win' : '')}
              style={{ '--i': index }}
              aria-label={slot ? `Letter ${index + 1}: ${slot.letter}` : `Letter ${index + 1}: empty`}
              onClick={() => release(index)}
              {...keepFocus}
            >
              {slot?.letter}
            </button>
          ))}
        </div>

        {status === 'playing' ? (
          <>
            <p className={'pl-feedback' + (full ? ' is-wrong' : '')} aria-live="polite">
              {full ? 'Not quite! Tap a letter above to take it back.' : 'Tap the letters below, or type on the keyboard.'}
            </p>
            <div className="pl-bank" style={{ '--cols': bank.length / 2 }}>
              {bank.map((tile) => (
                <button key={tile.id} type="button" className="pl-tile" disabled={tile.used} onClick={() => place(tile)} {...keepFocus}>
                  {tile.used ? '' : tile.letter}
                </button>
              ))}
            </div>
            <div className="stage-actions">
              <button
                type="button"
                className={'stage-action' + (askingHint ? ' is-on' : '')}
                disabled={!canReveal}
                onClick={() => (hasTeams ? setAskingHint(!askingHint) : revealLetter())}
                {...keepFocus}
              >
                <Icon name="wand" /> Reveal a letter
              </button>
              <button type="button" className="stage-action is-subtle" onClick={() => setBoard(clearLoose(board))} {...keepFocus}><Icon name="refresh" /> Clear</button>
              <button type="button" className="stage-action is-subtle" onClick={revealAnswer} {...keepFocus}><Icon name="eye" /> Show answer</button>
            </div>
            {askingHint && canReveal && (
              <div className="team-picker pl-hint-picker">
                <p>Which team wants a letter? <strong>−1 point</strong></p>
                <div className="team-picker-buttons">
                  {teams.map((team, index) => (
                    <button
                      key={index}
                      type="button"
                      style={{ '--team': team.color }}
                      disabled={team.score < 1}
                      title={team.score < 1 ? team.name + ' need at least 1 point' : undefined}
                      onClick={() => revealLetter(index)}
                      {...keepFocus}
                    >
                      {team.name}{team.score < 1 && ' (0 points)'}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {hasTeams && (
              <p className="pl-points">
                Worth <strong>{points}</strong> points.{' '}
                {!lettersLeft
                  ? "The last letter can't be revealed."
                  : anyCanPay
                    ? 'A revealed letter costs the team that asks 1 point.'
                    : 'A team needs at least 1 point to reveal a letter.'}
              </p>
            )}
          </>
        ) : (
          <div className={'result-card ' + (status === 'won' ? 'is-win' : 'is-miss')}>
            <p className="result-kicker">{status === 'won' ? 'You got it!' : 'The answer is'}</p>
            <p className="result-word">{answer}</p>
            {puzzle.hint && <p className="result-hint">{puzzle.hint}</p>}
            {status === 'won' && (
              <TeamPicker
                teams={teams}
                points={points}
                awarded={awarded}
                onPick={(index) => {
                  award(index, points)
                  setAwarded(index)
                  sfx.good()
                }}
              />
            )}
            <button type="button" className="stage-cta" onClick={next} {...keepFocus}>
              {round + 1 >= puzzles.length ? 'See final scores' : 'Next puzzle'} <Icon name="arrow" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
