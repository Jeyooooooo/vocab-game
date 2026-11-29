import { useMemo, useRef, useState } from 'react'
import Confetti from '../../components/Confetti.jsx'
import Icon from '../../components/Icon.jsx'
import { sfx } from '../../lib/sound.js'
import { cleanWord } from '../../lib/utils.js'
import { cellKey, generateCrossword } from './crosswordGrid.js'

const arrows = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }

export default function CrosswordStage({ content }) {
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

  const keyOf = (cell) => cellKey(cell.row, cell.col)
  const filled = cells.filter((cell) => letters[keyOf(cell)]).length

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

  function update(nextLetters, nextMarks = marks, celebrate = true) {
    setLetters(nextLetters)
    setMarks(nextMarks)
    if (!solved && cells.every((cell) => nextLetters[keyOf(cell)] === cell.letter)) {
      setSolved(true)
      if (celebrate) {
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
    const locked = marks[key] === 'revealed' || solved
    if (event.ctrlKey || event.metaKey || event.altKey) return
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
        if (previous && marks[keyOf(previous)] !== 'revealed' && !solved) writeLetter(previous, '')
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
    if (marks[keyOf(cell)] === 'revealed' || solved) return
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
    update(nextLetters, nextMarks, !all)
  }

  function clearAll() {
    setLetters({})
    setMarks({})
    setSolved(false)
    setGaveUp(false)
  }

  function clueButton(word) {
    const done = word.cells.every((cell) => letters[keyOf(cell)])
    return (
      <li key={word.id}>
        <button
          type="button"
          className={'cw-clue' + (word === activeWord ? ' is-active' : '') + (done ? ' is-done' : '')}
          onClick={() => chooseWord(word)}
        >
          <span className="cw-clue-num">{word.number}</span>
          <span>{word.definition}</span>
        </button>
      </li>
    )
  }

  return (
    <div className="cw">
      <Confetti burst={burst} />
      <div className="cw-main">
        <div className="cw-banner" aria-live="polite">
          {gaveUp ? (
            <><span className="cw-banner-tag"><Icon name="eye" /> Revealed</span><span>Here are all the answers.</span></>
          ) : solved ? (
            <><span className="cw-banner-tag is-solved"><Icon name="trophy" /> Solved</span><span>Brilliant work, everyone!</span></>
          ) : activeWord ? (
            <><span className="cw-banner-tag">{activeWord.number} {activeWord.direction}</span><span>{activeWord.definition}</span></>
          ) : (
            <span>Select a clue to start.</span>
          )}
        </div>
        {puzzle.groupCount > 1 && (
          <p className="cw-note">Some words couldn't cross the others, so they appear in separate groups.</p>
        )}
        <div className="cw-grid-wrap">
          <div className="cw-grid" style={{ '--cols': puzzle.width, '--rows': puzzle.height }} aria-label="Crossword grid">
            {cells.map((cell) => {
              const key = keyOf(cell)
              const starts = puzzle.words.filter((word) => word.cells[0] === cell)
              const mark = marks[key]
              return (
                <div
                  key={key}
                  className={'cw-cell' + (activeWord?.cells.includes(cell) ? ' is-active' : '') + (mark ? ' is-' + mark : '') + (solved && !gaveUp ? ' is-solved' : '')}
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
        <div className="stage-actions cw-actions">
          <span className="cw-progress">{filled} / {cells.length} squares filled</span>
          <button type="button" className="stage-action" onClick={check}><Icon name="check" /> Check answers</button>
          <button type="button" className="stage-action" disabled={!activeWord || solved} onClick={() => reveal([activeWord])}><Icon name="wand" /> Reveal word</button>
          <button type="button" className="stage-action is-subtle" disabled={solved} onClick={() => reveal(puzzle.words, true)}><Icon name="eye" /> Reveal all</button>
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
