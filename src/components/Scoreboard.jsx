export default function Scoreboard({ teams, onScore, activeTeam }) {
  return (
    <div className="scoreboard" role="group" aria-label="Team scores">
      {teams.map((team, index) => (
        <div
          key={index}
          className={'score-chip' + (index === activeTeam ? ' is-active' : '')}
          style={{ '--team': team.color }}
        >
          <span className="score-dot" />
          <span className="score-name">
            {team.name}
            {index === activeTeam && <span className="score-turn">Your turn</span>}
          </span>
          <button type="button" aria-label={'Take one point from ' + team.name} onClick={() => onScore(index, -1)}>−</button>
          <span className="score-value" key={team.score} aria-live="polite">{team.score}</span>
          <button type="button" aria-label={'Give one point to ' + team.name} onClick={() => onScore(index, 1)}>+</button>
        </div>
      ))}
    </div>
  )
}
