import { useEffect, useState } from 'react'
import FinalScreen from '../../components/FinalScreen.jsx'
import Icon from '../../components/Icon.jsx'
import { sfx } from '../../lib/sound.js'
import { pointsFor } from './data.js'

const keyOf = (column, row) => column + ':' + row

export default function QuizBoardStage({ content, teams, award, setActiveTeam }) {
  const { categories, rows } = content
  // key -> index of the team that won the tile, or null if nobody got it.
  const [used, setUsed] = useState({})
  const [open, setOpen] = useState(null)
  const [showAnswer, setShowAnswer] = useState(false)
  const [turn, setTurn] = useState(0)

  const total = categories.length * rows
  const finished = Object.keys(used).length >= total
  const hasTeams = teams.length > 0
  // Each question can have its own points (set in the editor).
  const tilePoints = (column, row) => pointsFor(categories[column].questions[row], row)
  const openPoints = open ? tilePoints(open.column, open.row) : 0

  useEffect(() => {
    setActiveTeam(hasTeams && !finished ? turn : null)
  }, [turn, hasTeams, finished, setActiveTeam])

  function pick(column, row) {
    if (keyOf(column, row) in used) return
    setOpen({ column, row })
    setShowAnswer(false)
    sfx.pop()
  }

  function close(winner) {
    const points = openPoints
    if (winner != null) {
      award(winner, points)
      sfx.good()
    } else if (hasTeams) {
      sfx.bad()
    }
    setUsed((current) => ({ ...current, [keyOf(open.column, open.row)]: winner }))
    setOpen(null)
    if (hasTeams) setTurn((current) => (current + 1) % teams.length)
  }

  // Escape puts the tile back unanswered, in case the wrong one was opened.
  useEffect(() => {
    if (!open) return
    function onKey(event) {
      if (event.key === 'Escape') setOpen(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  function restart() {
    setUsed({})
    setOpen(null)
    setTurn(0)
  }

  if (finished) return <FinalScreen teams={teams} kicker="Board cleared!" onRestart={restart} />

  const question = open && categories[open.column].questions[open.row]
  const left = total - Object.keys(used).length

  return (
    <div className="qb">
      <div className="qb-top">
        {hasTeams ? (
          <p className="qb-turn" style={{ '--team': teams[turn].color }}>
            <strong>{teams[turn].name}</strong>, pick a question
          </p>
        ) : (
          <p className="qb-turn">Pick a question</p>
        )}
        <span className="qb-left">{left} {left === 1 ? 'question' : 'questions'} left</span>
      </div>

      <div className="qb-board" style={{ '--cols': categories.length, '--rows': rows }}>
        {categories.map((category, column) => (
          <div key={category.id} className="qb-column">
            <h2 className="qb-category">{category.name}</h2>
            {Array.from({ length: rows }, (_, row) => {
              const key = keyOf(column, row)
              const done = key in used
              const winner = used[key]
              return (
                <button
                  key={row}
                  type="button"
                  className={'qb-tile' + (done ? ' is-used' : '')}
                  style={winner != null ? { '--team': teams[winner].color } : undefined}
                  disabled={done}
                  onClick={() => pick(column, row)}
                  aria-label={
                    done
                      ? `${category.name} ${pointsFor(category.questions[row], row)}: ${winner != null ? 'won by ' + teams[winner].name : 'done'}`
                      : `${category.name} for ${pointsFor(category.questions[row], row)}`
                  }
                >
                  {done ? (winner != null ? <span className="qb-winner">{teams[winner].name}</span> : '') : pointsFor(category.questions[row], row)}
                </button>
              )
            })}
          </div>
        ))}
      </div>

      {open && (
        <div className="spotlight" role="dialog" aria-modal="true" aria-label={categories[open.column].name + ' for ' + openPoints}>
          <div className="spotlight-inner">
            <div className="qb-card" key={keyOf(open.column, open.row)}>
              <div className="qb-card-head">
                <span className="qb-card-category">{categories[open.column].name}</span>
                <span className="qb-card-points">{openPoints}</span>
              </div>
              <p className="qb-card-prompt">{question.prompt}</p>
              {showAnswer && (
                <p className="qb-card-answer"><span>Answer</span>{question.answer}</p>
              )}
              {!showAnswer ? (
                <button type="button" className="stage-cta" onClick={() => setShowAnswer(true)}>
                  <Icon name="eye" /> Show answer
                </button>
              ) : hasTeams ? (
                <div className="qb-award">
                  <p>Who got it right?</p>
                  <div className="qb-award-buttons">
                    {teams.map((team, index) => (
                      <button key={index} type="button" style={{ '--team': team.color }} onClick={() => close(index)}>
                        {team.name} <strong>+{openPoints}</strong>
                      </button>
                    ))}
                  </div>
                  <button type="button" className="stage-cta ghost" onClick={() => close(null)}>
                    <Icon name="close" /> Nobody
                  </button>
                </div>
              ) : (
                <button type="button" className="stage-cta" onClick={() => close(null)}>
                  <Icon name="grid" /> Back to the board
                </button>
              )}
            </div>
            <button type="button" className="qb-cancel" onClick={() => setOpen(null)}>
              Opened the wrong one? Put it back
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
