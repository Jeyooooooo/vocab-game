import { useState } from 'react'
import Icon from '../../components/Icon.jsx'
import PictureView from '../../components/PictureView.jsx'
import { imageFileToDataUrl } from '../../lib/image.js'
import { cleanWord, letterCount, listOps } from '../../lib/utils.js'
import { MAX_PUZZLES, blankPuzzle } from './data.js'

function PictureSlot({ picture, label, onChange }) {
  const [typing, setTyping] = useState(false)
  const [text, setText] = useState('')
  const [error, setError] = useState('')

  async function upload(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      onChange({ type: 'image', src: await imageFileToDataUrl(file) })
      setError('')
    } catch (problem) {
      setError(problem.message)
    }
  }

  function commit() {
    const value = text.trim()
    if (value) onChange(/^https?:\/\//i.test(value) ? { type: 'image', src: value } : { type: 'text', value })
    setText('')
    setTyping(false)
  }

  if (picture) {
    return (
      <div className="pic-slot is-filled">
        <PictureView picture={picture} />
        <button type="button" className="pic-remove" aria-label={'Remove ' + label} onClick={() => onChange(null)}>
          <Icon name="close" size={16} strokeWidth={2.6} />
        </button>
      </div>
    )
  }

  if (typing) {
    return (
      <div className="pic-slot is-typing">
        <input
          autoFocus
          value={text}
          aria-label={label + ': emoji, word, or image link'}
          placeholder="🍎 or a link"
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              commit()
            }
            if (event.key === 'Escape') setTyping(false)
          }}
        />
        <div className="pic-typing-actions">
          <button type="button" className="btn btn-small btn-accent" onClick={commit}>Add</button>
          <button type="button" className="btn btn-small btn-ghost" onClick={() => setTyping(false)}>Cancel</button>
        </div>
      </div>
    )
  }

  return (
    <div className="pic-slot is-empty">
      <span className="pic-slot-label">{label}</span>
      <label className="pic-action">
        <Icon name="upload" size={18} /> Upload
        <input type="file" accept="image/*" className="sr-only" onChange={upload} />
      </label>
      <button type="button" className="pic-action" onClick={() => setTyping(true)}>
        <span aria-hidden="true">😀</span> Emoji / link
      </button>
      {error && <small className="form-error">{error}</small>}
    </div>
  )
}

export default function PictureLinkEditor({ content, setContent }) {
  const puzzles = listOps(content, setContent, 'puzzles', blankPuzzle)

  return (
    <section className="panel">
      <div className="panel-head">
        <h2 className="panel-title">Puzzles</h2>
        <span className="count-pill">{puzzles.items.length} / {MAX_PUZZLES}</span>
      </div>
      <p className="panel-help">
        Give 4 pictures that all link to one word. Upload your own images, paste an image link, or use emoji.
      </p>
      <ol className="item-list">
        {puzzles.items.map((puzzle, index) => {
          const count = letterCount(cleanWord(puzzle.answer))
          return (
            <li key={puzzle.id} className="item-card">
              <div className="item-card-head">
                <span className="item-number">{index + 1}</span>
                <h3>Puzzle {index + 1}</h3>
                <button
                  type="button"
                  className="icon-btn danger"
                  aria-label={'Remove puzzle ' + (index + 1)}
                  disabled={puzzles.items.length === 1}
                  onClick={() => puzzles.remove(puzzle.id)}
                >
                  <Icon name="trash" />
                </button>
              </div>
              <div className="pic-slots">
                {puzzle.pictures.map((picture, slot) => (
                  <PictureSlot
                    key={slot}
                    picture={picture}
                    label={'Picture ' + (slot + 1)}
                    onChange={(value) =>
                      setContent((current) => ({
                        ...current,
                        puzzles: current.puzzles.map((item) =>
                          item.id === puzzle.id
                            ? { ...item, pictures: item.pictures.map((old, i) => (i === slot ? value : old)) }
                            : item,
                        ),
                      }))
                    }
                  />
                ))}
              </div>
              <div className="item-fields">
                <label className="field">
                  <span>Answer</span>
                  <span className="input-chip-wrap">
                    <input
                      value={puzzle.answer}
                      maxLength={16}
                      placeholder="e.g. cold"
                      autoComplete="off"
                      onChange={(event) => puzzles.update(puzzle.id, { answer: event.target.value })}
                    />
                    {count > 0 && <span className="input-chip">{count}</span>}
                  </span>
                </label>
                <label className="field">
                  <span>Hint <em>optional</em></span>
                  <input
                    value={puzzle.hint}
                    placeholder="e.g. The opposite of hot"
                    onChange={(event) => puzzles.update(puzzle.id, { hint: event.target.value })}
                  />
                </label>
              </div>
            </li>
          )
        })}
      </ol>
      <button type="button" className="btn btn-soft" disabled={puzzles.items.length >= MAX_PUZZLES} onClick={puzzles.add}>
        <Icon name="plus" /> Add puzzle
      </button>
    </section>
  )
}
