import { Component } from 'react'

// Catches a crash in one page so the teacher sees a way back instead of a blank screen.
export default class ErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main className="wrap not-found">
        <h1>Something went wrong</h1>
        <p>This page couldn't be shown. Your saved activities are still in this browser.</p>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            window.location.hash = '/'
            window.location.reload()
          }}
        >
          Back to dashboard
        </button>
      </main>
    )
  }
}
