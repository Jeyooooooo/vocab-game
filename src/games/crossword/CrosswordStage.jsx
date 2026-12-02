import { useEffect, useMemo, useRef, useState } from 'react'
import Confetti from '../../components/Confetti.jsx'
import FinalScreen from '../../components/FinalScreen.jsx'
import Icon from '../../components/Icon.jsx'
import { sfx } from '../../lib/sound.js'
import { clearBestTime, getBestTime, saveBestTime } from '../../lib/storage.js'
import { askToast } from '../../lib/toast.js'
import { cleanWord } from '../../lib/utils.js'
import { cellKey, generateCrossword } from './crosswordGrid.js'
import { pointsForWord } from './data.js'

const arrows = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }

function formatTime(ms) {
  const total = Math.floor(ms / 1000)
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = String(total % 60).padStart(2, '0')
  return hours ? `${hours}:${String(minutes).padStart(2, '0')}:${seconds}` : `${minutes}:${seconds}`
}

// Asks which team solved a word the moment it's filled in correctly.
function ClaimWord({ word, points, teams, onClaim }) {
  const firstRef = useRef(null)
  const answer = word.cells.map((cell) => cell.letter).join('')

  useEffect(() => {
    firstRef.current?.focus()
  }, [word])

  return (
    <div className="mw-confirm cw-claim" role="dialog" aria-modal="true" aria-labelledby="cw-claim-title">
      <div className="mw-confirm-card">
        <p className="mw-confirm-kicker">{word.number} {word.direction} · +{points} {points === 1 ? 'point' : 'points'}</p>
        <div className="mw-confirm-word">
          {Array.from(answer).map((letter, index) => <span key={index} className="mw-tile is-correct">{letter}</span>)}
        </div>
        <h2 id="cw-claim-title" className="cw-claim-title">Correct! Which team got it?</h2>
        <div className="cw-claim-teams">
          {teams.map((team, index) => (
            <button
              key={index}
              ref={index === 0 ? firstRef : undefined}
              type="button"
              className="cw-claim-team"
              style={{ '--team': team.color }}
              onClick={() => onClaim(index)}
            >
              <span className="team-swatch" /> {team.name}
            </button>
          ))}
        </div>
        <button type="button" className="mw-confirm-edit" onClick={() => onClaim('nobody')}>
          Nobody (no points)
        </button>
      </div>
    </div>
  )
}

