// Board layouts. Each game gets its own random snakes and ladders, checked so the board is easy to read
// (nothing overlaps) and fair (about as many squares to gain as to lose).

// `climb` is how many squares the ladders add up to, and the snakes too, give or take.
// The fixed ladders and snakes are only a fallback in case no random layout passes the checks.
const sizes = {
  20: { cols: 5, rows: 4, climb: 23, ladders: { 3: 12, 7: 15, 11: 18 }, snakes: { 9: 2, 16: 8, 19: 13 } },
  30: { cols: 6, rows: 5, climb: 40, ladders: { 2: 14, 7: 16, 11: 22, 19: 28 }, snakes: { 13: 4, 21: 9, 27: 17, 29: 20 } },
  50: {
    cols: 10,
    rows: 5,
    climb: 82,
    ladders: { 3: 19, 8: 27, 15: 34, 22: 41, 36: 46 },
    snakes: { 17: 6, 25: 12, 31: 20, 39: 23, 44: 29, 49: 33 },
  },
}

// Square 1 is bottom-left and the path zig-zags upward. x and y are drawing units: a square is 100 wide.
export function squarePosition(square, board) {
  const fromBottom = Math.floor((square - 1) / board.cols)
  const step = (square - 1) % board.cols
  const col = fromBottom % 2 === 0 ? step : board.cols - 1 - step
  const row = board.rows - 1 - fromBottom
  return { col, row, x: (col + 0.5) * 100, y: (row + 0.5) * 100 }
}

// The two bends of a snake's body, used both to draw it and to check what it would cover.
export function snakeBends(from, to) {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const length = Math.hypot(dx, dy)
  const px = -dy / length
  const py = dx / length
  const wiggle = Math.min(70, length * 0.28)
  return [
    { x: from.x + dx * 0.3 + px * wiggle, y: from.y + dy * 0.3 + py * wiggle },
    { x: from.x + dx * 0.7 - px * wiggle, y: from.y + dy * 0.7 - py * wiggle },
  ]
}

const POINTS = 16

// Points along the drawn shape, each with how far the drawing reaches around it.
function outline(kind, from, to) {
  const [a, b] = kind === 'snake' ? snakeBends(from, to) : []
  return Array.from({ length: POINTS + 1 }, (_, i) => {
    const t = i / POINTS
    if (kind === 'ladder') return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t, reach: 22 }
    const s = 1 - t
    const at = (axis) => s ** 3 * from[axis] + 3 * s * s * t * a[axis] + 3 * s * t * t * b[axis] + t ** 3 * to[axis]
    return { x: at('x'), y: at('y'), reach: i === 0 ? 20 : 12 }
  })
}

const touches = (one, other) =>
  one.some((p) => other.some((q) => (p.x - q.x) ** 2 + (p.y - q.y) ** 2 < (p.reach + q.reach + 4) ** 2))

// Every snake or ladder that could go on this board on its own.
function possiblePieces(kind, board) {
  const size = board.cols * board.rows
  const finish = [{ ...squarePosition(size, board), reach: 45 }]
  const longest = Math.ceil(size * 0.45)
  const pieces = []
  for (let low = 2; low < size - 1; low++) {
    for (let high = low + 3; high < size && high - low <= longest; high++) {
      if (kind === 'ladder' && high > size - 2) continue
      const [from, to] = kind === 'ladder' ? [low, high] : [high, low]
      const a = squarePosition(from, board)
      const b = squarePosition(to, board)
      if (a.row === b.row) continue
      const points = outline(kind, a, b)
      const inside = points.every((p) => p.x > 14 && p.y > 14 && p.x < board.cols * 100 - 14 && p.y < board.rows * 100 - 14)
      if (inside && !touches(points, finish)) pieces.push({ kind, from, to, squares: high - low, points })
    }
  }
  return pieces
}

const cache = new Map()

function choices(size) {
  if (!cache.has(size)) cache.set(size, { ladder: possiblePieces('ladder', sizes[size]), snake: possiblePieces('snake', sizes[size]) })
  return cache.get(size)
}

function fits(piece, placed) {
  return placed.every(
    (other) =>
      // Separate squares, so a move never sends a team on two rides in a row.
      ![other.from, other.to].some((square) => square === piece.from || square === piece.to) &&
      // Not two snake heads (or two ladder feet) side by side.
      !(other.kind === piece.kind && Math.abs(other.from - piece.from) < 2) &&
      !touches(piece.points, other.points),
  )
}

function isFair(placed, board) {
  const size = board.cols * board.rows
  const total = (kind) => placed.filter((piece) => piece.kind === kind).reduce((sum, piece) => sum + piece.squares, 0)
  const up = total('ladder')
  const down = total('snake')
  const near = (value) => value >= board.climb * 0.75 && value <= board.climb * 1.25
  // One or two snakes in the last row keep the ending exciting without making it impossible.
  const lastRow = placed.filter((piece) => piece.kind === 'snake' && piece.from > size - board.cols).length
  return near(up) && near(down) && Math.abs(up - down) <= board.climb * 0.2 && lastRow >= 1 && lastRow <= 2
}

// Trying pieces at random is far quicker than listing every one that fits.
function findPiece(pieces, placed) {
  for (let tries = 0; tries < 40; tries++) {
    const piece = pieces[Math.floor(Math.random() * pieces.length)]
    if (fits(piece, placed)) return piece
  }
  return null
}

export function randomBoard(boardSize) {
  const size = sizes[boardSize] ? boardSize : 30
  const { cols, rows, climb, ladders, snakes } = sizes[size]
  const board = { cols, rows, climb }
  const options = choices(size)
  const wanted = [...Object.keys(snakes).map(() => 'snake'), ...Object.keys(ladders).map(() => 'ladder')]

  for (let attempt = 0; attempt < 3000; attempt++) {
    const placed = []
    for (const kind of wanted) {
      const piece = findPiece(options[kind], placed)
      if (!piece) break
      placed.push(piece)
    }
    if (placed.length < wanted.length || !isFair(placed, board)) continue
    const pick = (kind) => Object.fromEntries(placed.filter((piece) => piece.kind === kind).map((piece) => [piece.from, piece.to]))
    return { cols, rows, ladders: pick('ladder'), snakes: pick('snake') }
  }
  return { cols, rows, ladders, snakes }
}
