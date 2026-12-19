import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useHostRuntime } from '@/host/state'

import { DashboardStylePreviewContext, ThemeProviderContext } from '@/lib/theme-context'
import { getCommonSettings, saveWebUIStyle } from '@/host/api'
import { applyDashboardAppearance } from '@/lib/theme/appearance'
import type { DashboardStyle, UserThemeConfig } from '@/lib/theme/tokens'
import {
  THEME_STORAGE_KEYS,
  loadThemeConfig,
  resetThemeToDefault,
  saveThemePartial,
} from '@/lib/theme/storage'
import { removeCustomCSS } from '@/lib/theme/pipeline'
import { loadMillenniumCjkFont, loadMillenniumFont } from '@/lib/theme/millennium-font'

type Theme = 'dark' | 'light' | 'system'

type ThemeProviderProps = {
  children: ReactNode
  defaultTheme?: Theme
  storageKey?: string
}

type WebUIStyleConfigValue = 0 | 1 | 2

// 宿主公共配置的 webui.webui_style 用整数保存界面风格：0 原版、1 未来复古、2 千禧。
type HostStyle = Exclude<DashboardStyle, 'orchis'>
const DASHBOARD_STYLE_CONFIG_VALUES: Record<HostStyle, WebUIStyleConfigValue> = {
  modern: 0,
  'future-retro': 1,
  millennium: 2,
}

function dashboardStyleToConfigValue(style: HostStyle): WebUIStyleConfigValue {
  return DASHBOARD_STYLE_CONFIG_VALUES[style]
}

function configValueToDashboardStyle(value: unknown): DashboardStyle {
  const configValue = Number(value)
  if (configValue === 2) return 'millennium'
  return configValue === 1 ? 'future-retro' : 'modern'
}

function shouldSyncRemoteWebUIStyle(): boolean {
  return !window.location.pathname.startsWith('/auth')
}

