const crosswordTiles = [
  { col: 2, row: 0, number: 1, letter: 'C' },
  { col: 2, row: 1, letter: 'L' },
  { col: 1, row: 2, number: 2, letter: 'P', accent: true },
  { col: 2, row: 2, letter: 'A', accent: true },
  { col: 3, row: 2, letter: 'I', accent: true },
  { col: 4, row: 2, letter: 'R', accent: true },
  { col: 5, row: 2, letter: 'S', accent: true },
  { col: 2, row: 3, letter: 'S' },
  { col: 2, row: 4, letter: 'S' },
]

export default function CrosswordArt() {
  return (
    <svg viewBox="0 0 352 232" aria-hidden="true" focusable="false">
      <path d="M48 63v18m-9-9h18M298 166v22m-11-11h22M284 36v12m-6-6h12" fill="none" stroke="var(--art-spark)" strokeWidth="2" strokeLinecap="round" />
      <circle cx="76" cy="167" r="4" fill="var(--art-spark)" />
      <circle cx="312" cy="98" r="3" fill="var(--art-spark)" />
      <g transform="translate(48 19) rotate(-9 132 101)">
        {crosswordTiles.map(({ col, row, number, letter, accent }) => (
          <g key={letter + col + row} transform={'translate(' + col * 41 + ' ' + row * 41 + ')'}>
            <rect x="2" y="4" width="37" height="37" rx="6" fill="var(--art-shadow)" />
            <rect width="37" height="37" rx="6" fill={accent ? 'var(--art-accent)' : 'var(--art-paper)'} />
            {number && <text x="5" y="10" fontSize="7" fontWeight="750" fill="var(--art-ink)">{number}</text>}
            <text x="18.5" y="26" textAnchor="middle" fontSize="20" fontWeight="800" fill="var(--art-ink)">{letter}</text>
          </g>
        ))}
      </g>
    </svg>
  )
}
