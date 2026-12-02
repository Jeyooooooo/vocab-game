import { useEffect, useRef, useState } from 'react'
import Icon from './Icon.jsx'

// Emoji names come from emojibase-data (MIT licence), trimmed to what search needs.
// Loaded the first time the picker opens, so it doesn't slow down the rest of the site.
let loading = null
function loadEmoji() {
  loading ??= import('../lib/emoji.json').then(
    (module) => onlySupported(module.default),
    (error) => {
      loading = null
      throw error
    },
  )
  return loading
}

// The pictures are the computer's own emoji, and older systems lack the newest ones (Windows has no
// country flags at all). A missing emoji is drawn as a plain one-colour box or letters, so look for colour.
function drawsInColour(emoji) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 32
  const g = canvas.getContext('2d', { willReadFrequently: true })
  g.font = '24px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif'
  g.textBaseline = 'top'
  g.fillText(emoji, 0, 2)
  const { data } = g.getImageData(0, 0, 32, 32)
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] > 100 && Math.max(data[i], data[i + 1], data[i + 2]) - Math.min(data[i], data[i + 1], data[i + 2]) > 40) return true
  }
  return false
}

const isPlaceFlag = (emoji) => /^\p{Regional_Indicator}{2}$/u.test(emoji) || /[\u{E0061}-\u{E007A}]/u.test(emoji)

function onlySupported(groups) {
  const all = groups.flatMap((group) => group.emoji)
  const versions = new Map()
  // One emoji stands in for everything released in the same year.
  function versionWorks(version) {
    if (!versions.has(version)) {
      const sample = all.find((item) => item[3] === version && Array.from(item[0]).length === 1)
      versions.set(version, !sample || drawsInColour(sample[0]))
    }
    return versions.get(version)
  }
  const placeFlags = drawsInColour('🇵🇭')
  return groups.map((group) => ({
    ...group,
    emoji: group.emoji.filter(([emoji, , , version]) => (isPlaceFlag(emoji) ? placeFlags : version < 11 || versionWorks(version))),
  }))
}

function search(groups, query) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const found = groups
    .flatMap((group) => group.emoji)
    .filter(([, name, tags]) => words.every((word) => (' ' + name + ' ' + tags).toLowerCase().includes(' ' + word)))
  // Matches in the name itself come before matches in the extra search words.
  const inName = ([, name]) => words.every((word) => (' ' + name).toLowerCase().includes(' ' + word))
  return [...found.filter(inName), ...found.filter((item) => !inName(item))]
}

export default function EmojiPicker({ label, onPick, onClose }) {
  const dialogRef = useRef(null)
  const listRef = useRef(null)
  const searchRef = useRef(null)
  const [groups, setGroups] = useState(null)
  const [failed, setFailed] = useState(false)
  const [tab, setTab] = useState(0)
  const [query, setQuery] = useState('')
  const [own, setOwn] = useState('')

  useEffect(() => {
    if (!dialogRef.current.open) dialogRef.current.showModal()
    // Ready to type, except on touch screens, where the keyboard would cover the list.
    if (window.matchMedia('(pointer: fine)').matches) searchRef.current.focus()
    let current = true
    loadEmoji().then(
      (list) => current && setGroups(list),
      () => current && setFailed(true),
    )
    return () => {
      current = false
    }
  }, [])

  const searching = query.trim() !== ''
  const shown = !groups ? [] : searching ? search(groups, query) : groups[tab].emoji

  function backToTop() {
    if (listRef.current) listRef.current.scrollTop = 0
  }

  return (
    <dialog
      ref={dialogRef}
      className="emoji-picker"
      aria-label={'Choose an emoji for ' + label}
      onClose={onClose}
      onMouseDown={(event) => {
        // The dialog itself is only "hit" when pressing outside the card.
        if (event.target === event.currentTarget) dialogRef.current.close()
      }}
    >
      <div className="emoji-card">
        <div className="emoji-head">
          <h2>Choose an emoji</h2>
          <button type="button" className="icon-btn" aria-label="Close" onClick={() => dialogRef.current.close()}><Icon name="close" /></button>
        </div>

        <input
          ref={searchRef}
          type="search"
          className="emoji-input"
          value={query}
          placeholder="Search, e.g. apple, rain, happy"
          aria-label="Search emoji"
          onChange={(event) => {
            setQuery(event.target.value)
            backToTop()
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && searching && shown.length) {
              event.preventDefault()
              onPick(shown[0][0])
            }
          }}
        />

        {groups && (
          <div className="emoji-tabs" role="group" aria-label="Emoji groups">
            {groups.map((group, index) => (
              <button
                key={group.name}
                type="button"
                className={!searching && index === tab ? 'is-on' : ''}
                aria-pressed={!searching && index === tab}
                aria-label={group.name}
                title={group.name}
                onClick={() => {
                  setTab(index)
                  setQuery('')
                  backToTop()
                }}
              >
                {group.icon}
              </button>
            ))}
          </div>
        )}

        <div ref={listRef} className="emoji-list">
          {shown.map(([emoji, name]) => (
            <button key={emoji} type="button" title={name} aria-label={name} onClick={() => onPick(emoji)}>{emoji}</button>
          ))}
          {!shown.length && (
            <p>
              {failed
                ? "The emoji list couldn't load. You can still add one in the box below."
                : groups
                  ? 'No emoji found. Try another word.'
                  : 'Loading…'}
            </p>
          )}
        </div>

        <form
          className="emoji-own"
          onSubmit={(event) => {
            event.preventDefault()
            if (own.trim()) onPick(own.trim())
          }}
        >
          <label htmlFor="emoji-own">Or type your own emoji or word. On Windows, click the box and press <span><kbd>⊞ Win</kbd> + <kbd>.</kbd></span> for the Windows emoji list.</label>
          <div>
            <input id="emoji-own" className="emoji-input" value={own} autoComplete="off" onChange={(event) => setOwn(event.target.value)} />
            <button type="submit" className="btn btn-accent" disabled={!own.trim()}>Add</button>
          </div>
        </form>
      </div>
    </dialog>
  )
}
