import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useContext } from 'react'
import { ThemeProvider } from '@/components/theme-provider'
import { DashboardStylePicker } from '@/components/dashboard-style-picker'
import { useTheme } from '@/components/use-theme'
import { DashboardStylePreviewContext } from '@/lib/theme-context'
import { loadThemeConfig, THEME_STORAGE_KEYS } from '@/lib/theme/storage'
import { getMotionProfile } from '@/lib/motion/profiles'
import i18n from '@/i18n'

const host = vi.hoisted(() => ({ getCommonSettings: vi.fn(), saveWebUIStyle: vi.fn() }))
vi.mock('@/host/state', () => ({ useHostRuntime: () => ({ host: true, authenticated: true }) }))
vi.mock('@/host/api', () => host)

function Picker({ draft = false }: { draft?: boolean }) {
  const { themeConfig, updateThemeConfig, resetTheme } = useTheme()
  const preview = useContext(DashboardStylePreviewContext)
  return (
    <>
      <DashboardStylePicker
        className=""
        value={themeConfig.dashboardStyle}
        onChange={draft ? preview : (dashboardStyle) => updateThemeConfig({ dashboardStyle })}
      />
      <button onClick={() => preview(null)}>取消预览</button>
      <button onClick={resetTheme}>还原</button>
    </>
  )
}
describe('麦之诗界面风格', () => {
  beforeEach(async () => {
    localStorage.clear()
    vi.resetAllMocks()
    host.getCommonSettings.mockResolvedValue({ webui: { webui_style: 2 } })
    await i18n.changeLanguage('zh')
  })
  afterEach(() => {
    cleanup()
    localStorage.clear()
  })

  it('第四风格仅存本机，异步宿主配置不会覆盖选择，切回内置时恢复同步', async () => {
    let finish!: () => void
    host.getCommonSettings.mockReturnValueOnce(
      new Promise((resolve) => {
        finish = () => resolve({ webui: { webui_style: 1 } })
      })
    )
    render(
      <ThemeProvider>
        <Picker />
      </ThemeProvider>
    )
    fireEvent.click(screen.getByText('麦之诗'))
    await act(async () => finish())
    expect(loadThemeConfig().dashboardStyle).toBe('orchis')
    expect(document.documentElement.dataset.maizhishi).toBe('true')
    expect(host.saveWebUIStyle).not.toHaveBeenCalled()
    await act(async () => {
      fireEvent.click(screen.getByText('现代'))
    })
    expect(document.documentElement.dataset.maizhishi).toBeUndefined()
    expect(host.saveWebUIStyle).toHaveBeenCalledWith(0)
  })

  it('刷新和重新聚焦时保留主题，重置后恢复千禧', async () => {
    localStorage.setItem(THEME_STORAGE_KEYS.DASHBOARD_STYLE, 'orchis')
    render(
      <ThemeProvider>
        <Picker />
      </ThemeProvider>
    )
    await act(async () => {
      window.dispatchEvent(new Event('focus'))
    })
    expect(getMotionProfile(loadThemeConfig().dashboardStyle).style).toBe('orchis')
    await act(async () => {
      fireEvent.click(screen.getByText('还原'))
    })
    expect(loadThemeConfig().dashboardStyle).toBe('millennium')
    expect(document.documentElement.dataset.maizhishi).toBeUndefined()
  })

  it('首次引导预览可以撤回，取消后没有持久化副作用', async () => {
    render(
      <ThemeProvider>
        <Picker draft />
      </ThemeProvider>
    )
    await act(async () => {
      fireEvent.click(screen.getByText('麦之诗'))
    })
    expect(document.documentElement.dataset.maizhishi).toBe('true')
    expect(loadThemeConfig().dashboardStyle).toBe('millennium')
    fireEvent.click(screen.getByText('取消预览'))
    expect(document.documentElement.dataset.maizhishi).toBeUndefined()
    expect(host.saveWebUIStyle).not.toHaveBeenCalled()
  })
})
