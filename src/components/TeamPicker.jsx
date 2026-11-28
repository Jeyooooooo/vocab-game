export default function TeamPicker({ teams, points, awarded, onPick }) {
  if (!teams.length) return null
  if (awarded != null) {
    return (
      <p className="points-badge" style={{ '--team': teams[awarded].color }}>
        +{points} for {teams[awarded].name}
      </p>
    )
  }
  return (
    <div className="team-picker">
      <p>Which team got it? <strong>+{points}</strong></p>
      <div className="team-picker-buttons">
        {teams.map((team, index) => (
          <button key={index} type="button" style={{ '--team': team.color }} onClick={() => onPick(index)}>
            {team.name}
          </button>
        ))}
      </div>
    </div>
  )
}
