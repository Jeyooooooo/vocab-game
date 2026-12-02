import { useState } from 'react'
import GameArt from '../components/GameArt.jsx'
import GameIntro from '../components/GameIntro.jsx'
import Icon from '../components/Icon.jsx'
import SiteHeader from '../components/SiteHeader.jsx'
import StageShell from '../components/StageShell.jsx'
import { accentStyle, gameById } from '../games/registry.js'
import { navigate, useLeaveGuard } from '../lib/router.js'
import { getActivity } from '../lib/storage.js'
import { teamPresets } from '../lib/teams.js'
import NotFound from './NotFound.jsx'

function Lobby({ game, activity, onStart }) {
  const options = game.minTeams ? [2, 3, 4] : [0, 2, 3, 4]
  const [count, setCount] = useState(2)
  const [names, setNames] = useState(teamPresets.map((team) => team.name))

  function start() {
    onStart(
      teamPresets.slice(0, count).map((preset, index) => ({
        name: names[index].trim() || preset.name,
        color: preset.color,
        score: 0,
      })),
    )
  }

  return (
    <div style={accentStyle(game)}>
      <SiteHeader>
        <a className="nav-link" href="#/"><Icon name="back" size={18} /> Dashboard</a>
      </SiteHeader>
      <main className="wrap lobby">
        <section className="lobby-card">
          <div className="lobby-intro">
            <div className="lobby-art"><GameArt id={game.id} /></div>
            <p className="eyebrow is-accent">{game.name}{activity.demo && ' · Demo'}</p>
            <h1>{activity.title}</h1>
            <p className="lobby-meta">{game.summary(activity.content)}</p>
            <h2>How to play</h2>
            <ol className="lobby-steps">
              {game.howToPlay.map((step) => <li key={step}>{step}</li>)}
            </ol>
          </div>

          <div className="lobby-setup">
            <h2><Icon name="users" /> Teams</h2>
            <div className="segmented" role="radiogroup" aria-label="Number of teams">
              {options.map((option) => (
                <label key={option} className={count === option ? 'is-selected' : ''}>
                  <input type="radio" name="team-count" className="sr-only" checked={count === option} onChange={() => setCount(option)} />
                  {option ? option + ' teams' : 'No teams'}
                </label>
              ))}
            </div>
            {count > 0 ? (
              <ul className="team-names">
                {teamPresets.slice(0, count).map((preset, index) => (
                  <li key={index} style={{ '--team': preset.color }}>
                    <span className="team-swatch" />
                    <input
                      value={names[index]}
                      maxLength={24}
                      aria-label={'Team ' + (index + 1) + ' name'}
                      onChange={(event) => setNames(names.map((name, i) => (i === index ? event.target.value : name)))}
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="lobby-note">The whole class plays together with no scoreboard.</p>
            )}
            <button type="button" className="btn btn-accent btn-lg lobby-start" onClick={start}>
              <Icon name="play" /> Start game
            </button>
            <p className="lobby-tip">
              <Icon name="tv" size={18} />
              <span>Tip: connect your laptop to the TV, then press <strong>Full screen</strong> once the game starts.</span>
            </p>
            {activity.demo && (
              <a className="example-link" href={'#/create/' + game.id}><Icon name="pencil" size={16} /> Make one with your own words</a>
            )}
          </div>
        </section>
      </main>
    </div>
  )
}

export default function PlayPage({ activityId, demoGameId }) {
  const [activity] = useState(() => {
    if (activityId) return getActivity(activityId)
    const demoGame = gameById[demoGameId]
    return demoGame ? { gameId: demoGame.id, title: demoGame.sampleTitle, content: demoGame.sampleContent(), demo: true } : null
  })
  const game = activity && gameById[activity.gameId]
  const [teams, setTeams] = useState(null)
  const [activeTeam, setActiveTeam] = useState(null)
  const [introDone, setIntroDone] = useState(false)
  useLeaveGuard(introDone ? 'Leave this game? The scores and progress will be lost.' : null)

  if (!game) return <NotFound message="This activity doesn't exist in this browser. It may have been deleted." />
  if (!teams) return <Lobby game={game} activity={activity} onStart={setTeams} />

  function award(index, points) {
    setTeams((current) => current.map((team, i) => (i === index ? { ...team, score: Math.max(0, team.score + points) } : team)))
  }

  function exit() {
    if (document.fullscreenElement) document.exitFullscreen()
    navigate('/')
  }

  return (
    <StageShell game={game} title={activity.title} teams={teams} onScore={award} activeTeam={activeTeam} onExit={exit}>
      {/* The game only mounts after the rules are read, so nothing (like the crossword stopwatch) starts early. */}
      {introDone ? (
        <game.Stage
          content={activity.content}
          activityKey={activityId ?? 'demo-' + demoGameId}
          teams={teams}
          award={award}
          setActiveTeam={setActiveTeam}
        />
      ) : (
        <GameIntro game={game} content={activity.content} hasTeams={teams.length > 0} onStart={() => setIntroDone(true)} />
      )}
    </StageShell>
  )
}
