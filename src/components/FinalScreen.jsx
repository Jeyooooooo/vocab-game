import { useEffect } from 'react'
import Confetti from './Confetti.jsx'
import Icon from './Icon.jsx'
import { useLeaveFreely } from '../lib/router.js'
import { sfx } from '../lib/sound.js'

export default function FinalScreen({ teams, kicker, winnerIndex, onRestart }) {
  // The game is over, so leaving needs no "are you sure?".
  useLeaveFreely()
  useEffect(() => {
    sfx.win()
  }, [])

  const ranked = teams.map((team, index) => ({ ...team, index })).sort((a, b) => b.score - a.score)
  const winner = winnerIndex != null ? teams[winnerIndex] : ranked[0]
  const tie = winnerIndex == null && ranked.length > 1 && ranked[1].score === ranked[0].score
  let headline = 'Great work, everyone!'
  if (teams.length) headline = tie ? "It's a tie!" : winner.name + ' win!'

  return (
    <div className="final">
      <Confetti burst={1} />
      <div className="final-card">
        <div className="final-trophy"><Icon name="trophy" size={64} strokeWidth={1.8} /></div>
        <p className="final-kicker">{kicker}</p>
        <h2 className="final-title">{headline}</h2>
        {teams.length > 0 && winnerIndex == null && (
          <ol className="final-list">
            {ranked.map((team, rank) => (
              <li key={team.index} style={{ '--team': team.color }}>
                <span className="final-rank">{rank + 1}</span>
                <span className="final-name">{team.name}</span>
                <span className="final-score">{team.score}</span>
              </li>
            ))}
          </ol>
        )}
        <div className="final-actions">
          <button type="button" className="stage-cta ghost" onClick={onRestart}>
            <Icon name="refresh" /> Play again
          </button>
          <a className="stage-cta" href="#/">Back to dashboard</a>
        </div>
      </div>
    </div>
  )
}
