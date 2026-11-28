const directions = {
  across: { row: 0, col: 1 },
  down: { row: 1, col: 0 },
}

export function cellKey(row, col) {
  return row + ',' + col
}

export function gradeCrossword(words, letters) {
  return words.map((word) => ({
    id: word.id,
    number: word.number,
    direction: word.direction,
    correct: word.cells.every((cell) => letters[cellKey(cell.row, cell.col)] === cell.letter),
  }))
}

function placeWord(board, entry, row, col, direction) {
  const step = directions[direction]
  const cells = entry.letters.map((letter, index) => {
    const cellRow = row + index * step.row
    const cellCol = col + index * step.col
    const key = cellKey(cellRow, cellCol)
    const cell = board.get(key) ?? { row: cellRow, col: cellCol, letter, directions: new Set() }
    cell.directions.add(direction)
    board.set(key, cell)
    return cell
  })
  return { id: entry.id, definition: entry.definition, direction, cells }
}

function countCrossings(board, letters, row, col, direction) {
  const step = directions[direction]
  const endRow = row + letters.length * step.row
  const endCol = col + letters.length * step.col
  if (board.has(cellKey(row - step.row, col - step.col)) || board.has(cellKey(endRow, endCol))) {
    return 0
  }

  let crossings = 0
  for (const [index, letter] of letters.entries()) {
    const cellRow = row + index * step.row
    const cellCol = col + index * step.col
    const existing = board.get(cellKey(cellRow, cellCol))
    if (existing) {
      if (existing.letter !== letter || existing.directions.has(direction)) return 0
      crossings++
    } else if (
      board.has(cellKey(cellRow - step.col, cellCol - step.row)) ||
      board.has(cellKey(cellRow + step.col, cellCol + step.row))
    ) {
      return 0
    }
  }
  return crossings
}

function bounds(board) {
  const rows = Array.from(board.values(), (cell) => cell.row)
  const cols = Array.from(board.values(), (cell) => cell.col)
  return {
    top: Math.min(...rows),
    left: Math.min(...cols),
    bottom: Math.max(...rows),
    right: Math.max(...cols),
  }
}

function bestCrossing(board, pending) {
  const { top, left, bottom, right } = bounds(board)
  let best = null
  for (const entry of pending) {
    for (const cell of board.values()) {
      if (cell.directions.size === 2) continue
      const direction = cell.directions.has('across') ? 'down' : 'across'
      const step = directions[direction]
      for (const [index, letter] of entry.letters.entries()) {
        if (letter !== cell.letter) continue
        const row = cell.row - index * step.row
        const col = cell.col - index * step.col
        const crossings = countCrossings(board, entry.letters, row, col, direction)
        if (!crossings) continue

        const height = Math.max(bottom, row + (entry.letters.length - 1) * step.row) - Math.min(top, row) + 1
        const width = Math.max(right, col + (entry.letters.length - 1) * step.col) - Math.min(left, col) + 1
        const area = height * width
        if (!best || crossings > best.crossings || (crossings === best.crossings && area < best.area)) {
          best = { entry, row, col, direction, crossings, area }
        }
      }
    }
  }
  return best
}

function growGroup(entries, seed) {
  const board = new Map()
  const words = [placeWord(board, seed, 0, 0, 'across')]
  let pending = entries.filter((entry) => entry !== seed)
  while (pending.length) {
    const next = bestCrossing(board, pending)
    if (!next) break
    words.push(placeWord(board, next.entry, next.row, next.col, next.direction))
    pending = pending.filter((entry) => entry !== next.entry)
  }
  return { board, words, pending }
}

export function generateCrossword(entries) {
  let pending = entries
    .map((entry) => ({ ...entry, letters: Array.from(entry.word) }))
    .sort((first, second) => second.letters.length - first.letters.length)
  const cells = new Map()
  const words = []
  let rowOffset = 0
  let width = 0
  let groupCount = 0

  // Try different seeds so a word that fits poorly in one layout gets another chance.
  while (pending.length) {
    let group = growGroup(pending, pending[0])
    for (const seed of pending.slice(1, 8)) {
      if (!group.pending.length) break
      const candidate = growGroup(pending, seed)
      if (candidate.words.length > group.words.length) group = candidate
    }

    const { top, left, bottom, right } = bounds(group.board)
    for (const cell of group.board.values()) {
      cell.row += rowOffset - top
      cell.col -= left
      cells.set(cellKey(cell.row, cell.col), cell)
    }
    words.push(...group.words)
    width = Math.max(width, right - left + 1)
    rowOffset += bottom - top + 2
    groupCount++
    pending = group.pending
  }

  words.sort((first, second) =>
    first.cells[0].row - second.cells[0].row || first.cells[0].col - second.cells[0].col
  )
  let number = 0
  for (const word of words) {
    const start = word.cells[0]
    // An Across and a Down answer can share the same starting square.
    start.number ??= ++number
    word.number = start.number
  }

  return { cells, words, width, height: Math.max(0, rowOffset - 1), groupCount }
}
