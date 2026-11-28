import { useMemo } from 'react'

const colors = ['#ff5f6d', '#ffc23d', '#2fd08f', '#3aa8ff', '#a78bfa', '#ff8a3d']

// Pass a number that increases each time you want a new burst. 0 shows nothing.
export default function Confetti({ burst }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: burst ? 110 : 0 }, (_, index) => ({
        id: index,
        left: Math.random() * 100,
        delay: Math.random() * 0.5,
        duration: 2.4 + Math.random() * 1.8,
        drift: (Math.random() - 0.5) * 260,
        spin: 360 + Math.random() * 720,
        size: 8 + Math.random() * 9,
        color: colors[index % colors.length],
      })),
    [burst],
  )

  if (!burst) return null
  return (
    <div className="confetti" key={burst} aria-hidden="true">
      {pieces.map((piece) => (
        <span
          key={piece.id}
          style={{
            left: piece.left + '%',
            width: piece.size,
            height: piece.size * 0.45,
            background: piece.color,
            animationDelay: piece.delay + 's',
            animationDuration: piece.duration + 's',
            '--drift': piece.drift + 'px',
            '--spin': piece.spin + 'deg',
          }}
        />
      ))}
    </div>
  )
}
