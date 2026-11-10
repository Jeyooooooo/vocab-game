import { useEffect, useRef, useState } from 'react'
import { cellKey, generateCrossword, gradeCrossword } from './crosswordGrid.js'

const maxEntries = 16
const maxLetters = 24
const panel = 'mt-6 rounded-[18px] border border-[#e6e0ee] bg-white p-[clamp(16px,3vw,28px)]'
const previewPanel = 'rounded-xl border border-[#e6e0ee] bg-[#f8f7fb] p-4'
const secondaryButton = 'min-h-11 rounded-[9px] bg-[#f0eaf9] px-3.5 text-sm font-[750] text-[#4f3480] hover:bg-[#e3d6f4]'
const backLink = 'mb-6 inline-block text-sm font-[750] text-[#6543a7] hover:underline'
const mutedText = 'leading-[1.55] text-[#625a73]'
const errorText = 'mt-3 text-[#972543]'
const entryColumns = 'grid-cols-[minmax(0,1fr)_minmax(0,2fr)_44px] items-end gap-3.5'
const entryLabel = 'mb-[5px] block text-[13px] text-[#625a73]'
const entryInput = 'min-h-11 w-full rounded-[9px] border border-[#d9d0e6] px-3 placeholder:text-[#706981]'

function CrosswordPreview({ puzzle }) {
  const previewRef = useRef(null)
  const headingRef = useRef(null)
  const scoreRef = useRef(null)
  const inputs = useRef(new Map())
  const [activeWord, setActiveWord] = useState(null)
  const [clueWord, setClueWord] = useState(null)
  const [letters, setLetters] = useState({})
  const [results, setResults] = useState(null)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [fullscreenError, setFullscreenError] = useState('')

  useEffect(() => {
    headingRef.current.focus()
    function syncFullscreen() {
      setIsFullscreen(document.fullscreenElement === previewRef.current)
    }

    document.addEventListener('fullscreenchange', syncFullscreen)
    return () => document.removeEventListener('fullscreenchange', syncFullscreen)
  }, [])

  useEffect(() => {
    if (results) scoreRef.current.focus()
  }, [results])

  async function toggleFullscreen() {
    const preview = previewRef.current
    setFullscreenError('')

    try {
      if (document.fullscreenElement === preview) {
        await document.exitFullscreen()
      } else if (document.fullscreenEnabled && preview.requestFullscreen) {
        await preview.requestFullscreen()
      } else {
        setFullscreenError('Fullscreen is unavailable in this browser window.')
      }
    } catch {
      setFullscreenError('Could not switch fullscreen mode. Try again.')
    }
  }

  function wordsStartingAt(cell) {
    return puzzle.words.filter((word) => word.cells[0] === cell)
  }

  function selectWord(cell, revealClue = false) {
    const startingWords = wordsStartingAt(cell)
    const options = startingWords.length
      ? startingWords
      : puzzle.words.filter((word) => word.cells.includes(cell))
    const word = options.includes(activeWord) ? activeWord : options[0]
    setActiveWord(word)
    if (revealClue && startingWords.length) setClueWord(word)
  }

  function moveAlongWord(cell, distance) {
    if (!activeWord) return
    const index = activeWord.cells.indexOf(cell)
    const next = activeWord.cells[index + distance]
    if (index >= 0 && next) inputs.current.get(cellKey(next.row, next.col))?.focus()
  }

  function handleKeyDown(event, cell) {
    if (event.key === 'Enter' && cell.number) {
      selectWord(cell, true)
      return
    }
    if (event.key === 'Backspace' && !event.currentTarget.value) {
      moveAlongWord(cell, -1)
      return
    }
    const offsets = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
    }
    const offset = offsets[event.key]
    if (!offset) return
    const nextInput = inputs.current.get(cellKey(cell.row + offset[0], cell.col + offset[1]))
    if (nextInput) {
      event.preventDefault()
      nextInput.focus()
    }
  }

  function updateLetter(event, cell) {
    const typed = Array.from(event.target.value.normalize('NFC').toUpperCase())
      .filter((letter) => /\p{L}/u.test(letter))
    const letter = typed.at(-1) ?? ''
    const key = cellKey(cell.row, cell.col)
    if (letter !== (letters[key] ?? '')) {
      setLetters((current) => ({ ...current, [key]: letter }))
      setResults(null)
    }
    if (letter) moveAlongWord(cell, 1)
  }

  const sharedStart = clueWord ? wordsStartingAt(clueWord.cells[0]) : []
  const complete = Array.from(puzzle.cells.keys()).every((key) => Boolean(letters[key]))
  const score = results?.filter((word) => word.correct).length
  const fullscreenLabel = isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'

  return (
    <section
      ref={previewRef}
      className={`${panel} [&:fullscreen]:m-0 [&:fullscreen]:overflow-auto [&:fullscreen]:rounded-none [&:fullscreen]:border-0 [&:fullscreen]:[--square-max:64px] [&:fullscreen]:[--square-text:clamp(20px,2vw,28px)]`}
      aria-labelledby="crossword-preview-heading"
    >
      <div className="flex flex-wrap items-start justify-between gap-x-5 gap-y-3">
        <div>
          <h2 ref={headingRef} id="crossword-preview-heading" tabIndex={-1} className="mb-1 text-[26px] font-extrabold tracking-[-.035em]">Crossword preview</h2>
          <p className={mutedText}>Select a numbered square to see its definition, then type a letter in each square.</p>
        </div>
        <button
          type="button"
          className={`${secondaryButton} grid aspect-square place-items-center`}
          aria-label={fullscreenLabel}
          title={fullscreenLabel}
          onClick={toggleFullscreen}
        >
          <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d={isFullscreen
              ? 'M9 3v6H3m12-6v6h6M3 15h6v6m12-6h-6v6'
              : 'M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6'} />
          </svg>
        </button>
      </div>
      {fullscreenError && <p className={errorText} role="status">{fullscreenError}</p>}
      {puzzle.groupCount > 1 && (
        <p className="mt-3 rounded-[9px] bg-[#f4eefb] px-3.5 py-2.5 text-sm text-[#544368]">Some words could not cross in this layout, so they appear in separate groups.</p>
      )}
      <div className={`mt-4 grid items-start gap-4 ${clueWord ? 'grid-cols-[minmax(0,1fr)_minmax(220px,28%)] [@media(max-width:720px)]:grid-cols-1' : 'grid-cols-1'}`}>
        <div className={`${previewPanel} overflow-auto`}>
          <div
            className="grid w-max auto-rows-(--square-size) grid-cols-[repeat(var(--columns),var(--square-size))] gap-0.5 [--square-size:clamp(36px,4vw,var(--square-max,48px))]"
            style={{ '--columns': puzzle.width }}
            aria-label="Crossword squares"
          >
            {Array.from(puzzle.cells.values())
              .sort((first, second) => first.row - second.row || first.col - second.col)
              .map((cell) => {
                const key = cellKey(cell.row, cell.col)
                const starts = wordsStartingAt(cell)
                return (
                  <div
                    key={key}
                    className={`relative rounded-[5px] inset-ring-1 inset-ring-[#b3a7c8] ${activeWord?.cells.includes(cell) ? 'bg-[#ece2fb]' : 'bg-white'}`}
                    style={{ gridRow: cell.row + 1, gridColumn: cell.col + 1 }}
                  >
                    {cell.number && <span className="pointer-events-none absolute top-[3px] left-1 text-[10px] leading-none font-[750]" aria-hidden="true">{cell.number}</span>}
                    <input
                      ref={(input) => {
                        if (input) inputs.current.set(key, input)
                        else inputs.current.delete(key)
                      }}
                      type="text"
                      className="size-full rounded-[inherit] text-center text-[length:var(--square-text,20px)] font-[750] uppercase focus:outline-2! focus:-outline-offset-2! focus:outline-[#7756d8]!"
                      autoComplete="off"
                      autoCapitalize="characters"
                      spellCheck={false}
                      aria-label={starts.length
                        ? starts.map((word) => word.number + ' ' + word.direction).join(' and ')
                        : 'Row ' + (cell.row + 1) + ', column ' + (cell.col + 1)}
                      value={letters[key] ?? ''}
                      onChange={(event) => updateLetter(event, cell)}
                      onFocus={(event) => {
                        event.currentTarget.select()
                        if (!activeWord?.cells.includes(cell)) selectWord(cell)
                      }}
                      onClick={() => selectWord(cell, true)}
                      onKeyDown={(event) => handleKeyDown(event, cell)}
                    />
                  </div>
                )
              })}
          </div>
        </div>
        {clueWord && (
          <aside
            className={`${previewPanel} wrap-anywhere [@media(max-width:720px)]:row-start-1 motion-safe:transition-[opacity,translate] motion-safe:duration-300 motion-safe:starting:translate-y-2 motion-safe:starting:opacity-0`}
            aria-labelledby="crossword-clue-heading"
          >
            <p className="template-category">Definition</p>
            <div aria-live="polite">
              <h3 id="crossword-clue-heading" className="my-[5px] text-[19px] font-extrabold">
                {clueWord.number} {clueWord.direction}
              </h3>
              <p>{clueWord.definition}</p>
            </div>
            {sharedStart.length > 1 && (
              <div className="mt-[18px] flex flex-wrap gap-2.5" aria-label="Clues for this square" role="group">
                {sharedStart.map((word) => (
                  <button
                    key={word.id}
                    type="button"
                    className={`${secondaryButton} aria-pressed:bg-[#e3d6f4]`}
                    aria-pressed={word === clueWord}
                    onClick={() => {
                      setActiveWord(word)
                      setClueWord(word)
                    }}
                  >
                    {word.number} {word.direction}
                  </button>
                ))}
              </div>
            )}
          </aside>
        )}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          className="min-h-11 rounded-[9px] bg-[#34265b] px-3.5 text-sm font-[750] text-white enabled:hover:bg-[#493578] disabled:cursor-default! disabled:bg-zinc-200 disabled:text-zinc-600"
          disabled={!complete}
          onClick={() => setResults(gradeCrossword(puzzle.words, letters))}
        >
          Submit
        </button>
        {!complete && <p className={mutedText}>Fill every square to submit.</p>}
      </div>
      {results && (
        <section className={`${previewPanel} mt-4`} aria-labelledby="crossword-score">
          <h3 ref={scoreRef} id="crossword-score" tabIndex={-1} className="text-lg font-extrabold">
            Score: {score} / {results.length} words correct
          </h3>
          <ul className="mt-2 flex flex-wrap gap-2">
            {results.map((word) => (
              <li key={word.id} className={`rounded-md px-2.5 py-1 text-sm font-semibold ${word.correct ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900'}`}>
                {word.number} {word.direction} · {word.correct ? 'Correct' : 'Incorrect'}
              </li>
            ))}
          </ul>
        </section>
      )}
    </section>
  )
}

