/* eslint-disable react-refresh/only-export-components -- The catalog exports its sample descriptions together. */
import { useContext, useRef, useState, type ReactNode } from 'react'
import { LloydDots } from '@/components/orchis/LloydDots'
import { useMediaQuery } from '@/hooks/use-media-query'
import { OrchisEvolutionButton } from '@/components/orchis/OrchisEvolutionButton'
import { OrchisGameIcon } from '@/components/orchis/OrchisGameIcon'
import { OrchisObservationHero } from '@/components/orchis/OrchisObservationHero'
import { OrchisObservationMetrics } from '@/components/orchis/OrchisObservationMetrics'
import { OrchisIcon } from '@/components/orchis/OrchisPrimitives'
import { OrchisStatusFace } from '@/components/orchis/OrchisStatusFace'
import { Button } from '@/components/ui/button'
import { Board, BoardGrid, BoardModule } from '@/components/ui/board'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { ThemeProviderContext } from '@/lib/theme-context'
import { OnlineStatusFlipCard } from '@/routes/home/OnlineStatusFlipCard'
import type { DashboardData, RecentActivity, TimeSeriesData } from '@/routes/home/types'
import { PeriodSwitch } from '@/routes/observation/PeriodSwitch'

import type { WorkbenchExample } from './types'

const MOBILE_LAYOUT_MEDIA_QUERY = '(max-width: 1023.98px)'
const homeCss = ['styles/orchis-hub.css']
const assets = '/themes/orchis/native/assets'
const heroCss = ['styles/orchis-observation.css', 'styles/orchis-observation-layout.css']
const artwork = [`${assets}/orchis-day.jpg`, `${assets}/orchis-night.jpg`]
const evolutionAudio = `${assets}/audio/card-preview-evolve.wav`
const hour = 3_600_000
const baseTimestamp = Date.UTC(2026, 2, 10, 16)

const onlineData: TimeSeriesData[] = Array.from({ length: 24 }, (_, i) => ({
  timestamp: new Date(baseTimestamp + i * hour).toISOString(),
  online_seconds: i % 7 < 5 ? 2400 + 300 * (i % 4) : 300 * (i % 2),
  requests: 5 + ((i * 7) % 19),
  cost: i * 0.04,
  tokens: 480 + i * 120,
  input_tokens: 240 + i * 80,
  output_tokens: 240 + i * 40,
  cache_hit_tokens: i * 10,
  cache_miss_tokens: i * 2,
}))

const activities: RecentActivity[] = [
  { model: 'MaiBot Chat', request_type: 'chat', status: 'success' },
  { model: 'MaiBot Vision', request_type: 'vision', status: 'success' },
  { model: 'MaiBot Chat', request_type: 'chat', status: 'error' },
  { model: 'MaiBot Embedding', request_type: 'embedding', status: 'success' },
].map((row, index) => ({
  ...row,
  timestamp: new Date(baseTimestamp - index * 254_000).toISOString(),
  tokens: 680 + index * 220,
  input_tokens: 540 + index * 120,
  output_tokens: 140 + index * 100,
  cache_hit_tokens: index * 50,
  cache_miss_tokens: index * 16,
  cost: 0.01,
  time_cost: 0.4 + index * 0.2,
}))

