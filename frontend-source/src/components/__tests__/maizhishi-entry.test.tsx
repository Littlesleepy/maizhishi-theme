import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ThemeProvider } from '@/components/theme-provider'
import { useTheme } from '@/components/use-theme'
import { THEME_STORAGE_KEYS } from '@/lib/theme/storage'

const api = vi.hoisted(() => ({
  getCommonSettings: vi.fn(),
  saveWebUIStyle: vi.fn(),
}))

vi.mock('@/host/api', () => api)
vi.mock('@/host/state', () => ({ useHostRuntime: () => ({ host: true, authenticated: true }) }))

function ThemeControls() {
  const { themeConfig, updateThemeConfig, setTheme } = useTheme()
  return <>
    <output>{themeConfig.dashboardStyle}</output>
    <button onClick={() => updateThemeConfig({ dashboardStyle: 'orchis' })}>麦之诗</button>
    <button onClick={() => updateThemeConfig({ dashboardStyle: 'modern' })}>原版</button>
    <button onClick={() => updateThemeConfig({ dashboardStyle: 'future-retro' })}>未来复古</button>
    <button onClick={() => updateThemeConfig({
      styleConfig: { ...themeConfig.styleConfig, orchisAccentColor: '15 80% 40%' },
    })}>定制麦之诗主题色</button>
    <button onClick={() => setTheme('dark')}>深色</button>
  </>
}

describe('麦之诗 appearance entry', () => {
  beforeEach(() => {
    localStorage.clear()
    api.getCommonSettings.mockResolvedValue({ webui: { webui_style: 0 } })
    api.saveWebUIStyle.mockResolvedValue(undefined)
    vi.stubGlobal('matchMedia', () => ({
      matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn(),
    }))
  })

  afterEach(() => {
    cleanup()
    localStorage.clear()
    vi.clearAllMocks()
    vi.unstubAllGlobals()
  })

  it('remembers the fourth style locally and preserves normal synchronization for built-ins', async () => {
    const view = render(<ThemeProvider><ThemeControls /></ThemeProvider>)
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('modern'))
    fireEvent.click(screen.getByRole('button', { name: /^麦之诗$/ }))
    expect(localStorage.getItem(THEME_STORAGE_KEYS.DASHBOARD_STYLE)).toBe('orchis')
    expect(api.saveWebUIStyle).not.toHaveBeenCalled()
    view.unmount()

    render(<ThemeProvider><ThemeControls /></ThemeProvider>)
    await waitFor(() => expect(api.getCommonSettings).toHaveBeenCalledTimes(2))
    fireEvent.focus(window)
    await waitFor(() => expect(api.getCommonSettings).toHaveBeenCalledTimes(3))
    expect(screen.getByRole('status')).toHaveTextContent('orchis')
    expect(document.documentElement.dataset.dashboardStyle).toBe('modern')

    const light = document.documentElement.style.getPropertyValue('--color-background')
    expect(light).toBe('192 28% 94%')
    fireEvent.click(screen.getByRole('button', { name: '深色' }))
    expect(document.documentElement).toHaveClass('dark')
    expect(document.documentElement.style.getPropertyValue('--color-background')).toBe('214 46% 12%')
    fireEvent.click(screen.getByRole('button', { name: '未来复古' }))
    await waitFor(() => expect(api.saveWebUIStyle).toHaveBeenCalledExactlyOnceWith(1))
    expect(screen.getByRole('status')).toHaveTextContent('future-retro')
  })

  it('does not overwrite the persisted choice when a stale tab syncs', async () => {
    render(<ThemeProvider><ThemeControls /></ThemeProvider>)
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('modern'))
    localStorage.setItem(THEME_STORAGE_KEYS.DASHBOARD_STYLE, 'orchis')
    api.getCommonSettings.mockResolvedValue({ webui: { webui_style: 1 } })
    fireEvent.focus(window)
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('orchis'))
    expect(localStorage.getItem(THEME_STORAGE_KEYS.DASHBOARD_STYLE)).toBe('orchis')
  })

  it('uses a separately stored accent and preserves the original palette', async () => {
    const view = render(<ThemeProvider><ThemeControls /></ThemeProvider>)
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('modern'))
    const primary = () => document.documentElement.style.getPropertyValue('--color-primary')
    const original = primary()
    fireEvent.click(screen.getByRole('button', { name: /^麦之诗$/ }))
    fireEvent.click(screen.getByRole('button', { name: '定制麦之诗主题色' }))
    expect(primary()).toBe('15 80% 40%')
    view.unmount()
    render(<ThemeProvider><ThemeControls /></ThemeProvider>)
    expect(primary()).toBe('15 80% 40%')
    fireEvent.click(screen.getByRole('button', { name: '原版' }))
    expect(primary()).toBe(original)
  })
})
