import Icon from '../../components/Icon.jsx'
import { cleanWord, letterCount, listOps } from '../../lib/utils.js'
import { MAX_ENTRIES, MAX_WORD_POINTS, blankEntry, defaultScoring } from './data.js'

export default function CrosswordEditor({ content, setContent }) {
  const entries = listOps(content, setContent, 'entries', blankEntry)
  const scoring = content.scoring ?? defaultScoring()
  const setScoring = (changes) => setContent((current) => ({ ...current, scoring: { ...(current.scoring ?? defaultScoring()), ...changes } }))

  return (
    <>
    <section className="panel">
      <h2 className="panel-title">Scoring</h2>
      <p className="panel-help">Used when playing in teams. A team wins these points when it solves a word.</p>
      <div className="settings-row">
        <label className="field field-compact cw-scoring-mode">
          <span>Points</span>
          <select value={scoring.mode} onChange={(event) => setScoring({ mode: event.target.value })}>
            <option value="letter">1 point per letter</option>
            <option value="word">Same points for every word</option>
          </select>
        </label>
        {scoring.mode === 'word' && (
          <label className="field field-compact">
            <span>Points per word</span>
            <input
              type="number"
              inputMode="numeric"
              min="1"
              max={MAX_WORD_POINTS}
              value={Number.isNaN(scoring.points) ? '' : scoring.points}
              onChange={(event) => setScoring({ points: event.target.valueAsNumber })}
            />
          </label>
        )}
      </div>
      <p className="panel-help cw-scoring-example">
        {scoring.mode === 'word'
          ? `Every word is worth the same, so THUNDER and SUN both win ${Number.isNaN(scoring.points) ? '…' : scoring.points} ${scoring.points === 1 ? 'point' : 'points'}.`
          : 'Longer words are worth more: THUNDER wins 7 points, SUN wins 3.'}
      </p>
    </section>

    <section className="panel">
      <div className="panel-head">
        <h2 className="panel-title">Words &amp; clues</h2>
        <span className="count-pill">{entries.items.length} / {MAX_ENTRIES}</span>
      </div>
      <p className="panel-help">The grid is built for you. Words that share letters cross each other automatically.</p>
      <ol className="item-list">
        {entries.items.map((entry, index) => {
          const count = letterCount(cleanWord(entry.word))
          return (
            <li key={entry.id} className="item-row item-row-mw">
              <span className="item-number">{index + 1}</span>
              <label className="field">
                <span>Word</span>
                <span className="input-chip-wrap">
                  <input
                    value={entry.word}
                    placeholder="e.g. thunder"
                    autoComplete="off"
                    onChange={(event) => entries.update(entry.id, { word: event.target.value })}
                  />
                  {count > 0 && <span className="input-chip">{count}</span>}
                </span>
              </label>
              <label className="field">
                <span>Clue</span>
                <input
                  value={entry.clue}
                  placeholder="e.g. The loud noise you hear after lightning"
                  onChange={(event) => entries.update(entry.id, { clue: event.target.value })}
                />
              </label>
              <button
                type="button"
                className="icon-btn danger"
                aria-label={'Remove word ' + (index + 1)}
                disabled={entries.items.length === 1}
                onClick={() => entries.remove(entry.id)}
              >
                <Icon name="trash" />
              </button>
            </li>
          )
        })}
      </ol>
      <button type="button" className="btn btn-soft" disabled={entries.items.length >= MAX_ENTRIES} onClick={entries.add}>
        <Icon name="plus" /> Add word
      </button>
    </section>
    </>
  )
}
