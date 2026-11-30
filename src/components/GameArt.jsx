// Small illustrations for each game card.
const crosswordTiles = [
  ['W', 0, 0], ['O', 0, 1], ['R', 0, 2], ['D', 0, 3], ['S', 0, 4],
  ['P', 1, 4], ['E', 2, 4], ['L', 3, 4], ['L', 4, 4],
  ['N', 1, 1], ['E', 2, 1],
]

function SnakesArt() {
  return (
    <svg viewBox="0 0 250 200" className="art-sl">
      {Array.from({ length: 20 }, (_, i) => (
        <rect key={i} x={(i % 5) * 50 + 2} y={Math.floor(i / 5) * 50 + 2} width="46" height="46" rx="9" className={(i + Math.floor(i / 5)) % 2 ? 'cell-a' : 'cell-b'} />
      ))}
      <g className="art-ladder">
        <path d="M58 180 108 30M88 188 138 38" />
        {[0.15, 0.32, 0.5, 0.68, 0.85].map((t) => (
          <path key={t} d={`M${58 + 50 * t + 1} ${180 - 150 * t} l30 8`} />
        ))}
      </g>
      <path className="art-snake" d="M200 40 C 250 80, 150 110, 190 170" pathLength="1" />
      <g className="art-snake-head">
        <circle cx="200" cy="40" r="12" fill="#ff5f6d" />
        <circle cx="196" cy="36" r="2.5" fill="#fff" />
        <circle cx="205" cy="37" r="2.5" fill="#fff" />
      </g>
      <circle className="art-token" cx="73" cy="168" r="11" />
    </svg>
  )
}

export default function GameArt({ id }) {
  if (id === 'mystery-word') {
    const tiles = [['W', 'correct'], ['O', 'absent'], ['R', 'present'], ['D', 'correct'], ['S', 'absent']]
    return (
      <div className="art art-mw" aria-hidden="true">
        <div className="art-mw-row">
          {tiles.map(([letter, mark], index) => (
            <span key={index} className={'is-' + mark} style={{ '--i': index }}>{letter}</span>
          ))}
        </div>
        <div className="art-mw-row is-empty">
          {tiles.map((_, index) => <span key={index} />)}
        </div>
      </div>
    )
  }
  if (id === 'picture-link') {
    return (
      <div className="art art-pl" aria-hidden="true">
        <div className="art-pl-grid">
          {['🍎', '🍌', '🍇', '🍓'].map((emoji, index) => <span key={emoji} style={{ '--i': index }}>{emoji}</span>)}
        </div>
        <div className="art-pl-word">
          {Array.from('FRUIT').map((letter, index) => <span key={index} style={{ '--i': index }}>{letter}</span>)}
        </div>
      </div>
    )
  }
  if (id === 'quiz-board') {
    return (
      <div className="art art-qb" aria-hidden="true">
        {['Words', 'Verbs', 'Spell'].map((name) => <span key={name} className="art-qb-head">{name}</span>)}
        {[100, 200, 300].flatMap((points, row) =>
          [0, 1, 2].map((col) => (
            <span key={row + '-' + col} className={row === 1 && col === 1 ? 'is-open' : ''} style={{ '--i': row * 3 + col }}>
              {row === 1 && col === 1 ? '?' : points}
            </span>
          )),
        )}
      </div>
    )
  }
  if (id === 'snakes-ladders') {
    return <div className="art art-sl-wrap" aria-hidden="true"><SnakesArt /></div>
  }
  return (
    <div className="art art-cw" aria-hidden="true">
      {crosswordTiles.map(([letter, row, col], index) => (
        <span key={row + '-' + col} className={row === 0 ? 'is-hot' : ''} style={{ gridRow: row + 1, gridColumn: col + 1, '--i': index }}>{letter}</span>
      ))}
    </div>
  )
}
