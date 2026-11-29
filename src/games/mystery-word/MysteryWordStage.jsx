import { useEffect, useState } from 'react'
import Confetti from '../../components/Confetti.jsx'
import FinalScreen from '../../components/FinalScreen.jsx'
import Icon from '../../components/Icon.jsx'
import { isRealWord } from '../../lib/dictionary.js'
import { sfx } from '../../lib/sound.js'
import { cleanWord, isTypingTarget, keepFocus } from '../../lib/utils.js'
import { scoreGuess } from './data.js'

const keyboardRows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM']
const rank = { absent: 1, present: 2, correct: 3 }
const markText = { correct: 'right spot', present: 'in the word, wrong spot', absent: 'not in the word' }

export default function MysteryWordStage({ content, teams, award, setActiveTeam }) {
  const { words, maxGuesses } = content
  const [round, setRound] = useState(0)
  const [guesses, setGuesses] = useState([])
  const [input, setInput] = useState('')
  const [status, setStatus] = useState('playing')
  const [showHint, setShowHint] = useState(false)
  const [message, setMessage] = useState(null)
  const [checking, setChecking] = useState(false)
  const [burst, setBurst] = useState(0)
  const [awarded, setAwarded] = useState(null)
  const [finished, setFinished] = useState(false)

  const item = words[round]
  const answer = cleanWord(item.word)
  const length = Array.from(answer).length
  const typed = Array.from(input)
  // With teams, each guess is suggested by the next team in turn.
  const turn = teams.length ? (round + guesses.length) % teams.length : null
  const pointsFor = (used) => maxGuesses - used + 1

  useEffect(() => {
    setActiveTeam(status === 'playing' && !finished ? turn : null)
  }, [turn, status, finished, setActiveTeam])

  const keyStates = {}
  for (const guess of guesses) {
    Array.from(guess.word).forEach((letter, index) => {
      const mark = guess.marks[index]
      if (rank[mark] > (rank[keyStates[letter]] ?? 0)) keyStates[letter] = mark
    })
  }

  function flash(text) {
    setMessage({ text, id: Date.now() })
    sfx.bad()
  }

  async function submit() {
    if (typed.length < length) {
      flash('Not enough letters')
      return
    }
    const guess = input
    if (guesses.some((g) => g.word === guess)) {
      flash('Already tried that one')
      return
    }
    if (content.checkDictionary && guess !== answer) {
      setChecking(true)
      const real = await isRealWord(guess)
      setChecking(false)
      if (!real) {
        flash(`“${guess}” isn't in the dictionary`)
        return
      }
    }
    const used = guesses.length + 1
    setGuesses((current) => [...current, { word: guess, marks: scoreGuess(guess, answer) }])
    setInput('')
    if (guess === answer) {
      setStatus('won')
      setBurst((count) => count + 1)
      sfx.win()
      if (turn != null) {
        award(turn, pointsFor(used))
        setAwarded(turn)
      }
    } else if (used >= maxGuesses) {
      setStatus('lost')
      sfx.bad()
    } else {
      sfx.pop()
    }
  }

  function next() {
    if (round + 1 >= words.length) {
      setFinished(true)
      return
    }
    setRound(round + 1)
    setGuesses([])
    setInput('')
    setStatus('playing')
    setShowHint(false)
    setMessage(null)
    setAwarded(null)
  }

  function restart() {
    setRound(0)
    setGuesses([])
    setInput('')
    setStatus('playing')
    setShowHint(false)
    setMessage(null)
    setAwarded(null)
    setFinished(false)
  }

  function press(key) {
    if (finished) return
    if (status !== 'playing') {
      if (key === 'ENTER') next()
      return
    }
    if (checking) return
    if (key === 'ENTER') submit()
    else if (key === 'BACK') setInput(typed.slice(0, -1).join(''))
    else if (typed.length < length) {
      setInput(input + key)
      setMessage(null)
      sfx.tap()
    }
  }

  // Physical keyboard support for the teacher's laptop.
  useEffect(() => {
    function onKeyDown(event) {
      if (event.ctrlKey || event.metaKey || event.altKey || isTypingTarget(event.target)) return
      if (event.key === 'Enter') {
        if (event.target.tagName === 'BUTTON') return
        event.preventDefault()
        press('ENTER')
      } else if (event.key === 'Backspace') {
        event.preventDefault()
        press('BACK')
      } else if (Array.from(event.key).length === 1 && /\p{L}/u.test(event.key)) {
        press(event.key.toUpperCase())
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  if (finished) {
    return <FinalScreen teams={teams} kicker="All mystery words done!" onRestart={restart} />
  }

  const lastGuess = guesses.at(-1)

  return (
    <div className="mw">
      <Confetti burst={burst} />
      <div className="mw-play">
        <div className="mw-toast-slot" aria-live="assertive">
          {checking && <p className="stage-toast is-info">Checking the dictionary…</p>}
          {!checking && message && <p key={message.id} className="stage-toast">{message.text}</p>}
        </div>
        <div className="mw-board" style={{ '--len': length, '--rows': maxGuesses }} role="grid" aria-label="Guesses">
          {Array.from({ length: maxGuesses }, (_, row) => {
            const guess = guesses[row]
            const current = row === guesses.length && status === 'playing'
            const letters = guess ? Array.from(guess.word) : current ? typed : []
            return (
              <div
                key={current && message ? 'current-' + message.id : 'row-' + row + (guess ? '-done' : '')}
                className={'mw-row' + (current && message ? ' shake' : '') + (current ? ' is-current' : '')}
                role="row"
              >
                {Array.from({ length }, (_, col) => {
                  const mark = guess?.marks[col]
                  const letter = letters[col] ?? ''
                  return (
                    <div
                      key={col}
                      role="gridcell"
                      className={'mw-tile' + (mark ? ' is-' + mark : letter ? ' is-filled' : '')}
                      style={mark ? { animationDelay: col * 0.13 + 's' } : undefined}
                      aria-label={letter ? letter + (mark ? ', ' + markText[mark] : '') : 'empty'}
                    >
                      {letter}
                    </div>
                  )
                })}
              </div>
            )
          })}
        </div>

        <div className="mw-keyboard" aria-label="On-screen keyboard">
          {keyboardRows.map((row, rowIndex) => (
            <div className="mw-key-row" key={row}>
              {rowIndex === 2 && (
                <button type="button" className="mw-key is-wide" onClick={() => press('ENTER')} {...keepFocus}>Enter</button>
              )}
              {Array.from(row).map((key) => (
                <button
                  key={key}
                  type="button"
                  className={'mw-key' + (keyStates[key] ? ' is-' + keyStates[key] : '')}
                  onClick={() => press(key)}
                  {...keepFocus}
                >
                  {key}
                </button>
              ))}
              {rowIndex === 2 && (
                <button type="button" className="mw-key is-wide" aria-label="Delete letter" onClick={() => press('BACK')} {...keepFocus}>
                  <Icon name="backspace" size={26} />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <aside className="side-panel">
        <p className="round-pill">Word {round + 1} of {words.length}</p>
        <div className="side-stats">
          <div><strong>{length}</strong><span>letters</span></div>
          <div><strong>{maxGuesses - guesses.length}</strong><span>guesses left</span></div>
        </div>

        {status === 'playing' ? (
          <>
            {turn != null && (
              <div className="turn-banner" style={{ '--team': teams[turn].color }}>
                <span>Next guess from</span>
                <strong>{teams[turn].name}</strong>
                <small>Solve it now for +{pointsFor(guesses.length + 1)}</small>
              </div>
            )}
            {item.hint && (showHint ? (
              <div className="hint-card"><Icon name="bulb" /><p>{item.hint}</p></div>
            ) : (
              <button type="button" className="stage-action" onClick={() => setShowHint(true)} {...keepFocus}>
                <Icon name="bulb" /> Show hint
              </button>
            ))}
            <button
              type="button"
              className="stage-action is-subtle"
              disabled={checking}
              onClick={() => {
                setStatus('lost')
                sfx.bad()
              }}
              {...keepFocus}
            >
              <Icon name="eye" /> Reveal the word
            </button>
          </>
        ) : (
          <div className={'result-card ' + (status === 'won' ? 'is-win' : 'is-miss')}>
            <p className="result-kicker">
              {status === 'won' ? `Solved in ${guesses.length} ${guesses.length === 1 ? 'guess' : 'guesses'}!` : 'The word was'}
            </p>
            <p className="result-word">{answer}</p>
            {item.hint && <p className="result-hint">{item.hint}</p>}
            {awarded != null && lastGuess?.word === answer && (
              <p className="points-badge" style={{ '--team': teams[awarded].color }}>
                +{pointsFor(guesses.length)} for {teams[awarded].name}
              </p>
            )}
            <button type="button" className="stage-cta" onClick={next} {...keepFocus}>
              {round + 1 >= words.length ? 'See final scores' : 'Next word'} <Icon name="arrow" />
            </button>
          </div>
        )}

        <ul className="legend">
          <li><span className="mw-tile is-correct legend-tile">A</span> Right letter, right spot</li>
          <li><span className="mw-tile is-present legend-tile">B</span> In the word, wrong spot</li>
          <li><span className="mw-tile is-absent legend-tile">C</span> Not in the word</li>
        </ul>
      </aside>
    </div>
  )
}