function dashboardFixture(hours: number): DashboardData {
  const days = Math.ceil(hours / 24)
  const daily = Array.from({ length: days }, (_, index) => ({
    ...onlineData[index % onlineData.length],
    timestamp: new Date(baseTimestamp - (days - 1 - index) * hour * 24).toISOString(),
    requests: 100 + ((index * 31) % 160),
    input_tokens: 28500 + ((index * 900) % 17300),
    output_tokens: 9600 + ((index * 420) % 12400),
    cost: 1.23 + (index % 4) * 0.52,
  }))
  const rows = hours === 24 ? onlineData : daily
  const inputTokens = rows.reduce((total, row) => total + row.input_tokens, 0)
  const outputTokens = rows.reduce((total, row) => total + row.output_tokens, 0)
  const requests = rows.reduce((total, row) => total + row.requests, 0)
  const cost = rows.reduce((total, row) => total + row.cost, 0)
  return {
    hourly_data: onlineData,
    daily_data: daily,
    model_stats: [],
    recent_activity: activities,
    summary: {
      total_requests: requests,
      total_messages: requests * 2,
      total_replies: requests - 2,
      input_tokens: inputTokens,
      output_tokens: outputTokens,
      total_tokens: inputTokens + outputTokens,
      avg_response_time: 0.87,
      total_cost: cost,
      online_time: hours * 2700,
      cache_hit_rate: 0.4,
      cache_hit_tokens: Math.round(inputTokens * 0.4),
      cache_miss_tokens: Math.round(inputTokens * 0.6),
      core_cache_hit_rate: 0.33,
      core_cache_hit_tokens: Math.round(inputTokens * 0.33),
      core_cache_miss_tokens: Math.round(inputTokens * 0.67),
      cost_per_hour: cost / hours,
      tokens_per_hour: (inputTokens + outputTokens) / hours,
    },
  }
}

const chartFixtures = new Map([24, 168, 720].map((hours) => [hours, dashboardFixture(hours)]))

type RuntimeState = 'running' | 'stopped' | 'loading' | 'unknown'

function ObservationSurface({ children }: { children: ReactNode }) {
  const { resolvedTheme } = useContext(ThemeProviderContext)
  return (
    <div className="orchis-ui" data-home-page="true" data-theme={resolvedTheme}>
      {children}
    </div>
  )
}

function PreviewStatus({
  state = 'running',
  empty = false,
}: {
  state?: RuntimeState
  empty?: boolean
}) {
  const { resolvedTheme } = useContext(ThemeProviderContext)
  const unknown = state === 'unknown' || state === 'loading'
  return (
    <OnlineStatusFlipCard
      className="orchis-observation-status-flip"
      onlineData={empty ? [] : onlineData}
    >
      <OrchisStatusFace
        state={state}
        evolved={resolvedTheme === 'dark'}
        updatedAt={state === 'unknown' ? baseTimestamp : null}
        uptime={state === 'running' ? 43380 : 0}
        visual={unknown ? null : true}
        memory={unknown ? null : false}
      />
    </OnlineStatusFlipCard>
  )
}

function StatusArea(props: { state?: RuntimeState; empty?: boolean }) {
  return (
    <div data-orchis-status-scope="true">
      <PreviewStatus {...props} />
    </div>
  )
}

function ObservationHero({
  state = 'running',
  empty = false,
  hidden = false,
}: {
  state?: RuntimeState
  empty?: boolean
  hidden?: boolean
}) {
  const { resolvedTheme } = useContext(ThemeProviderContext)
  const heroRef = useRef<HTMLElement>(null)
  const compact = useMediaQuery(MOBILE_LAYOUT_MEDIA_QUERY)
  const [updatedAt, setUpdatedAt] = useState(baseTimestamp)
  const [editing, setEditing] = useState(false)

  const actions = (
    <>
      <Button
        type="button"
        size="sm"
        variant={compact ? 'outline' : 'ghost'}
        onClick={() => setEditing(!editing)}
      >
        <OrchisGameIcon name="/config/prompts" />
        {editing ? '完成编辑' : '编辑卡片'}
      </Button>
      <Button
        type="button"
        size="sm"
        variant={compact ? 'outline' : 'ghost'}
        onClick={() => setUpdatedAt(Date.now())}
      >
        <OrchisGameIcon name="refresh" />
        刷新数据
      </Button>
      {!compact && (
        <time dateTime={new Date(updatedAt).toISOString()}>
          状态更新于{' '}
          {new Intl.DateTimeFormat('zh-CN', { hour: '2-digit', minute: '2-digit' }).format(
            updatedAt
          )}
        </time>
      )}
    </>
  )
  return (
    <div data-observation-shell="true">
      <div data-orchis-home-shell="true">
        <div data-observation-home="true" data-editing={editing}>
          <div className="relative">
            <OrchisObservationHero
              theme={resolvedTheme}
              portraitHidden={hidden}
              heroRef={heroRef}
              status={<PreviewStatus state={state} empty={empty} />}
              actions={actions}
            />
          </div>
          <div className="mt-3 flex justify-end">
            <OrchisEvolutionButton displayContainer={heroRef} />
          </div>
        </div>
      </div>
    </div>
  )
}

