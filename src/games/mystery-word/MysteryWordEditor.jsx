import Icon from '../../components/Icon.jsx'
import { cleanWord, letterCount, listOps } from '../../lib/utils.js'
import { MAX_WORDS, blankWord } from './data.js'

export default function MysteryWordEditor({ content, setContent }) {
  const words = listOps(content, setContent, 'words', blankWord)

  return (
    <>
      <section className="panel">
        <h2 className="panel-title">Game settings</h2>
        <div className="settings-row">
          <label className="field field-compact">
            <span>Guesses per word</span>
            <select
              value={content.maxGuesses}
              onChange={(event) => setContent((current) => ({ ...current, maxGuesses: Number(event.target.value) }))}
            >
              {[4, 5, 6, 7, 8].map((count) => <option key={count} value={count}>{count} guesses</option>)}
            </select>
          </label>
          <label className="toggle">
            <input
              type="checkbox"
              checked={content.checkDictionary}
              onChange={(event) => setContent((current) => ({ ...current, checkDictionary: event.target.checked }))}
            />
            <span className="toggle-track" aria-hidden="true" />
            <span className="toggle-text">
              <strong>Only accept real English words</strong>
              <small>Each guess is checked in an online dictionary. If the internet is down, guesses are allowed.</small>
            </span>
          </label>
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2 className="panel-title">Mystery words</h2>
          <span className="count-pill">{words.items.length} / {MAX_WORDS}</span>
        </div>
        <ol className="item-list">
          {words.items.map((item, index) => {
            const count = letterCount(cleanWord(item.word))
            return (
              <li key={item.id} className="item-row item-row-mw">
                <span className="item-number">{index + 1}</span>
                <label className="field">
                  <span>Word</span>
                  <span className="input-chip-wrap">
                    <input
                      value={item.word}
                      maxLength={14}
                      placeholder="e.g. planet"
                      autoComplete="off"
                      onChange={(event) => words.update(item.id, { word: event.target.value })}
                    />
                    {count > 0 && <span className="input-chip">{count}</span>}
                  </span>
                </label>
                <label className="field">
                  <span>Definition <em>optional</em></span>
                  <input
                    value={item.hint}
                    placeholder="e.g. A large object in space that moves around a star"
                    onChange={(event) => words.update(item.id, { hint: event.target.value })}
                  />
                </label>
                <button
                  type="button"
                  className="icon-btn danger"
                  aria-label={'Remove word ' + (index + 1)}
                  disabled={words.items.length === 1}
                  onClick={() => words.remove(item.id)}
                >
                  <Icon name="trash" />
                </button>
              </li>
            )
          })}
        </ol>
        <button type="button" className="btn btn-soft" disabled={words.items.length >= MAX_WORDS} onClick={words.add}>
          <Icon name="plus" /> Add word
        </button>
      </section>
    </>
  )
}
