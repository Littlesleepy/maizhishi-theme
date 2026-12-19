import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createInstance } from 'i18next'
import { I18nextProvider } from 'react-i18next'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'

import zh from '@/i18n/locales/zh.json'
import { OnlineStatusFlipCard } from './OnlineStatusFlipCard'
import type { TimeSeriesData } from './types'

const i18n = createInstance()
beforeAll(async () => {
  await i18n.init({ lng: 'zh', resources: { zh: { translation: zh } } })
})
afterEach(cleanup)

function card(rows: TimeSeriesData[], status = '麦麦正在活动') {
  return (
    <I18nextProvider i18n={i18n}>
      <OnlineStatusFlipCard onlineData={rows}>
        <span>{status}</span>
      </OnlineStatusFlipCard>
    </I18nextProvider>
  )
}

const rows = Array.from({ length: 48 }, (_, hour): TimeSeriesData => ({
  timestamp: new Date(2026, 10, 11, hour).toISOString(),
  online_seconds: hour < 24 ? 3600 : 1800,
  requests: 0,
  cost: 0,
  tokens: 0,
  input_tokens: 0,
  output_tokens: 0,
  cache_hit_tokens: 0,
  cache_miss_tokens: 0,
}))

describe('shared online status flip card', () => {
  it('flips to the latest 24 hourly samples and returns, exposing only the active face', () => {
    const { container } = render(card(rows))
    const flip = screen.getByRole('button', { name: '查看最近在线图表' })
    expect(screen.queryByRole('img', { name: '最近 24 小时在线时长图表' })).not.toBeInTheDocument()
    fireEvent.click(flip)
    expect(flip).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('img', { name: '最近 24 小时在线时长图表' })).toBeInTheDocument()
    expect(screen.getByText('在线 12小时0分')).toBeInTheDocument()
    expect(container.querySelector('[data-maibot-status-face="front"]')).toHaveAttribute('inert')
    fireEvent.click(screen.getByRole('button', { name: '返回活动状态' }))
    expect(flip).toHaveAttribute('aria-pressed', 'false')
    expect(container.querySelector('[data-maibot-status-face="back"]')).toHaveAttribute('inert')
  })

  it('keeps the chosen face during a status/data refresh and handles an empty result', () => {
    const view = render(card(rows))
    fireEvent.click(screen.getByRole('button', { name: '查看最近在线图表' }))
    view.rerender(card([], '已停止'))
    expect(screen.getByRole('button', { name: '返回活动状态' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
    expect(screen.getByText('在线 0小时0分')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: '返回活动状态' }))
    expect(screen.getByText('已停止')).toBeInTheDocument()
  })
})
