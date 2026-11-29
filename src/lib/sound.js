// Tiny synthesized sound effects (no audio files to download).
// Kept from the app's old name (Classboard) so the saved sound setting carries over.
const KEY = 'classboard.sound'
let enabled = true
try {
  enabled = localStorage.getItem(KEY) !== 'off'
} catch {
  // Storage blocked (strict privacy settings): sound stays on and the setting isn't remembered.
}
let context = null

export function isSoundOn() {
  return enabled
}

export function setSoundOn(on) {
  enabled = on
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off')
  } catch {
    // Storage blocked: the choice lasts until the page is closed.
  }
}

function audio() {
  if (!context) {
    const AudioContext = window.AudioContext || window.webkitAudioContext
    if (!AudioContext) return null
    context = new AudioContext()
  }
  if (context.state === 'suspended') context.resume()
  return context
}

function play(notes) {
  if (!enabled) return
  const ac = audio()
  if (!ac) return
  const now = ac.currentTime
  for (const { f, to, t = 0, d = 0.15, type = 'sine', v = 0.12 } of notes) {
    const osc = ac.createOscillator()
    const gain = ac.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(f, now + t)
    if (to) osc.frequency.exponentialRampToValueAtTime(to, now + t + d)
    gain.gain.setValueAtTime(0.0001, now + t)
    gain.gain.exponentialRampToValueAtTime(v, now + t + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + t + d)
    osc.connect(gain).connect(ac.destination)
    osc.start(now + t)
    osc.stop(now + t + d + 0.05)
  }
}

export const sfx = {
  tap: () => play([{ f: 660, d: 0.06, type: 'triangle', v: 0.06 }]),
  pop: () => play([{ f: 420, to: 880, d: 0.12, type: 'triangle', v: 0.1 }]),
  tick: () => play([{ f: 900, d: 0.04, type: 'square', v: 0.035 }]),
  good: () => play([{ f: 523 }, { f: 659, t: 0.09 }, { f: 784, t: 0.18, d: 0.25 }]),
  bad: () => play([{ f: 220, to: 150, d: 0.3, type: 'sawtooth', v: 0.06 }]),
  climb: () => play([{ f: 392, to: 1046, d: 0.5, type: 'triangle', v: 0.1 }]),
  slide: () => play([{ f: 880, to: 160, d: 0.6, type: 'sawtooth', v: 0.05 }]),
  buzz: () => play([{ f: 180, d: 0.7, type: 'square', v: 0.07 }]),
  win: () =>
    play([
      { f: 523, d: 0.14 },
      { f: 659, t: 0.12, d: 0.14 },
      { f: 784, t: 0.24, d: 0.14 },
      { f: 1047, t: 0.36, d: 0.55, v: 0.14 },
      { f: 784, t: 0.36, d: 0.55, type: 'triangle', v: 0.06 },
    ]),
}
