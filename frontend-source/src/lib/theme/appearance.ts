import { buildFutureRetroTexture } from './future-retro'
import {
  applyMillenniumFonts,
  type MillenniumFont,
  type MillenniumCjkFont,
} from './millennium-font'
import { applyThemePipeline } from './pipeline'
import {
  DEFAULT_DASHBOARD_STYLE,
  DEFAULT_FUTURE_RETRO_STYLE_CONFIG,
  type UserThemeConfig,
} from './tokens'

/** Apply the same root attributes and tokens to the Dashboard or an isolated preview document. */
export function applyDashboardAppearance(
  themeConfig: UserThemeConfig,
  resolvedTheme: 'light' | 'dark',
  font: MillenniumFont,
  cjkFont: MillenniumCjkFont
) {
  const root = document.documentElement
  root.classList.remove('light', 'dark')
  root.classList.add(resolvedTheme)

  const isDark = resolvedTheme === 'dark'
  const dashboardStyle = themeConfig.dashboardStyle ?? DEFAULT_DASHBOARD_STYLE
  const futureRetroConfig = {
    ...DEFAULT_FUTURE_RETRO_STYLE_CONFIG,
    ...themeConfig.styleConfig?.futureRetro,
  }

  root.dataset.dashboardStyle = dashboardStyle
  if (dashboardStyle === 'orchis') root.dataset.maizhishi = 'true'
  else delete root.dataset.maizhishi
  root.dataset.colorfulIcons = String(themeConfig.styleConfig?.millennium?.colorfulIcons === true)
  applyMillenniumFonts(font, cjkFont)
  root.dataset.retroTextureStyle = futureRetroConfig.textureStyle
  root.style.setProperty('--retro-paper-warmth', `${futureRetroConfig.paperWarmth}%`)
  root.style.setProperty('--retro-panel-depth', String(futureRetroConfig.panelDepth / 100))
  root.style.setProperty(
    '--retro-configured-paper-texture',
    buildFutureRetroTexture(
      futureRetroConfig.textureStyle,
      futureRetroConfig.textureIntensity,
      isDark
    )
  )
  const textureSize = {
    fine: '220px 220px',
    coarse: '260px 260px',
    'dot-grid': '24px 24px',
    ruled: '40px 28px',
    none: 'auto',
  }[futureRetroConfig.textureStyle]
  root.style.setProperty('--retro-paper-texture-size', textureSize)

  applyThemePipeline(themeConfig, isDark)
}