export default function CrosswordStage({ content, activityKey, teams = [], award }) {
  const puzzle = useMemo(
    () =>
      generateCrossword(
        content.entries.map((entry) => ({ id: entry.id, word: cleanWord(entry.word), definition: entry.clue.trim() })),
      ),
    [content],
  )
  const cells = useMemo(
    () => Array.from(puzzle.cells.values()).sort((a, b) => a.row - b.row || a.col - b.col),
    [puzzle],
  )
  const across = puzzle.words.filter((word) => word.direction === 'across')
  const down = puzzle.words.filter((word) => word.direction === 'down')

  const inputs = useRef(new Map())
  const activeRef = useRef(puzzle.words[0] ?? null)
  const wasFocused = useRef(false)
  const [activeWord, setActiveWord] = useState(activeRef.current)
  const [letters, setLetters] = useState({})
  const [marks, setMarks] = useState({})
  const [solved, setSolved] = useState(false)
  const [gaveUp, setGaveUp] = useState(false)
  const [burst, setBurst] = useState(0)
  const [revealedWords, setRevealedWords] = useState(0)

  // Teams: each word solved correctly goes to a team (1 point per letter), chosen in a pop-up.
  // claims maps word id -> team index, 'nobody' or 'revealed'; queue holds words still waiting for a choice.
  const hasTeams = teams.length > 0
  const [claims, setClaims] = useState({})
  const [queue, setQueue] = useState([])
  const [showFinal, setShowFinal] = useState(false)
  const claiming = queue.length ? puzzle.words.find((word) => word.id === queue[0]) : null
  const pointsFor = (word) => pointsForWord(content, word.cells.length)

  function claimWord(choice) {
    const word = claiming
    if (!word) return
    if (choice !== 'nobody') award(choice, pointsFor(word))
    setClaims((current) => ({ ...current, [word.id]: choice }))
    setQueue((current) => current.slice(1))
    sfx.good()
    if (queue.length === 1 && !solved) continueTyping()
  }

  // Time attack: a stopwatch runs from the moment the puzzle opens and stops when it's solved.
  // `acc` is time banked before the last pause; `since` is when the current run started (null = stopped).
  const [clock, setClock] = useState(() => ({ acc: 0, since: Date.now() }))
  const [now, setNow] = useState(() => Date.now())
  const running = clock.since != null
  // While paused nothing can be filled in, checked or revealed, so a pause can't be used to beat the best time.
  const paused = !running && !solved
  const elapsed = clock.acc + (running ? now - clock.since : 0)

  useEffect(() => {
    if (!running) return
    const interval = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(interval)
  }, [running])

  // Best time for this crossword in this browser. Only clean solves (no revealed words) count.
  const wordsSignature = useMemo(() => content.entries.map((entry) => cleanWord(entry.word)).sort().join('|'), [content])
  const [best, setBest] = useState(() => getBestTime(activityKey, wordsSignature))
  const [result, setResult] = useState(null) // { ms, helped, newBest, previous }

  function recordSolve(helped) {
    const ms = clock.acc + (clock.since != null ? Date.now() - clock.since : 0)
    const newBest = !helped && (best == null || ms < best)
    if (newBest) {
      saveBestTime(activityKey, wordsSignature, ms)
      setBest(ms)
    }
    setResult({ ms, helped, newBest, previous: best })
  }

  function resetBest() {
    askToast('Reset the best time for this crossword?', {
      yes: 'Reset',
      no: 'Keep it',
      onYes: () => {
        clearBestTime(activityKey)
        setBest(null)
      },
    })
  }

  function stopClock() {
    setClock((current) => (current.since == null ? current : { acc: current.acc + Date.now() - current.since, since: null }))
  }

  function toggleClock() {
    if (running) stopClock()
    else {
      setNow(Date.now())
      setClock((current) => ({ acc: current.acc, since: Date.now() }))
      if (activeRef.current) chooseWord(activeRef.current)
    }
  }

  const keyOf = (cell) => cellKey(cell.row, cell.col)
  const filled = cells.filter((cell) => letters[keyOf(cell)]).length

  // Squares of any word already filled in correctly are locked, so a crossing word can't be
  // "answered" by changing letters of a word that's already right. Typing still moves through them.
  const lockedKeys = new Set()
  for (const word of puzzle.words) {
    if (word.cells.every((cell) => letters[keyOf(cell)] === cell.letter)) word.cells.forEach((cell) => lockedKeys.add(keyOf(cell)))
  }
  const isLocked = (cell) => solved || marks[keyOf(cell)] === 'revealed' || lockedKeys.has(keyOf(cell))

  function activate(word) {
    activeRef.current = word
    setActiveWord(word)
  }

  function wordsAt(cell) {
    return puzzle.words.filter((word) => word.cells.includes(cell))
  }

  function focusCell(cell) {
    inputs.current.get(keyOf(cell))?.focus()
  }

  function chooseWord(word) {
    activate(word)
    focusCell(word.cells.find((cell) => !letters[keyOf(cell)]) ?? word.cells[0])
  }

  // After a pop-up: back to the word being typed, or on to the next unfinished one if it's done.
  function continueTyping() {
    const list = [...across, ...down]
    const start = Math.max(0, list.indexOf(activeRef.current))
    const order = [...list.slice(start), ...list.slice(0, start)]
    const word = order.find((candidate) => candidate.cells.some((cell) => !lockedKeys.has(keyOf(cell))))
    if (word) chooseWord(word)
  }

  // `justRevealed` covers words revealed in this same action, before revealedWords state catches up.
  // Words completed by typing get a "which team?" pop-up; words completed by a reveal earn nobody points.
  // `celebrate` is false for "Reveal all", which counts as giving up: no confetti and no best time.
  function update(nextLetters, nextMarks = marks, justRevealed = 0, byReveal = false, celebrate = true) {
    setLetters(nextLetters)
    setMarks(nextMarks)
    if (hasTeams) {
      const done = puzzle.words.filter(
        (word) => !(word.id in claims) && !queue.includes(word.id) && word.cells.every((cell) => nextLetters[keyOf(cell)] === cell.letter),
      )
      if (done.length) {
        if (byReveal) setClaims((current) => ({ ...current, ...Object.fromEntries(done.map((word) => [word.id, 'revealed'])) }))
        else setQueue((current) => [...current, ...done.map((word) => word.id)])
      }
    }
    if (!solved && cells.every((cell) => nextLetters[keyOf(cell)] === cell.letter)) {
      setSolved(true)
      stopClock()
      if (celebrate) {
        recordSolve(revealedWords + justRevealed > 0)
        setBurst((count) => count + 1)
        sfx.win()
      } else {
        setGaveUp(true)
      }
    }
  }

  function writeLetter(cell, letter) {
    const key = keyOf(cell)
    const nextMarks = { ...marks }
    delete nextMarks[key]
    update({ ...letters, [key]: letter }, nextMarks)
  }

  function moveInWord(cell, distance) {
    const word = activeRef.current
    if (!word) return null
    const next = word.cells[word.cells.indexOf(cell) + distance]
    if (next) focusCell(next)
    return next ?? null
  }

  function handleKeyDown(event, cell) {
    const key = keyOf(cell)
    const locked = isLocked(cell)
    if (event.ctrlKey || event.metaKey || event.altKey) return
    if (paused && !arrows[event.key]) return
    if (Array.from(event.key).length === 1 && /\p{L}/u.test(event.key)) {
      event.preventDefault()
      if (!locked) {
        writeLetter(cell, event.key.toUpperCase())
        sfx.tap()
      }
      moveInWord(cell, 1)
    } else if (event.key === 'Backspace') {
      event.preventDefault()
      if (letters[key] && !locked) writeLetter(cell, '')
      else {
        const previous = moveInWord(cell, -1)
        if (previous && !isLocked(previous)) writeLetter(previous, '')
      }
    } else if (arrows[event.key]) {
      event.preventDefault()
      const [dr, dc] = arrows[event.key]
      const target = puzzle.cells.get(cellKey(cell.row + dr, cell.col + dc))
      if (!target) return
      const direction = dc ? 'across' : 'down'
      const word = wordsAt(target).find((w) => w.direction === direction)
      if (word) activate(word)
      focusCell(target)
    }
  }

  // Fallback for touch keyboards and IME input, which don't send letter keydowns.
  function handleChange(event, cell) {
    if (isLocked(cell)) {
      if (event.target.value) moveInWord(cell, 1)
      return
    }
    const typed = Array.from(event.target.value.normalize('NFC').toUpperCase()).filter((ch) => /\p{L}/u.test(ch))
    const letter = typed.at(-1) ?? ''
    writeLetter(cell, letter)
    if (letter) moveInWord(cell, 1)
  }

  function check() {
    const nextMarks = {}
    let wrong = 0
    for (const cell of cells) {
      const key = keyOf(cell)
      if (marks[key] === 'revealed') nextMarks[key] = 'revealed'
      else if (letters[key]) {
        nextMarks[key] = letters[key] === cell.letter ? 'right' : 'wrong'
        if (nextMarks[key] === 'wrong') wrong++
      }
    }
    setMarks(nextMarks)
    if (wrong) sfx.bad()
    else sfx.good()
  }

  function reveal(words, all = false) {
    const nextLetters = { ...letters }
    const nextMarks = { ...marks }
    for (const word of words) {
      for (const cell of word.cells) {
        const key = keyOf(cell)
        if (nextLetters[key] !== cell.letter) nextMarks[key] = 'revealed'
        nextLetters[key] = cell.letter
      }
    }
    sfx.pop()
    const newlyRevealed = words.filter((word) => word.cells.some((cell) => letters[keyOf(cell)] !== cell.letter)).length
    setRevealedWords((count) => count + newlyRevealed)
    update(nextLetters, nextMarks, newlyRevealed, true, !all)
  }

  // Clearing starts a fresh attempt, so the stopwatch goes back to zero too.
  function clearAll() {
    setLetters({})
    setMarks({})
    setSolved(false)
    setGaveUp(false)
    setResult(null)
    setRevealedWords(0)
    // Points already given stay on the scoreboard; only the per-word claims start over.
    setClaims({})
    setQueue([])
    setShowFinal(false)
    setNow(Date.now())
    setClock({ acc: 0, since: Date.now() })
  }

  function clueButton(word) {
    const done = word.cells.every((cell) => letters[keyOf(cell)])
    const claim = claims[word.id]
    const team = typeof claim === 'number' ? teams[claim] : null
    return (
      <li key={word.id}>
        <button
          type="button"
          className={'cw-clue' + (word === activeWord ? ' is-active' : '') + (done ? ' is-done' : '')}
          onClick={() => chooseWord(word)}
        >
          <span className="cw-clue-num">{word.number}</span>
          <span>{word.definition}</span>
          {team && (
            <span className="cw-clue-team" style={{ '--team': team.color }} title={'Solved by ' + team.name}>
              <span className="sr-only">Solved by {team.name}</span>
            </span>
          )}
        </button>
      </li>
    )
  }

  if (showFinal) {
    return (
      <FinalScreen
        teams={teams}
        kicker={gaveUp ? 'The answers were revealed' : result ? `Crossword solved in ${formatTime(result.ms)}!` : 'Crossword solved!'}
        onRestart={clearAll}
      />
    )
  }

  return (
    <div className="cw">
      <Confetti burst={burst} />
      {claiming && <ClaimWord word={claiming} points={pointsFor(claiming)} teams={teams} onClaim={claimWord} />}
      <div className="cw-main">
        <div className="cw-top">
        <div className="cw-banner" aria-live="polite">
          {gaveUp ? (
            <>
              <span className="cw-banner-tag"><Icon name="eye" /> Revealed</span>
              <span>Here are all the answers.</span>
              {hasTeams && !claiming && (
                <button type="button" className="stage-cta cw-final-btn" onClick={() => setShowFinal(true)}>
                  See final scores <Icon name="arrow" />
                </button>
              )}
            </>
          ) : solved && result ? (
            <>
              <span className={'cw-banner-tag is-solved' + (result.newBest ? ' is-record' : '')}>
                <Icon name="trophy" /> {result.newBest ? 'New best time!' : 'Solved'}
              </span>
              <span>
                {result.newBest
                  ? result.previous != null
                    ? `${formatTime(result.ms)}, beating ${formatTime(result.previous)}!`
                    : `${formatTime(result.ms)}. That's the time to beat!`
                  : result.helped
                    ? `In ${formatTime(result.ms)} with ${revealedWords} ${revealedWords === 1 ? 'word' : 'words'} revealed. Best times only count without reveals.`
                    : `In ${formatTime(result.ms)}. The best is ${formatTime(best)}.`}
              </span>
              {hasTeams && !claiming && (
                <button type="button" className="stage-cta cw-final-btn" onClick={() => setShowFinal(true)}>
                  See final scores <Icon name="arrow" />
                </button>
              )}
            </>
          ) : solved ? (
            <><span className="cw-banner-tag is-solved"><Icon name="trophy" /> Solved</span><span>In {formatTime(elapsed)}!</span></>
          ) : activeWord ? (
            <>
              <span className="cw-banner-tag">{activeWord.number} {activeWord.direction}</span>
              <span>{activeWord.definition}</span>
              {hasTeams && !(activeWord.id in claims) && <span className="cw-banner-points">+{pointsFor(activeWord)}</span>}
            </>
          ) : (
            <span>Select a clue to start.</span>
          )}
        </div>
        {/* Compact stopwatch beside the clue, so the grid keeps as much room as possible. */}
        <div
          className={'cw-stopwatch' + (gaveUp ? ' is-revealed' : solved ? ' is-solved' : running ? '' : ' is-paused')}
          title={solved ? 'Final time' : running ? 'Time attack' : 'Paused'}
        >
          <div className="cw-stopwatch-row">
            <Icon name="timer" size={20} />
            <span className="cw-stopwatch-time" role="timer" aria-label={(solved ? 'Final time ' : running ? 'Time ' : 'Paused at ') + formatTime(elapsed)}>
              {formatTime(elapsed)}
            </span>
            {!solved && (
              <button
                type="button"
                className="cw-stopwatch-btn"
                onClick={toggleClock}
                aria-label={running ? 'Pause stopwatch' : 'Resume stopwatch'}
                title={running ? 'Pause' : 'Resume'}
              >
                <Icon name={running ? 'pause' : 'play'} size={16} />
              </button>
            )}
          </div>
          <span className={'cw-best' + (result?.newBest ? ' is-new' : '')}>
            <Icon name="trophy" size={14} />
            {best != null ? <>Best <strong>{formatTime(best)}</strong></> : 'No best yet'}
            {best != null && (
              <button type="button" className="cw-best-reset" onClick={resetBest} aria-label="Reset best time" title="Reset best time">
                <Icon name="close" size={12} />
              </button>
            )}
          </span>
        </div>
        </div>
        {puzzle.groupCount > 1 && (
          <p className="cw-note">Some words couldn't cross the others, so they appear in separate groups.</p>
        )}
        <div className={'cw-grid-wrap' + (paused ? ' is-paused' : '')}>
          <div className="cw-grid" style={{ '--cols': puzzle.width, '--rows': puzzle.height }} aria-label="Crossword grid">
            {cells.map((cell) => {
              const key = keyOf(cell)
              const starts = puzzle.words.filter((word) => word.cells[0] === cell)
              const mark = marks[key]
              return (
                <div
                  key={key}
                  className={'cw-cell' + (activeWord?.cells.includes(cell) ? ' is-active' : '') + (mark ? ' is-' + mark : '') + (solved && !gaveUp ? ' is-solved' : '') + (!solved && lockedKeys.has(key) && mark !== 'revealed' ? ' is-locked' : '')}
                  style={{ gridRow: cell.row + 1, gridColumn: cell.col + 1, '--d': (cell.row + cell.col) * 0.03 + 's' }}
                >
                  {cell.number && <span className="cw-num" aria-hidden="true">{cell.number}</span>}
                  <input
                    ref={(input) => {
                      if (input) inputs.current.set(key, input)
                      else inputs.current.delete(key)
                    }}
                    type="text"
                    inputMode="text"
                    autoComplete="off"
                    autoCapitalize="characters"
                    spellCheck={false}
                    aria-label={
                      starts.length
                        ? starts.map((word) => word.number + ' ' + word.direction).join(' and ')
                        : 'Row ' + (cell.row + 1) + ', column ' + (cell.col + 1)
                    }
                    readOnly={paused}
                    value={letters[key] ?? ''}
                    onChange={(event) => handleChange(event, cell)}
                    onKeyDown={(event) => handleKeyDown(event, cell)}
                    onMouseDown={(event) => {
                      wasFocused.current = document.activeElement === event.currentTarget
                    }}
                    onFocus={(event) => {
                      event.currentTarget.select()
                      if (!activeRef.current?.cells.includes(cell)) activate(wordsAt(cell)[0])
                    }}
                    onClick={() => {
                      // Clicking the same square again switches between its Across and Down words.
                      const options = wordsAt(cell)
                      if (wasFocused.current && options.length > 1) {
                        activate(options.find((word) => word !== activeRef.current) ?? options[0])
                      }
                    }}
                  />
                </div>
              )
            })}
          </div>
        </div>
        {paused && (
          <button type="button" className="stage-cta cw-resume" onClick={toggleClock}>
            <Icon name="play" /> Paused. Press to continue
          </button>
        )}
        <div className="stage-actions cw-actions">
          <span className="cw-progress">{filled} / {cells.length} squares filled</span>
          <button type="button" className="stage-action" disabled={paused} onClick={check}><Icon name="check" /> Check answers</button>
          <button type="button" className="stage-action" disabled={!activeWord || solved || paused} onClick={() => reveal([activeWord])}><Icon name="wand" /> Reveal word</button>
          <button type="button" className="stage-action is-subtle" disabled={solved || paused} onClick={() => reveal(puzzle.words, true)}><Icon name="eye" /> Reveal all</button>
          <button type="button" className="stage-action is-subtle" onClick={clearAll}><Icon name="refresh" /> Clear</button>
        </div>
      </div>

      <aside className="side-panel cw-clues">
        {across.length > 0 && (
          <section>
            <h3>Across</h3>
            <ol>{across.map(clueButton)}</ol>
          </section>
        )}
        {down.length > 0 && (
          <section>
            <h3>Down</h3>
            <ol>{down.map(clueButton)}</ol>
          </section>
        )}
      </aside>
    </div>
  )
}