export default function CrosswordEditor() {
  const nextId = useRef(1)
  const [entries, setEntries] = useState([{ id: 0, word: '', definition: '' }])
  const [preview, setPreview] = useState(null)
  const [error, setError] = useState('')

  function updateEntry(id, field, value) {
    setEntries((current) => current.map((entry) => entry.id === id ? { ...entry, [field]: value } : entry))
    setError('')
  }

  function addEntry() {
    const id = nextId.current++
    setEntries((current) => [...current, { id, word: '', definition: '' }])
  }

  function removeEntry(id) {
    setEntries((current) => current.filter((entry) => entry.id !== id))
    setError('')
  }

  function handlePreview(event) {
    event.preventDefault()
    const normalized = entries.map((entry) => ({
      ...entry,
      word: entry.word.normalize('NFC').toUpperCase().replace(/[\s'’-]/gu, ''),
      definition: entry.definition.trim(),
    }))
    const seen = new Set()
    for (const [index, entry] of normalized.entries()) {
      const length = Array.from(entry.word).length
      if (length < 2 || length > maxLetters || !/^\p{L}+$/u.test(entry.word)) {
        setError('Word ' + (index + 1) + ' needs 2–' + maxLetters + ' letters. Spaces, hyphens, and apostrophes are skipped in the grid.')
        return
      }
      if (!entry.definition) {
        setError('Enter a definition for word ' + (index + 1) + '.')
        return
      }
      if (seen.has(entry.word)) {
        setError('Word ' + (index + 1) + ' duplicates an earlier answer. Enter each answer once.')
        return
      }
      seen.add(entry.word)
    }
    setError('')
    setPreview(generateCrossword(normalized))
  }

  if (preview) {
    return (
      <main className="dashboard max-w-[1200px]">
        <button type="button" className={backLink} onClick={() => setPreview(null)}>← Edit entries</button>
        <CrosswordPreview puzzle={preview} />
      </main>
    )
  }

  return (
    <main className="dashboard max-w-[1200px]">
      <a className={backLink} href="/#templates">← Game templates</a>
      <header>
        <h1 className="my-1.5 text-[length:clamp(2rem,5vw,3.25rem)] leading-[1.1] font-extrabold tracking-[-.055em]">Create a crossword</h1>
        <p className={mutedText}>Add words from your lesson and a definition for each one. Preview arranges them into a numbered grid.</p>
      </header>

      <form className={panel} onSubmit={handlePreview}>
        <div className={`grid ${entryColumns} font-[750] [@media(max-width:720px)]:hidden`} aria-hidden="true">
          <span>Words</span>
          <span>Definitions</span>
        </div>
        {entries.map((entry, index) => (
          <div className={`mt-3 grid ${entryColumns} [@media(max-width:720px)]:grid-cols-[minmax(0,1fr)_44px] [@media(max-width:720px)]:gap-x-2.5 [@media(max-width:720px)]:gap-y-2`} key={entry.id}>
            <label className="block min-w-0 [@media(max-width:720px)]:col-start-1">
              <input
                type="text"
                className={entryInput}
                value={entry.word}
                onChange={(event) => updateEntry(entry.id, 'word', event.target.value)}
                placeholder="e.g. Photosynthesis"
                required
              />
            </label>
            <label className="block min-w-0 [@media(max-width:720px)]:col-start-1">
              <input
                type="text"
                className={entryInput}
                value={entry.definition}
                onChange={(event) => updateEntry(entry.id, 'definition', event.target.value)}
                placeholder="e.g. How plants use sunlight to make food"
                required
              />
            </label>
            <button
              type="button"
              className="min-h-11 rounded-[9px] bg-[#f0eaf9] text-[22px] font-[750] text-[#4f3480] hover:bg-[#e3d6f4] disabled:cursor-default! disabled:opacity-[.48] [@media(max-width:720px)]:col-start-2 [@media(max-width:720px)]:row-start-2"
              disabled={entries.length === 1}
              aria-label={'Remove word and definition ' + (index + 1)}
              onClick={() => removeEntry(entry.id)}
            >×</button>
          </div>
        ))}
        {error && <p className={errorText} role="alert">{error}</p>}
        <div className="mt-[18px] flex flex-wrap gap-2.5">
          <button type="button" className={`${secondaryButton} disabled:cursor-default! disabled:opacity-[.48]`} disabled={entries.length >= maxEntries} onClick={addEntry}>
            + Add word
          </button>
          <button type="submit" className="min-h-11 rounded-[9px] bg-[#34265b] px-3.5 text-sm font-[750] text-white hover:bg-[#493578]">Preview</button>
        </div>
      </form>

    </main>
  )
}