export function ThemeProvider({ children, defaultTheme = 'system' }: ThemeProviderProps) {
  const { host, authenticated } = useHostRuntime()
  const settingsAvailable = host && authenticated
  const styleSaveChainRef = useRef<Promise<unknown>>(Promise.resolve())
  const [themeMode, setThemeMode] = useState<Theme>(() => {
    const saved = localStorage.getItem(THEME_STORAGE_KEYS.MODE) as Theme | null
    return saved || defaultTheme
  })
  const [themeConfig, setThemeConfig] = useState<UserThemeConfig>(() => loadThemeConfig())
  const [dashboardStylePreview, setDashboardStylePreview] = useState<DashboardStyle | null>(null)
  const displayedThemeConfig = useMemo(
    () =>
      dashboardStylePreview === null
        ? themeConfig
        : { ...themeConfig, dashboardStyle: dashboardStylePreview },
    [themeConfig, dashboardStylePreview]
  )
  const [systemThemeTick, setSystemThemeTick] = useState(0)
  // The host understands only its three built-in styles. Discard reads begun before a local choice.
  const styleRevision = useRef(0)
  const pendingWebUIStyleRef = useRef<WebUIStyleConfigValue | null>(null)

  const resolvedTheme = useMemo<'dark' | 'light'>(() => {
    void systemThemeTick
    if (themeMode !== 'system') return themeMode
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }, [themeMode, systemThemeTick])

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = () => {
      if (themeMode === 'system') {
        setSystemThemeTick((prev) => prev + 1)
      }
    }
    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [themeMode])

  useLayoutEffect(() => {
    applyDashboardAppearance(
      displayedThemeConfig,
      resolvedTheme,
      loadMillenniumFont(),
      loadMillenniumCjkFont()
    )
  }, [resolvedTheme, displayedThemeConfig])

  const applyRemoteWebUIStyle = useCallback((styleValue: unknown) => {
    const nextDashboardStyle = configValueToDashboardStyle(styleValue)

    setThemeConfig((prev) => {
      if (prev.dashboardStyle === 'orchis' || prev.dashboardStyle === nextDashboardStyle) {
        return prev
      }

      saveThemePartial({ dashboardStyle: nextDashboardStyle })
      return { ...prev, dashboardStyle: nextDashboardStyle }
    })
  }, [])

  const loadRemoteWebUIStyle = useCallback(async () => {
    if (
      !settingsAvailable ||
      !shouldSyncRemoteWebUIStyle() ||
      pendingWebUIStyleRef.current !== null
    ) {
      return
    }

    try {
      const revision = styleRevision.current
      const result = await getCommonSettings()
      if (revision !== styleRevision.current) return
      if (pendingWebUIStyleRef.current === null) applyRemoteWebUIStyle(result.webui.webui_style)
    } catch (error) {
      console.debug('同步 WebUI 风格配置失败:', error)
    }
  }, [applyRemoteWebUIStyle, settingsAvailable])

  const persistRemoteWebUIStyle = useCallback(
    async (style: DashboardStyle) => {
      styleRevision.current++
      if (style === 'orchis' || !settingsAvailable || !shouldSyncRemoteWebUIStyle()) {
        return
      }

      const webuiStyle = dashboardStyleToConfigValue(style)
      pendingWebUIStyleRef.current = webuiStyle

      try {
        const request = styleSaveChainRef.current
          .catch(() => undefined)
          .then(() => saveWebUIStyle(webuiStyle))
        styleSaveChainRef.current = request
        await request
      } catch (error) {
        console.warn('保存 WebUI 风格配置失败:', error)
      } finally {
        if (pendingWebUIStyleRef.current === webuiStyle) pendingWebUIStyleRef.current = null
      }
    },
    [settingsAvailable]
  )

  const remoteStyleRequestRef = useRef<Promise<void> | null>(null)
  const requestRemoteWebUIStyle = useCallback(() => {
    if (remoteStyleRequestRef.current) return remoteStyleRequestRef.current
    const request = loadRemoteWebUIStyle().finally(() => {
      if (remoteStyleRequestRef.current === request) remoteStyleRequestRef.current = null
    })
    remoteStyleRequestRef.current = request
    return request
  }, [loadRemoteWebUIStyle])

  useEffect(() => {
    void requestRemoteWebUIStyle()

    let queued = false
    const schedule = () => {
      if (queued) return
      queued = true
      queueMicrotask(() => {
        queued = false
        void requestRemoteWebUIStyle()
      })
    }
    const handleFocus = () => {
      schedule()
    }
    const handleVisibilityChange = () => {
      if (!document.hidden) schedule()
    }

    window.addEventListener('focus', handleFocus)
    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      window.removeEventListener('focus', handleFocus)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [requestRemoteWebUIStyle])

  const setTheme = useCallback((mode: Theme) => {
    localStorage.setItem(THEME_STORAGE_KEYS.MODE, mode)
    setThemeMode(mode)
  }, [])

  const updateThemeConfig = useCallback(
    (partial: Partial<UserThemeConfig>) => {
      saveThemePartial(partial)
      setThemeConfig((prev) => ({ ...prev, ...partial }))

      if (partial.dashboardStyle) {
        void persistRemoteWebUIStyle(partial.dashboardStyle)
      }
    },
    [persistRemoteWebUIStyle]
  )

  const resetTheme = useCallback(() => {
    resetThemeToDefault()
    removeCustomCSS()
    const defaultThemeConfig = loadThemeConfig()
    setThemeConfig(defaultThemeConfig)
    void persistRemoteWebUIStyle(defaultThemeConfig.dashboardStyle)
  }, [persistRemoteWebUIStyle])

  const value = useMemo(
    () => ({
      theme: themeMode,
      resolvedTheme,
      setTheme,
      themeConfig: displayedThemeConfig,
      updateThemeConfig,
      resetTheme,
    }),
    [themeMode, resolvedTheme, setTheme, displayedThemeConfig, updateThemeConfig, resetTheme]
  )

  return (
    <ThemeProviderContext value={value}>
      <DashboardStylePreviewContext value={setDashboardStylePreview}>
        {children}
      </DashboardStylePreviewContext>
    </ThemeProviderContext>
  )
}
