import { useContext, useEffect } from 'react'
import { Link } from '@tanstack/react-router'
import { MessageSquare } from 'lucide-react'
import { useMediaQuery } from '@/hooks/use-media-query'
import { MOBILE_LAYOUT_MEDIA_QUERY } from '@/lib/layout-version'
import { ThemeProviderContext } from '@/lib/theme-context'
import { OrchisEvolutionButton } from './OrchisEvolutionButton'

const assets = '/themes/orchis/native/assets'
export function OrchisHero() {
  const { resolvedTheme } = useContext(ThemeProviderContext)
  const compact = useMediaQuery(MOBILE_LAYOUT_MEDIA_QUERY)
  useEffect(
    () => () => {
      window.dispatchEvent(new Event('orchis:hero-unmounted'))
    },
    [compact]
  )
  const evolved = resolvedTheme === 'dark'
  const picture = (
    <img
      src={`${assets}/orchis-${evolved ? 'night' : 'day'}.jpg`}
      alt={`奥契丝与洛伊德，${evolved ? '进化后月夜' : '进化前日景'}原画`}
    />
  )
  const caption = (
    <>
      <span className="character-kicker">
        <img src={`${assets}/hd/utx_icon_class_nemesis.png`} alt="超越者徽记" />
        SHADOWVERSE · WORLDS BEYOND
      </span>
      <h2 className="orchis-hero-title">
        <span>循着银线，</span>
        <span>与你再次相逢</span>
      </h2>
      <span className="orchis-name">ORCHIS</span>
    </>
  )
  const continueLink = (
    <Link to="/chat" className="game-button continue-button">
      <MessageSquare size={15} />
      <span>继续对话</span>
      <b>→</b>
    </Link>
  )

  if (compact) {
    return (
      <section className="character-card orchis-mobile-hero" data-frame="display" aria-label="奥契丝与洛伊德">
        <div className="character-display">
          <div
            className="character-picture"
            data-orchis-character-display
            data-orchis-evolution-fit="viewport"
            data-evolution={evolved ? 'evolved' : 'base'}
          >
            {picture}
          </div>
          <canvas data-orchis-evolution-light aria-hidden="true" hidden />
          <div className="character-caption">
            {caption}
            <div className="character-action">{continueLink}</div>
          </div>
          <OrchisEvolutionButton className="orchis-hero-evolution" />
          <small className="art-credit">© Cygames, Inc.</small>
        </div>
      </section>
    )
  }

  return (
    <section className="character-card" data-frame="display" aria-label="奥契丝与洛伊德">
      <div
        className="character-display"
        data-orchis-character-display
        data-evolution={evolved ? 'evolved' : 'base'}
      >
        <div className="character-picture">
          {picture}
          <div className="scene-vignette" />
          <div className="character-caption">{caption}</div>
          <small className="art-credit">© Cygames, Inc.</small>
        </div>
        <img
          className="character-display-frame"
          src={`${assets}/hd/ui_card_base_card_frame.png`}
          alt=""
          aria-hidden="true"
        />
      </div>
      <div className="character-chapter" aria-hidden="true">
        <span>人偶与心</span>
        <i />
        <small>ORCHIS &amp; LLOYD</small>
      </div>
      <div className="character-action">{continueLink}</div>
    </section>
  )
}
