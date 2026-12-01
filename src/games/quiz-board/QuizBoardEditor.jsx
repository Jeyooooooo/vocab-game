import Icon from '../../components/Icon.jsx'
import { listOps } from '../../lib/utils.js'
import { MAX_CATEGORIES, MAX_POINTS, MIN_CATEGORIES, blankCategory, pointsFor, rowOptions } from './data.js'

const rowDetails = { 3: 'Quick review', 4: 'Standard', 5: 'Full game' }

export default function QuizBoardEditor({ content, setContent }) {
  const categories = listOps(content, setContent, 'categories', blankCategory)

  function updateQuestion(categoryId, row, patch) {
    setContent((current) => ({
      ...current,
      categories: current.categories.map((category) =>
        category.id === categoryId
          ? { ...category, questions: category.questions.map((question, i) => (i === row ? { ...question, ...patch } : question)) }
          : category,
      ),
    }))
  }

  return (
    <>
      <section className="panel">
        <h2 className="panel-title">Board size</h2>
        <div className="choice-row" role="radiogroup" aria-label="Questions per category">
          {rowOptions.map((rows) => (
            <label key={rows} className={'choice' + (content.rows === rows ? ' is-selected' : '')}>
              <input
                type="radio"
                name="board-rows"
                className="sr-only"
                checked={content.rows === rows}
                onChange={() => setContent((current) => ({ ...current, rows }))}
              />
              <strong>{rowDetails[rows]}</strong>
              <span>{rows} questions per category</span>
            </label>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2 className="panel-title">Categories</h2>
          <span className="count-pill">{categories.items.length} / {MAX_CATEGORIES}</span>
        </div>
        <p className="panel-help">
          Each category is a column on the board. Put the easiest question first. Points start at 100, 200, 300…, and you can
          change any of them.
        </p>
        <ol className="item-list">
          {categories.items.map((category, index) => (
            <li key={category.id} className="item-card">
              <div className="item-card-head">
                <span className="item-number">{index + 1}</span>
                <label className="field qb-category-name">
                  <span className="sr-only">Category {index + 1} name</span>
                  <input
                    value={category.name}
                    maxLength={28}
                    placeholder="Category name, e.g. Synonyms"
                    onChange={(event) => categories.update(category.id, { name: event.target.value })}
                  />
                </label>
                <button
                  type="button"
                  className="icon-btn danger"
                  aria-label={'Remove category ' + (index + 1)}
                  disabled={categories.items.length <= MIN_CATEGORIES}
                  onClick={() => categories.remove(category.id)}
                >
                  <Icon name="trash" />
                </button>
              </div>
              <div className="qb-questions">
                {category.questions.slice(0, content.rows).map((question, row) => (
                  <div key={row} className="qb-question-row">
                    <label className="field qb-points-field">
                      <span>Points</span>
                      <input
                        type="number"
                        inputMode="numeric"
                        min="1"
                        max={MAX_POINTS}
                        value={Number.isNaN(pointsFor(question, row)) ? '' : pointsFor(question, row)}
                        aria-label={`Points for question ${row + 1}`}
                        onChange={(event) => updateQuestion(category.id, row, { points: event.target.valueAsNumber })}
                      />
                    </label>
                    <label className="field">
                      <span>Question</span>
                      <input
                        value={question.prompt}
                        placeholder={row === 0 ? 'e.g. Give a synonym for “big”.' : ''}
                        onChange={(event) => updateQuestion(category.id, row, { prompt: event.target.value })}
                      />
                    </label>
                    <label className="field">
                      <span>Answer</span>
                      <input
                        value={question.answer}
                        placeholder={row === 0 ? 'e.g. Large, huge' : ''}
                        onChange={(event) => updateQuestion(category.id, row, { answer: event.target.value })}
                      />
                    </label>
                  </div>
                ))}
              </div>
            </li>
          ))}
        </ol>
        <button type="button" className="btn btn-soft" disabled={categories.items.length >= MAX_CATEGORIES} onClick={categories.add}>
          <Icon name="plus" /> Add category
        </button>
      </section>
    </>
  )
}
