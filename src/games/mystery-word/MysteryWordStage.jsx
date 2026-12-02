import { useEffect, useRef, useState } from 'react'
import Confetti from '../../components/Confetti.jsx'
import FinalScreen from '../../components/FinalScreen.jsx'
import Icon from '../../components/Icon.jsx'
import { isRealWord } from '../../lib/dictionary.js'
import { sfx } from '../../lib/sound.js'
import { cleanWord, isTypingTarget, keepFocus } from '../../lib/utils.js'
import { scoreGuess } from './data.js'

const keyboardRows = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM']
// Letters the teacher's words need that aren't on an English keyboard, like Ñ or É. Taken from every
// word in the activity, so the keys don't point straight at the current answer.
function extraLetters(words) {
  const letters = new Set(words.flatMap((item) => Array.from(cleanWord(item.word))))
  return Array.from(letters).filter((letter) => !/[A-Z]/.test(letter)).sort((a, b) => a.localeCompare(b))
}

const rank = { absent: 1, present: 2, correct: 3 }
const markText = { correct: 'right spot', present: 'in the word, wrong spot', absent: 'not in the word' }

// Pops up over the board when a guess is complete. Backspace (or "Change it") removes the last
// letter, which closes it again; Enter presses the focused "Submit answer" button.
function SubmitGuess({ letters, team, checking, message, onSubmit, onEdit }) {
  const submitRef = useRef(null)

  useEffect(() => {
    submitRef.current?.focus()
  }, [])

  return (
    <div className="mw-confirm" role="dialog" aria-modal="true" aria-labelledby="mw-confirm-title">
      <div className="mw-confirm-card" style={team ? { '--team': team.color } : undefined}>
        <p id="mw-confirm-title" className="mw-confirm-kicker">{team ? 'Guess from ' + team.name : 'Your guess'}</p>
        <div key={message?.id} className={'mw-confirm-word' + (message ? ' shake' : '')}>
          {letters.map((letter, index) => <span key={index} className="mw-tile is-filled">{letter}</span>)}
        </div>
        <p className={'mw-confirm-note' + (message && !checking ? ' is-error' : '')} aria-live="assertive">
          {checking ? 'Checking the dictionary…' : message ? message.text : 'Ready to check this word?'}
        </p>
        <button ref={submitRef} type="button" className="stage-cta mw-confirm-submit" onClick={onSubmit} disabled={checking}>
          <Icon name="check" /> Submit answer
        </button>
        <button type="button" className="mw-confirm-edit" onClick={onEdit} disabled={checking}>
          <Icon name="backspace" size={18} /> Change it
        </button>
      </div>
    </div>
  )
}

export default function MysteryWordStage({ content, teams, award, setActiveTeam }) {
  const { words, maxGuesses } = content
  const [round, setRound] = useState(0)
  const [guesses, setGuesses] = useState([])
  const [input, setInput] = useState('')
  const [status, setStatus] = useState('playing')
  const [message, setMessage] = useState(null)
  const [revealed, setRevealed] = useState([])
  const [checking, setChecking] = useState(false)
  const [burst, setBurst] = useState(0)
  const [awarded, setAwarded] = useState(null)
  const [finished, setFinished] = useState(false)

  const extras = extraLetters(words)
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

  // Hints reveal a letter in its correct spot. Spots the class already has in green don't count,
  // and at least one spot always stays hidden so a hint never gives the whole word away.
  const answerLetters = Array.from(answer)
  const knownSpots = new Set(revealed)
  for (const guess of guesses) guess.marks.forEach((mark, index) => mark === 'correct' && knownSpots.add(index))
  const hiddenSpots = answerLetters.map((_, index) => index).filter((index) => !knownSpots.has(index))
  const lettersLeft = hiddenSpots.length > 1
  // Each hint costs the team whose turn it is 1 point, so a team on 0 can't buy one.
  // Without teams, hints are free.
  const cantAfford = turn != null && teams[turn].score < 1
  const canHint = lettersLeft && !cantAfford

  function giveHint() {
    if (!canHint) return
    setRevealed([...revealed, hiddenSpots[Math.floor(Math.random() * hiddenSpots.length)]])
    if (turn != null) award(turn, -1)
    sfx.pop()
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
    setMessage(null)
    setRevealed([])
    setAwarded(null)
  }

  function restart() {
    setRound(0)
    setGuesses([])
    setInput('')
    setStatus('playing')
    setMessage(null)
    setRevealed([])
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
        // A held-down Enter repeats, which would submit and then skip straight past the result.
        if (event.repeat || event.target.tagName === 'BUTTON') return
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
  // Once the last letter is in, ask before using up a guess instead of relying on an Enter key.
  const confirming = status === 'playing' && typed.length === length

  return (
    <div className={'mw' + (item.hint ? ' has-definition' : '')}>
      <Confetti burst={burst} />
      <div className="mw-play">
        {/* Shown from the start of each word so the class has a meaning to work from, not just letters. */}
        {item.hint && (
          <div key={round} className="mw-definition">
            <span className="mw-definition-label"><Icon name="bulb" size={18} /> Definition</span>
            <p>{item.hint}</p>
          </div>
        )}
        <div className="mw-toast-slot" aria-live="assertive">
          {!confirming && checking && <p className="stage-toast is-info">Checking the dictionary…</p>}
          {!confirming && !checking && message && <p key={message.id} className="stage-toast">{message.text}</p>}
        </div>
        {confirming && (
          <SubmitGuess
            letters={typed}
            team={turn != null ? teams[turn] : null}
            checking={checking}
            message={message}
            onSubmit={submit}
            onEdit={() => press('BACK')}
          />
        )}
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
                  // A hinted letter shows faintly in the row being typed until someone types over it.
                  const hinted = current && !letter && revealed.includes(col) ? answerLetters[col] : ''
                  return (
                    <div
                      key={col}
                      role="gridcell"
                      className={'mw-tile' + (mark ? ' is-' + mark : letter ? ' is-filled' : hinted ? ' is-hinted' : '')}
                      style={mark ? { animationDelay: col * 0.13 + 's' } : undefined}
                      aria-label={letter ? letter + (mark ? ', ' + markText[mark] : '') : hinted ? 'hint: ' + hinted : 'empty'}
                    >
                      {letter || hinted}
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
              {[...row, ...(rowIndex === 2 ? extras : [])].map((key) => (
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
            {revealed.length > 0 && (
              <div className="hint-card mw-hint">
                <Icon name="bulb" />
                <div>
                  <p>{revealed.length === 1 ? 'Hint letter' : 'Hint letters'}</p>
                  <div className="mw-hint-word" aria-label={'Hint: ' + answerLetters.map((letter, index) => (revealed.includes(index) ? letter : 'blank')).join(', ')}>
                    {answerLetters.map((letter, index) => (
                      <span key={index} className={revealed.includes(index) ? 'is-shown' : ''}>{revealed.includes(index) ? letter : ''}</span>
                    ))}
                  </div>
                </div>
              </div>
            )}
            <button type="button" className="stage-action" onClick={giveHint} disabled={!canHint} {...keepFocus}>
              <Icon name="bulb" /> {!lettersLeft ? 'No more hints' : revealed.length ? 'Show another letter' : 'Show hint'}
            </button>
            {lettersLeft && turn != null && (
              <p className="hint-cost">
                {cantAfford ? `${teams[turn].name} need at least 1 point to use a hint` : `Costs ${teams[turn].name} 1 point`}
              </p>
            )}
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
