import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { WorkbenchCard, WorkbenchProvider } from './Workbench'
import {
  WorkbenchButton,
  WorkbenchInput,
  WorkbenchSegmentedControl,
} from './WorkbenchControls'
import { PluginSettingsDialog } from '@/routes/plugins/PluginSettingsDialog'
import { PluginCard } from '@/routes/plugins/PluginCard'
import type { PluginInfo } from '@/types/plugin'

const api = vi.hoisted(() => ({
  get: vi.fn(),
  put: vi.fn(),
  saved: vi.fn(),
  close: vi.fn(),
}))
vi.mock('@/lib/http', () => ({ backendApi: { get: api.get, put: api.put } }))
vi.mock('@/lib/plugin-api', () => ({ invalidatePluginMarketCache: vi.fn() }))
vi.mock('@/hooks/use-toast', () => ({ useToast: () => ({ toast: vi.fn() }) }))
vi.mock('@/host/PluginDependenciesSection', () => ({
  PluginDependenciesSection: () => <div>插件依赖</div>,
}))
vi.mock('@/routes/plugins/PluginIcon', () => ({
  PluginIcon: () => <span>图标</span>,
}))
const source = {
  information_source: 'official',
  download_source: 'github',
  custom_download_prefix: null,
}

beforeEach(() => {
  api.get.mockResolvedValue(source)
  api.put.mockImplementation((_url, options) => Promise.resolve(options.body))
  Element.prototype.scrollIntoView = vi.fn()
  Element.prototype.hasPointerCapture = vi.fn(() => false)
  Element.prototype.setPointerCapture = vi.fn()
  Element.prototype.releasePointerCapture = vi.fn()
})
afterEach(cleanup)

function settings(enabled = true) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <WorkbenchProvider value={enabled}>
        <PluginSettingsDialog
          onClose={api.close}
          onSaved={api.saved}
          onDependenciesChanged={() => {}}
        />
      </WorkbenchProvider>
    </QueryClientProvider>,
  )
}

describe('Workbench presentation preserves interactions', () => {
  it.each([true, false])('preserves flat card intent (workbench=%s)', (enabled) => {
    render(<WorkbenchProvider value={enabled}><WorkbenchCard variant="flat" data-testid="flat">内容</WorkbenchCard></WorkbenchProvider>)
    expect(screen.getByTestId('flat')).toHaveAttribute('data-card-variant', 'flat')
  })
  it.each([true, false])(
    'keeps plugin actions separate from card navigation (workbench=%s)',
    async (enabled) => {
      const plugin = { id: 'example.plugin', installed: false } as PluginInfo
      const install = vi.fn(),
        like = vi.fn(),
        detail = vi.fn()
      const card = (busy: boolean) => (
        <WorkbenchProvider value={enabled}>
          <PluginCard
            plugin={plugin}
            gitStatus={{ installed: true }}
            maimaiVersion={null}
            stats={{
              downloads: 12345,
              rating: 4.5,
              comment_count: 1234,
              likes: 1234,
            }}
            loadProgress={null}
            isLiking={false}
            isAnyPluginInstalling={busy}
            onInstall={install}
            onLike={like}
            onDetail={detail}
            onUpdate={vi.fn()}
            onUninstall={vi.fn()}
            checkPluginCompatibility={() => true}
            needsUpdate={() => false}
            getStatusBadge={() => null}
            getIncompatibleReason={() => null}
          />
        </WorkbenchProvider>
      )
      const view = render(card(false))
      const user = userEvent.setup()
      await user.click(screen.getByRole('button', { name: '安装' }))
      await user.click(screen.getByRole('button', { name: '点赞' }))
      expect(install).toHaveBeenCalledExactlyOnceWith(plugin)
      expect(like).toHaveBeenCalledExactlyOnceWith(plugin)
      expect(detail).not.toHaveBeenCalled()
      await user.click(
        screen.getByRole('button', { name: '查看 example.plugin 详情' }),
      )
      expect(detail).toHaveBeenCalledExactlyOnceWith(plugin)
      view.rerender(card(true))
      expect(screen.getByRole('button', { name: '安装' })).toBeDisabled()
    },
  )

  it('retains controlled input, disabled actions and link semantics in both presentations', async () => {
    const clicked = vi.fn(),
      edited = vi.fn()
    const form = (enabled: boolean) => (
      <WorkbenchProvider value={enabled}>
        <label htmlFor="workbench-query">搜索</label>
        <WorkbenchInput
          id="workbench-query"
          value="已有内容"
          onChange={edited}
        />
        <WorkbenchButton disabled onClick={clicked}>
          安装
        </WorkbenchButton>
        <WorkbenchButton asChild>
          <a href="/plugins">市场</a>
        </WorkbenchButton>
      </WorkbenchProvider>
    )
    const view = render(form(true))
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: '安装' }))
    expect(clicked).not.toHaveBeenCalled()
    await user.type(screen.getByLabelText('搜索'), '新')
    expect(edited).toHaveBeenCalled()
    expect(screen.getByRole('link', { name: '市场' })).toHaveAttribute(
      'href',
      '/plugins',
    )
    view.rerender(form(false))
    expect(screen.getByLabelText('搜索')).toHaveValue('已有内容')
    expect(screen.getByRole('button', { name: '安装' })).toBeDisabled()
  })

  it('supports directional keyboard selection without turning options into navigation tabs', async () => {
    const changed = vi.fn()
    render(
      <WorkbenchProvider value>
        <WorkbenchSegmentedControl
          aria-label="主题模式"
          value="light"
          onValueChange={changed}
          options={[
            { value: 'light', label: '浅色' },
            { value: 'dark', label: '深色' },
          ]}
        />
      </WorkbenchProvider>,
    )
    const user = userEvent.setup()
    await user.click(screen.getByRole('radio', { name: '浅色' }))
    await user.keyboard('{ArrowRight>}')
    await waitFor(() => expect(changed).toHaveBeenCalledWith('dark'))
    await user.keyboard('{/ArrowRight}')
  })

  it('validates a custom source and saves the original request from the themed portal', async () => {
    settings()
    const user = userEvent.setup()
    const download = await screen.findByLabelText('插件下载源')
    expect(screen.getByRole('button', { name: '保存设置' })).toBeDisabled()
    await user.click(download)
    await user.click(screen.getByRole('option', { name: '自定义源' }))
    expect(screen.getByRole('button', { name: '保存设置' })).toBeDisabled()
    await user.type(
      screen.getByLabelText('Git 克隆前缀'),
      'https://example.com/git',
    )
    await user.click(screen.getByRole('button', { name: '保存设置' }))
    await waitFor(() => expect(api.saved).toHaveBeenCalledTimes(1))
    expect(api.put).toHaveBeenCalledWith(
      '/api/webui/plugins/marketplace/source',
      expect.objectContaining({
        body: {
          ...source,
          download_source: 'custom',
          custom_download_prefix: 'https://example.com/git',
        },
      }),
    )
  })

  it('does not claim synchronization after a failed source request', async () => {
    api.get.mockRejectedValue(new Error('来源读取失败'))
    settings()
    await screen.findByText('来源读取失败')
    expect(screen.getByRole('status')).toHaveTextContent('读取失败')
    expect(screen.getByRole('button', { name: '保存设置' })).toBeDisabled()
    await userEvent.setup().click(screen.getByRole('button', { name: '取消' }))
    expect(api.close).toHaveBeenCalledTimes(1)
  })
})
