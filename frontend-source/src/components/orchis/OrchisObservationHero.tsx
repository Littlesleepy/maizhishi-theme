import { useContext, useEffect, useRef, type ReactNode, type RefObject } from 'react'

import { ThemeProviderContext } from '@/lib/theme-context'
import { OrchisEvolutionButton } from './OrchisEvolutionButton'

const assets = '/themes/orchis/native/assets'

// Crop the original 600 × 760 frame at its native joints. The edge strips
// stretch along one axis; the four corners and both crests stay proportional.
const frameSlices = {
  top: ['40 24 60 92', '100 24 109 92', '209 24 182 92', '391 24 109 92', '500 24 60 92'],
  middle: ['40 116 7 454', '553 116 7 454'],
  bottom: ['40 570 140 162', '179 570 1 162', '180 570 240 162', '420 570 1 162', '420 570 140 162'],
}

function ObservationFrame() {
  return (
    <div className="orchis-observation-frame" aria-hidden="true">
      {Object.entries(frameSlices).map(([row, slices]) => (
        <div key={row} data-frame-row={row}>
          {slices.map(viewBox => (
            <svg key={viewBox} viewBox={viewBox} preserveAspectRatio="none" focusable="false">
              <image href={`${assets}/hd/ui_card_base_card_frame.png`} width="600" height="760" />
            </svg>
          ))}
        </div>
      ))}
    </div>
  )
}

export function OrchisObservationHero({
  theme,
  heroRef,
  status,
  actions,
  evolution,
  portraitHidden,
}: {
  theme: 'light' | 'dark'
  heroRef: RefObject<HTMLElement | null>
  status?: ReactNode
  actions: ReactNode
  portraitHidden?: boolean
  evolution?: ReactNode
}) {
  const evolved = theme === 'dark'
  useEffect(
    () => () => {
      window.dispatchEvent(new Event('orchis:hero-unmounted'))
    },
    []
  )

  if (portraitHidden) {
    return <section className="orchis-observation-standalone" ref={heroRef}>
      {status}
      <footer className="orchis-observation-actions">{actions}</footer>
    </section>
  }

  return (
    <section ref={heroRef} className="orchis-observation-hero" aria-label="奥契丝与洛伊德">
      <div
        className="orchis-observation-art"
        data-orchis-character-display
        data-orchis-evolution-fit="viewport"
        data-evolution={evolved ? 'evolved' : 'base'}
      >
        <div className="character-picture">
          <img
            src={`${assets}/orchis-${evolved ? 'night' : 'day'}.jpg`}
            alt={`奥契丝与洛伊德，${evolved ? '进化后月夜' : '进化前日景'}原画`}
          />
        </div>
      </div>
      <canvas data-orchis-evolution-light aria-hidden="true" hidden />
      <div className="orchis-observation-scene">
        <div className="orchis-observation-caption">
          <small>SHADOWVERSE · WORLDS BEYOND</small>
          <h2>循着银线，<br />与你再次相逢</h2>
          <span>ORCHIS</span>
          {status}
        </div>
        <small className="orchis-observation-credit">© Cygames, Inc.</small>
      </div>
      <footer className="orchis-observation-actions">{actions}</footer>
      {evolution}
      <ObservationFrame />
    </section>
  )
}

export function OrchisCompactObservationHero({ status, actions }: { status?: ReactNode; actions?: ReactNode }) {
  const ref = useRef<HTMLElement>(null)
  const { resolvedTheme } = useContext(ThemeProviderContext)
  return <div data-orchis-compact-observation="true">
    <OrchisObservationHero theme={resolvedTheme} heroRef={ref} status={status} actions={<div className="orchis-status-actions">{actions}</div>}
      evolution={<OrchisEvolutionButton displayContainer={ref} className="orchis-hero-evolution" />} />
  </div>
}
