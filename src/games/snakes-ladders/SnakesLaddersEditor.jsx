import Icon from '../../components/Icon.jsx'
import { listOps } from '../../lib/utils.js'
import { MAX_QUESTIONS, blankQuestion } from './data.js'

const boardOptions = [
  { size: 20, label: 'Mini', detail: '20 squares · about 10 min' },
  { size: 30, label: 'Quick race', detail: '30 squares · about 15 min' },
  { size: 50, label: 'Full game', detail: '50 squares · about 30 min' },
]

export default function SnakesLaddersEditor({ content, setContent }) {
  const questions = listOps(content, setContent, 'questions', blankQuestion)

  return (
    <>
      <section className="panel">
        <h2 className="panel-title">Board</h2>
        <div className="choice-row" role="radiogroup" aria-label="Board size">
          {boardOptions.map((option) => (
            <label key={option.size} className={'choice' + (content.boardSize === option.size ? ' is-selected' : '')}>
              <input
                type="radio"
                name="board-size"
                className="sr-only"
                checked={content.boardSize === option.size}
                onChange={() => setContent((current) => ({ ...current, boardSize: option.size }))}
              />
              <strong>{option.label}</strong>
              <span>{option.detail}</span>
            </label>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2 className="panel-title">Question cards</h2>
          <span className="count-pill">{questions.items.length} / {MAX_QUESTIONS}</span>
        </div>
        <p className="panel-help">
          A team must answer a card correctly before it can roll. Ideas: synonyms, opposites, “spell this word”,
          “use it in a sentence”, definitions, plurals, past tenses.
        </p>
        <ol className="item-list">
          {questions.items.map((question, index) => (
            <li key={question.id} className="item-row item-row-qa">
              <span className="item-number">{index + 1}</span>
              <label className="field">
                <span>Question</span>
                <input
                  value={question.prompt}
                  placeholder="e.g. What is the opposite of “ancient”?"
                  onChange={(event) => questions.update(question.id, { prompt: event.target.value })}
                />
              </label>
              <label className="field">
                <span>Answer</span>
                <input
                  value={question.answer}
                  placeholder="e.g. Modern"
                  onChange={(event) => questions.update(question.id, { answer: event.target.value })}
                />
              </label>
              <button
                type="button"
                className="icon-btn danger"
                aria-label={'Remove question ' + (index + 1)}
                disabled={questions.items.length === 1}
                onClick={() => questions.remove(question.id)}
              >
                <Icon name="trash" />
              </button>
            </li>
          ))}
        </ol>
        <button type="button" className="btn btn-soft" disabled={questions.items.length >= MAX_QUESTIONS} onClick={questions.add}>
          <Icon name="plus" /> Add question
        </button>
      </section>
    </>
  )
}
