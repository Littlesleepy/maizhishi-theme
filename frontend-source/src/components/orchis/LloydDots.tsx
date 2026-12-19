const classicDots = [
  { x: 22, y: 20, size: 12, delay: 1.6 },
  { x: 54, y: 20, size: 12, delay: 0 },
  { x: 22, y: 42, size: 8, delay: 2.4 },
  { x: 54, y: 42, size: 8, delay: 0.8 },
  { x: 22, y: 64, size: 5, delay: 3.2 },
]
const observationDots = [
  { x: 5.5, y: 9.5, size: 11, delay: 0.32 },
  { x: 28.5, y: 9.5, size: 11, delay: 0 },
  { x: 5.5, y: 29.5, size: 9, delay: 0.48 },
  { x: 28.5, y: 29.5, size: 9, delay: 0.16 },
  { x: 5.5, y: 47, size: 6, delay: 0.64 },
]
export function LloydDots({
  evolved,
  state,
  variant = 'classic',
}: {
  evolved: boolean
  state: 'loading' | 'running' | 'stopped' | 'unknown'
  variant?: 'classic' | 'observation'
}) {
  const dots = variant === 'observation' ? observationDots : classicDots
  const width = variant === 'observation' ? 34 : 76
  const column = (x: number) => (evolved ? x : width - x)
  return (
    <div
      className={`lloyd-dots ${state === 'running' ? 'scanning' : ''}`}
      aria-hidden="true"
      data-state={state}
      data-evolved={evolved}
    >
      <span className="dot-thread" style={{ left: column(dots[0].x) }} />
      {dots.map(({ x, y, size, delay }, index) => (
        <span
          key={index}
          className="dot"
          style={{
            left: column(x),
            top: y,
            width: size,
            height: size,
            animationDelay: `${delay}s`,
          }}
        />
      ))}
    </div>
  )
}
