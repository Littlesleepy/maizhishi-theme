import { StrictMode, useLayoutEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { createInstance } from 'i18next'
import { I18nextProvider } from 'react-i18next'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'

import '@/dashboard-styles'
import './preview.css'
import { AnnouncerProvider } from '@/components/ui/announcer'
import { ErrorBoundary } from '@/components/error-boundary'
import { installMillenniumIconStyle } from '@/components/ui/millennium-icon-set'
import { Toaster } from '@/components/ui/toaster'
import { AnimationContext } from '@/lib/animation-context'
import { ThemeProviderContext, type ThemeProviderState } from '@/lib/theme-context'
import { applyDashboardAppearance } from '@/lib/theme/appearance'
import { DEFAULT_ACCENT_COLOR_HSL } from '@/lib/theme/palette'
import { DEFAULT_DASHBOARD_STYLE_CONFIG, type UserThemeConfig } from '@/lib/theme/tokens'
import zh from '@/i18n/locales/zh.json'
import { getExample } from './catalog'
import { readLocation } from './location'

const initial = readLocation(window.location.search)
const example = getExample(initial.item)
const state =
  example?.states.find((candidate) => candidate.id === initial.state) ?? example?.states[0]
const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
})
const i18n = createInstance()
await i18n.init({
  lng: 'zh',
  resources: { zh: { translation: zh } },
  interpolation: { escapeValue: false },
})

function makeConfig(style: UserThemeConfig['dashboardStyle']): UserThemeConfig {
  return {
    dashboardStyle: style,
    selectedPreset: 'light',
    accentColor: DEFAULT_ACCENT_COLOR_HSL,
    styleTokenOverrides: {},
    styleCustomCSS: {},
    styleConfig: DEFAULT_DASHBOARD_STYLE_CONFIG,
  }
}

function Sandbox() {
  const [mode, setMode] = useState(initial.mode)
  const [themeConfig, setConfig] = useState(() => makeConfig(initial.style))
  const [animations, setAnimations] = useState(true)
  useLayoutEffect(
    () => applyDashboardAppearance(themeConfig, mode, 'departure', 'default'),
    [themeConfig, mode]
  )
  useLayoutEffect(() => {
    document.documentElement.classList.toggle('no-animations', !animations)
  }, [animations])
  const theme: ThemeProviderState = {
    theme: mode,
    resolvedTheme: mode,
    themeConfig,
    setTheme: (value) => setMode(value === 'dark' ? 'dark' : 'light'),
    updateThemeConfig: (partial) => setConfig((current) => ({ ...current, ...partial })),
    resetTheme: () => {
      setMode(initial.mode)
      setConfig(makeConfig(initial.style))
    },
  }
  const Example = state?.render
  return (
    <ThemeProviderContext value={theme}>
      <AnimationContext
        value={{ enableAnimations: animations, setEnableAnimations: setAnimations }}
      >
        <main
          className="min-h-dvh min-w-0 px-4 py-5 sm:px-7 sm:py-7"
          data-workbench-preview={example?.id}
        >
          {Example ? (
            <Example />
          ) : (
            <p role="status">
              找不到这个组件。
              <a className="underline" href="./component-workbench.html">
                返回组件目录
              </a>
            </p>
          )}
        </main>
        <Toaster />
      </AnimationContext>
    </ThemeProviderContext>
  )
}

// Real components can use router context without loading auth, live routes or a host session.
const router = createRouter({
  routeTree: createRootRoute({ component: Sandbox, notFoundComponent: Sandbox }),
  history: createMemoryHistory({ initialEntries: ['/'] }),
})

installMillenniumIconStyle()
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <I18nextProvider i18n={i18n}>
        <QueryClientProvider client={queryClient}>
          <AnnouncerProvider>
            <RouterProvider router={router} />
          </AnnouncerProvider>
        </QueryClientProvider>
      </I18nextProvider>
    </ErrorBoundary>
  </StrictMode>
)
