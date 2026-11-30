import { useEffect, useRef } from 'react'
import GameArt from './GameArt.jsx'
import Icon from './Icon.jsx'

// The "How to play" card students see before a game starts. Rules come from each game's
// `rules` list; ones marked `teams: true` / `teams: false` only show with / without teams.
// A rule's `text` can be a function of the activity's content, for wording that follows its settings.
export default function GameIntro({ game, content, hasTeams, onStart }) {
  const startRef = useRef(null)
  // A game without student rules falls back to its teacher steps, so a new game can't break the intro.
  const allRules = game.rules ?? game.howToPlay.map((text) => ({ icon: 'check', text }))
  const rules = allRules.filter((rule) => rule.teams == null || rule.teams === hasTeams)

  useEffect(() => {
    startRef.current?.focus()
  }, [])

  return (
    <div className="intro" role="dialog" aria-modal="true" aria-labelledby="intro-title">
      <div className="intro-card">
        <div className="intro-art"><GameArt id={game.id} /></div>
        <p className="intro-kicker">How to play</p>
        <h2 id="intro-title">{game.name}</h2>
        <ol className="intro-rules">
          {rules.map((rule, index) => (
            <li key={index} style={{ '--i': index }}>
              <span className="intro-icon"><Icon name={rule.icon} size={26} /></span>
              <div>
                <p>{typeof rule.text === 'function' ? rule.text(content) : rule.text}</p>
                {rule.tiles && (
                  <ul className="intro-tiles">
                    {rule.tiles.map(([letter, mark, label]) => (
                      <li key={mark}>
                        <span className={'mw-tile is-' + mark}>{letter}</span>
                        {label}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ol>
        <button ref={startRef} type="button" className="stage-cta intro-start" onClick={onStart}>
          <Icon name="play" /> Let's play!
        </button>
      </div>
    </div>
  )
}