function LloydMasks() {
  const { resolvedTheme } = useContext(ThemeProviderContext)
  const labels = { running: '运行中', stopped: '停止', loading: '加载中', unknown: '未知' }
  return (
    <ObservationSurface>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {(Object.keys(labels) as RuntimeState[]).map((state) => (
          <figure key={state} className="text-center">
            <div className="flex min-h-21 justify-center">
              <LloydDots state={state} evolved={resolvedTheme === 'dark'} />
            </div>
            <figcaption>{labels[state]}</figcaption>
          </figure>
        ))}
      </div>
    </ObservationSurface>
  )
}

function ObservationStatistics({
  state = 'data',
}: {
  state?: 'data' | 'zero' | 'empty' | 'large'
}) {
  const [timeRange, setTimeRange] = useState(24)
  const [details, setDetails] = useState(false)
  const fixture = chartFixtures.get(timeRange)!.summary
  const summary =
    state === 'empty'
      ? undefined
      : state === 'zero'
        ? {
            ...fixture,
            total_requests: 0,
            total_tokens: 0,
            total_cost: 0,
            avg_response_time: 0,
            online_time: 0,
            total_messages: 0,
          }
        : state === 'large'
          ? {
              ...fixture,
              total_requests: 123456789,
              total_tokens: 987654321,
              total_cost: 1234567.89,
              online_time: 123456789,
            }
          : fixture
  return (
    <div data-observation-shell="true">
      <div data-orchis-home-shell="true">
        <div data-observation-home="true">
          <div data-observation-board-row="true">
            <Board sections>
              <BoardGrid className="orchis-observation-grid">
                <BoardModule
                  code="USAGE"
                  title="统计概览"
                  span={12}
                  data-orchis-card="usage"
                  data-span="12"
                  actions={
                    <PeriodSwitch
                      value={timeRange}
                      label="统计时间范围"
                      onChange={setTimeRange}
                      themed
                    />
                  }
                >
                  <OrchisObservationMetrics
                    summary={summary}
                    pending="—"
                    footer={
                      <button
                        type="button"
                        data-board-link="true"
                        onClick={() => setDetails(!details)}
                      >
                        详细统计 →
                      </button>
                    }
                  />
                </BoardModule>
              </BoardGrid>
            </Board>
          </div>
        </div>
      </div>
      <Dialog open={details} onOpenChange={setDetails}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>详细统计</DialogTitle>
            <DialogDescription>当前为最近 {timeRange} 小时的统计预览。</DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function Icons({ navigation = true }: { navigation?: boolean }) {
  const icons = navigation
    ? [
        ['/', '主页'],
        ['/chat', '聊天'],
        ['/config/bot', '麦麦'],
        ['/config/model', '模型'],
        ['/resource/learning', '学习'],
        ['/plugins', '插件市场'],
        ['/logs', '日志'],
        ['/settings', '设置'],
        ['search', '搜索'],
        ['refresh', '刷新'],
        ['sidebar-collapse', '折叠'],
        ['sidebar-update', '更新'],
      ]
    : [
        ['trend', '请求趋势'],
        ['tokens', 'Token 消耗'],
        ['cost', '花费'],
        ['cache', '缓存'],
        ['uptime', '运行时长'],
        ['storage', '存储'],
        ['database', '数据库'],
        ['news', '资讯'],
      ]
  return (
    <ObservationSurface>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {icons.map(([name, label]) => (
          <div className="flex items-center gap-2" key={name}>
            <span className="flex size-6 shrink-0 items-center justify-center">
              {navigation ? (
                <OrchisGameIcon name={name} className="size-5" />
              ) : (
                <OrchisIcon name={name} />
              )}
            </span>
            {label}
          </div>
        ))}
      </div>
    </ObservationSurface>
  )
}

export const orchisHomeExamples: WorkbenchExample[] = [
  {
    id: 'orchis-observation-hero',
    name: '麦麦观察人物卡片与进化',
    category: '聊天与主题专用',
    source: 'components/orchis/OrchisObservationHero.tsx',
    styles: heroCss,
    assets: [...artwork, evolutionAudio],
    pages: ['/'],
    description:
      '观察首页的进化立绘、运行状态与在线图表。点击状态区翻面，点击进化切换当前预览的深浅配色。',
    states: [
      { id: 'running', label: '正在活动', render: () => <ObservationHero /> },
      { id: 'stopped', label: '已停止', render: () => <ObservationHero state="stopped" empty /> },
      { id: 'loading', label: '读取中', render: () => <ObservationHero state="loading" empty /> },
      {
        id: 'unknown',
        label: '刷新失败（上次成功时间）',
        render: () => <ObservationHero state="unknown" />,
      },
      { id: 'hidden', label: '隐藏立绘', render: () => <ObservationHero hidden /> },
    ],
  },
  {
    id: 'orchis-evolution-button',
    name: '进化与返回按钮',
    category: '按钮与操作',
    source: 'components/orchis/OrchisEvolutionButton.tsx',
    styles: heroCss,
    assets: [evolutionAudio],
    pages: ['/'],
    description:
      '检查进化按钮两种显示状态和切换动作。查看人物卡片的完整进化演出可打开「麦麦观察人物卡片与进化」。',
    states: [
      {
        id: 'default',
        label: '进化和返回',
        render: () => (
          <ObservationSurface>
            <OrchisEvolutionButton />
          </ObservationSurface>
        ),
      },
    ],
  },
  {
    id: 'orchis-status-flip',
    name: '运行状态与在线图表',
    category: '列表与数据',
    source: 'routes/home/OnlineStatusFlipCard.tsx',
    styles: homeCss,
    pages: ['/'],
    description: '点击运行状态，或用键盘 Enter / 空格翻到 24 小时图表，再次操作翻回。',
    states: [
      {
        id: 'populated',
        label: '有在线记录',
        render: () => (
          <ObservationSurface>
            <StatusArea />
          </ObservationSurface>
        ),
      },
      {
        id: 'empty',
        label: '无在线记录',
        render: () => (
          <ObservationSurface>
            <StatusArea empty state="stopped" />
          </ObservationSurface>
        ),
      },
    ],
  },
  {
    id: 'orchis-lloyd-dots',
    name: '洛伊德五孔面具',
    category: '聊天与主题专用',
    source: 'components/orchis/LloydDots.tsx',
    styles: [...homeCss, ...heroCss],
    pages: ['/'],
    description: '查看四种运行状态。切换深浅配色可对照两种灯序方向。',
    states: [{ id: 'states', label: '运行、停止、加载、未知', render: () => <LloydMasks /> }],
  },
  {
    id: 'orchis-icons',
    name: '麦之诗游戏图标',
    category: '导航与布局',
    source: 'components/orchis/OrchisGameIcon.tsx',
    assets: [`${assets}/hd`, `${assets}/observation`],
    styles: ['styles/orchis-light-icons.css'],
    description: '对照导航、操作和主页统计图标的两套配色。',
    states: [
      { id: 'navigation', label: '导航和操作', render: () => <Icons /> },
      { id: 'metrics', label: '主页读数', render: () => <Icons navigation={false} /> },
    ],
  },
  {
    id: 'orchis-observation-metrics',
    name: '麦麦观察统计概览',
    category: '列表与数据',
    source: 'components/orchis/OrchisObservationMetrics.tsx',
    styles: [...heroCss, 'styles/orchis-observation-metrics.css'],
    pages: ['/'],
    description: '复用麦麦观察主页的统计读数、外框和时间切换。检查六项指标、空数据、零值及大数值。',
    assets: [`${assets}/workspace/utx_base_common_frame.png`, `${assets}/hd/panel-frame.png`],
    states: [
      { id: 'data', label: '有统计数据', render: () => <ObservationStatistics /> },
      { id: 'zero', label: '零值', render: () => <ObservationStatistics state="zero" /> },
      { id: 'empty', label: '没有数据', render: () => <ObservationStatistics state="empty" /> },
      { id: 'large', label: '大数值', render: () => <ObservationStatistics state="large" /> },
    ],
  },
]
