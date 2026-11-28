import GameArt from '../components/GameArt.jsx'
import Icon from '../components/Icon.jsx'
import SiteFooter from '../components/SiteFooter.jsx'
import SiteHeader from '../components/SiteHeader.jsx'
import { accentStyle, games } from '../games/registry.js'

const aboutFacts = [
  { icon: 'tv', title: 'One screen, the whole class', text: 'Everyone plays together on the TV or projector. Students don’t need phones, tablets or accounts.' },
  { icon: 'pencil', title: 'Your words, your lesson', text: 'Every game is a template. Fill it with the vocabulary you’re teaching this week.' },
  { icon: 'card', title: 'Stays on this computer', text: 'Activities are saved in this browser, with no sign-up. Back them up to a file to keep a copy.' },
]

const howSteps = [
  { title: 'Choose a game', text: 'Look through the games on the home page and pick the one you like. Not sure? Press “Try demo” to see it first.' },
  { title: 'Type your words', text: 'Add the words from your lesson, plus clues, questions or pictures. Each game tells you what to fill in.' },
  { title: 'Save it', text: 'Give your activity a name and save it. It appears under “My activities” so you can find it again any time.' },
  { title: 'Play on the big screen', text: 'Connect your computer to the TV or projector and press Play. Split the class into teams and take turns.' },
]

const needs = [
  'A computer or laptop with a web browser, like Chrome, Edge, Firefox or Safari.',
  'A TV or projector the whole class can see. A laptop screen works too for small groups.',
  'Your word list for the lesson.',
]

const noNeeds = [
  'No account, email or password.',
  'Nothing to download or install.',
  'No phones or tablets for students.',
]

const faqs = [
  {
    q: 'Do my students need their own devices?',
    a: 'No. The game runs on one screen at the front of the room. Students call out answers or come up as a team, and you control the game from your computer.',
  },
  {
    q: 'Where are my activities kept?',
    a: 'They are saved inside the web browser on the computer you used to make them. Nobody else can see them, and you don’t need to sign in.',
  },
  {
    q: 'Can I use my activities on another computer?',
    a: 'Yes. On the home page, under “My activities”, press “Back up to a file”. Copy that file to the other computer (for example with a USB stick or by email) and press “Import a backup” there.',
  },
  {
    q: 'Could I lose my activities?',
    a: 'They can disappear if someone clears the browser’s history and site data, or if you use a private or incognito window. Making a backup file now and then keeps them safe.',
  },
  {
    q: 'Can I change an activity after I save it?',
    a: 'Yes. Find it under “My activities” and press the pencil button to edit it. You can also make a copy and change the copy, which is handy for a new week’s words.',
  },
  {
    q: 'How do I make the game fill the whole screen?',
    a: 'While playing, use the full screen button in the game. Press Esc on your keyboard to leave full screen.',
  },
]

export default function AboutPage() {
  return (
    <>
      <SiteHeader>
        <a className="nav-link" href="#/">Games</a>
        <a className="nav-link" href="#/about" aria-current="page">About</a>
      </SiteHeader>

      <main>
        <section className="section about wrap-wide">
          <div className="section-head">
            <div>
              <p className="eyebrow"><Icon name="sparkle" size={16} /> About</p>
              <h1>What is ChalkPop?</h1>
              <p>
                ChalkPop turns your lesson's vocabulary into team games for the classroom TV. You type the words, clues
                and pictures, and the games take care of the rules, scores and timer.
              </p>
              <a className="btn btn-primary about-cta" href="#/"><Icon name="grid" /> Browse games</a>
            </div>
          </div>
          <div className="about-facts">
            {aboutFacts.map((fact) => (
              <div key={fact.title} className="step">
                <span className="step-icon"><Icon name={fact.icon} size={24} /></span>
                <div>
                  <h3>{fact.title}</h3>
                  <p>{fact.text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="section wrap-wide">
          <div className="section-head">
            <div>
              <p className="eyebrow"><Icon name="wand" size={16} /> How it works</p>
              <h2>From word list to game in four steps</h2>
              <p>Most teachers make their first activity in a few minutes.</p>
            </div>
          </div>
          <ol className="about-steps">
            {howSteps.map((step, index) => (
              <li key={step.title} className="step">
                <span className="about-step-number">{index + 1}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="section wrap-wide">
          <div className="section-head">
            <div>
              <p className="eyebrow"><Icon name="trophy" size={16} /> The games</p>
              <h2>Pick the game that fits your lesson</h2>
              <p>Each game works with any subject and any word list.</p>
            </div>
          </div>
          <ul className="about-games">
            {games.map((game) => (
              <li key={game.id} className="about-game" style={accentStyle(game)}>
                <div className="about-game-art"><GameArt id={game.id} /></div>
                <div>
                  <h3>{game.name}</h3>
                  <p>{game.description}</p>
                  <p className="about-game-meta"><Icon name="timer" size={16} /> About {game.time} per round</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="section wrap-wide">
          <div className="section-head">
            <div>
              <p className="eyebrow"><Icon name="check" size={16} /> Getting ready</p>
              <h2>What you need</h2>
            </div>
          </div>
          <div className="about-needs">
            <div className="about-list-card">
              <h3>You will need</h3>
              <ul>
                {needs.map((item) => <li key={item}><Icon name="check" size={18} /> {item}</li>)}
              </ul>
            </div>
            <div className="about-list-card">
              <h3>You won’t need</h3>
              <ul>
                {noNeeds.map((item) => <li key={item}><Icon name="close" size={18} /> {item}</li>)}
              </ul>
            </div>
          </div>
        </section>

        <section className="section wrap-wide">
          <div className="section-head">
            <div>
              <p className="eyebrow"><Icon name="bulb" size={16} /> Questions</p>
              <h2>Common questions</h2>
            </div>
          </div>
          <div className="about-faq">
            {faqs.map((faq) => (
              <details key={faq.q}>
                <summary>{faq.q}<Icon name="down" size={20} /></summary>
                <p>{faq.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="section wrap-wide">
          <div className="about-closing">
            <h2>Ready to try it?</h2>
            <p>Watch a quick demo, or pick a game and add your own words.</p>
            <div className="about-closing-actions">
              <a className="btn btn-primary btn-lg" href="#/"><Icon name="grid" /> Browse games</a>
              <a className="btn btn-light btn-lg" href="#/demo/mystery-word"><Icon name="play" /> Try a demo</a>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  )
}
