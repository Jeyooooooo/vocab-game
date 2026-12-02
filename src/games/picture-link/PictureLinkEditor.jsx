import { useState } from 'react'
import EmojiPicker from '../../components/EmojiPicker.jsx'
import Icon from '../../components/Icon.jsx'
import PictureView from '../../components/PictureView.jsx'
import { imageFileToDataUrl } from '../../lib/image.js'
import { toast } from '../../lib/toast.js'
import { cleanWord, letterCount, listOps } from '../../lib/utils.js'
import { MAX_PUZZLES, blankPuzzle } from './data.js'

function PictureSlot({ picture, label, onChange }) {
  // null, 'emoji' (the pop-up) or 'link' (the address box)
  const [adding, setAdding] = useState(null)
  const [link, setLink] = useState('')

  async function upload(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      onChange({ type: 'image', src: await imageFileToDataUrl(file) })
    } catch (problem) {
      toast(`${label}: ${problem.message}`, { tone: 'error' })
    }
  }

  function addLink() {
    const src = link.trim()
    if (!/^https?:\/\/\S+$/i.test(src)) {
      toast(`${label}: paste the picture's full link, starting with https://`, { tone: 'error' })
      return
    }
    onChange({ type: 'image', src })
    closeLink()
  }

  function closeLink() {
    setLink('')
    setAdding(null)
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

  if (adding === 'link') {
    return (
      <div className="pic-slot is-typing">
        <input
          autoFocus
          type="url"
          value={link}
          aria-label={label + ': image link'}
          placeholder="https://…"
          onChange={(event) => setLink(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              addLink()
            }
            if (event.key === 'Escape') closeLink()
          }}
        />
        <div className="pic-typing-actions">
          <button type="button" className="btn btn-small btn-accent" onClick={addLink}>Add</button>
          <button type="button" className="btn btn-small btn-ghost" onClick={closeLink}>Cancel</button>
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
      <button type="button" className="pic-action" onClick={() => setAdding('emoji')}>
        <span aria-hidden="true">😀</span> Emoji
      </button>
      <button type="button" className="pic-action" onClick={() => setAdding('link')}>
        <Icon name="link" size={18} /> Link
      </button>
      {adding === 'emoji' && (
        <EmojiPicker
          label={label}
          onClose={() => setAdding(null)}
          onPick={(value) => {
            onChange({ type: 'text', value })
            setAdding(null)
          }}
        />
      )}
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
                  <span>Note <em>optional · shown with the answer</em></span>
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
