/* eslint-disable react-refresh/only-export-components -- The catalog exports its sample descriptions together. */
import { useContext, useRef, useState, type ReactNode } from 'react'
import { BookOpen, Logs, MessageSquare, RefreshCw, Settings } from 'lucide-react'

import { LloydDots } from '@/components/orchis/LloydDots'
import { MobileTabBarView } from '@/components/layout/MobileTabBar'
import { useMediaQuery } from '@/hooks/use-media-query'
import { MOBILE_LAYOUT_MEDIA_QUERY } from '@/lib/layout-version'
import { OrchisActivity } from '@/components/orchis/OrchisActivity'
import { OrchisEvolutionButton } from '@/components/orchis/OrchisEvolutionButton'
import { OrchisGameIcon } from '@/components/orchis/OrchisGameIcon'
import { OrchisHero } from '@/components/orchis/OrchisHero'
import { OrchisHomeGrid } from '@/components/orchis/OrchisHomeGrid'
import { NativeHomeContext, renderOrchisNativeCard } from '@/components/orchis/OrchisNativeCards'
import { OrchisNativeChartView, OrchisNativeMetricsView } from '@/components/orchis/OrchisNativeCharts'
import { OrchisCompactObservationHero, OrchisObservationHero } from '@/components/orchis/OrchisObservationHero'
import { OrchisObservationMetrics } from '@/components/orchis/OrchisObservationMetrics'
import { NativePeriods, OrchisIcon, OrchisPanel, type FrameFamily } from '@/components/orchis/OrchisPrimitives'
import { OrchisStatusFace } from '@/components/orchis/OrchisStatusFace'
import { OrchisWorkspaceHeading } from '@/components/orchis/OrchisWorkspaceHeading'
import { Button } from '@/components/ui/button'
import { Board, BoardGrid, BoardModule } from '@/components/ui/board'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import type { NewsItem } from '@/lib/news-api'
import { ThemeProviderContext } from '@/lib/theme-context'
import { HitokotoEditorDialog } from '@/routes/home/HitokotoEditorDialog'
import { NewsDialog } from '@/routes/home/NewsCard'
import { OnlineStatusFlipCard } from '@/routes/home/OnlineStatusFlipCard'
import { QuickShortcutsDialog } from '@/routes/home/QuickShortcutsDialog'
import type { HitokotoSettings } from '@/routes/home/hooks/useMaibotVersion'
import type { DashboardData, QuickShortcutDefinition, RecentActivity, TimeSeriesData } from '@/routes/home/types'
import { PeriodSwitch } from '@/routes/observation/PeriodSwitch'

import type { WorkbenchExample } from './types'

const assets = '/themes/orchis/native/assets'
const homeCss = ['styles/orchis-demo.css', 'styles/orchis-bridge.css', 'styles/orchis-home.css']
const heroCss = ['styles/orchis-observation.css', 'styles/orchis-observation-layout.css']
const artwork = [`${assets}/orchis-day.jpg`, `${assets}/orchis-night.jpg`]
const evolutionAudio = `${assets}/audio/card-preview-evolve.wav`
const hour = 3_600_000
const baseTimestamp = Date.UTC(2026, 2, 10, 16)

const onlineData: TimeSeriesData[] = Array.from({ length: 24 }, (_, i) => ({
  timestamp: new Date(baseTimestamp + i * hour).toISOString(),
  online_seconds: i % 7 < 5 ? 2400 + 300 * (i % 4) : 300 * (i % 2),
  requests: 5 + (i * 7) % 19,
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

const sampleNews: NewsItem[] = [
  { id: 'notes', title: '仪表盘更新纪要', summary: '新增快捷操作及统计面板设置。', pinned: true },
  { id: 'themes', title: '主题更新说明', summary: '查看新版控件和配色。', pinned: false },
].map((entry, index) => ({
  ...entry,
  content: `## ${entry.title}\n\n${entry.summary}`,
  url: '',
  source: 'MaiBot',
  published_at: new Date(baseTimestamp - index * 24 * hour).toISOString(),
}))

function dashboardFixture(hours: number): DashboardData {
  const days = Math.ceil(hours / 24)
  const daily = Array.from({ length: days }, (_, index) => ({
    ...onlineData[index % onlineData.length],
    timestamp: new Date(baseTimestamp - (days - 1 - index) * hour * 24).toISOString(),
    requests: 100 + (index * 31) % 160,
    input_tokens: 28500 + (index * 900) % 17300,
    output_tokens: 9600 + (index * 420) % 12400,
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
      chat_cache_hit_rate: 0.33,
      chat_cache_hit_tokens: Math.round(inputTokens * 0.33),
      chat_cache_miss_tokens: Math.round(inputTokens * 0.67),
      cost_per_hour: cost / hours,
      tokens_per_hour: (inputTokens + outputTokens) / hours,
    },
  }
}

const chartFixtures = new Map([24, 168, 720].map((hours) => [hours, dashboardFixture(hours)]))

type RuntimeState = 'running' | 'stopped' | 'loading' | 'unknown'

function ClassicSurface({ children }: { children: ReactNode }) {
  const { resolvedTheme } = useContext(ThemeProviderContext)
  return <div className="orchis-ui" data-home-page="true" data-theme={resolvedTheme}>{children}</div>
}

function PreviewStatus({ state = 'running', empty = false }: { state?: RuntimeState; empty?: boolean }) {
  const { resolvedTheme } = useContext(ThemeProviderContext)
  const unknown = state === 'unknown' || state === 'loading'
  return <OnlineStatusFlipCard className="orchis-observation-status-flip" onlineData={empty ? [] : onlineData}>
    <OrchisStatusFace state={state} evolved={resolvedTheme === 'dark'} updatedAt={state === 'unknown' ? baseTimestamp : null}
      uptime={state === 'running' ? 43380 : 0} visual={unknown ? null : true} memory={unknown ? null : false} />
  </OnlineStatusFlipCard>
}

function ClassicStatus(props: { state?: RuntimeState; empty?: boolean }) {
  return <div data-orchis-status-scope="true"><PreviewStatus {...props} /></div>
}

function ObservationHero({ state = 'running', empty = false }: { state?: RuntimeState; empty?: boolean }) {
  const { resolvedTheme } = useContext(ThemeProviderContext)
  const heroRef = useRef<HTMLElement>(null)
  const compact = useMediaQuery(MOBILE_LAYOUT_MEDIA_QUERY)
  const [updatedAt, setUpdatedAt] = useState(baseTimestamp)
  const [editing, setEditing] = useState(false)

  const actions = (
    <>
      <Button type="button" size="sm" variant={compact ? 'outline' : 'ghost'} onClick={() => setEditing(!editing)}>
        <OrchisGameIcon name="/config/prompts" />
        {editing ? '完成编辑' : '编辑卡片'}
      </Button>
      <Button type="button" size="sm" variant={compact ? 'outline' : 'ghost'} onClick={() => setUpdatedAt(Date.now())}>
        <OrchisGameIcon name="refresh" />
        刷新数据
      </Button>
      {!compact && <time dateTime={new Date(updatedAt).toISOString()}>
        状态更新于 {new Intl.DateTimeFormat('zh-CN', { hour: '2-digit', minute: '2-digit' }).format(updatedAt)}
      </time>}
    </>
  )
  if (compact) return <ClassicSurface>
    <OrchisCompactObservationHero actions={actions} status={<ClassicStatus state={state} empty={empty} />} />
  </ClassicSurface>
  return (
    <div data-observation-shell="true">
      <div data-orchis-home-shell="true">
        <div data-observation-home="true" data-editing={editing}>
          <div className="relative">
            <OrchisObservationHero
              theme={resolvedTheme}
              heroRef={heroRef}
              status={<PreviewStatus state={state} empty={empty} />}
              actions={actions}
            />
          </div>
          <div className="mt-3 flex justify-end"><OrchisEvolutionButton displayContainer={heroRef} /></div>
        </div>
      </div>
    </div>
  )
}

function LloydMasks() {
  const { resolvedTheme } = useContext(ThemeProviderContext)
  const labels = { running: '运行中', stopped: '停止', loading: '加载中', unknown: '未知' }
  return (
    <ClassicSurface>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {(Object.keys(labels) as RuntimeState[]).map((state) => (
          <figure key={state} className="text-center">
            <div className="flex min-h-21 justify-center"><LloydDots state={state} evolved={resolvedTheme === 'dark'} /></div>
            <figcaption>{labels[state]}</figcaption>
          </figure>
        ))}
      </div>
    </ClassicSurface>
  )
}

const shortcutData: QuickShortcutDefinition[] = [
  { id: '/chat', category: 'system', label: '麦麦聊天', description: '与麦麦展开对话。', icon: MessageSquare },
  { id: '/logs', category: 'monitor', label: '查看日志', description: '查看运行记录。', icon: Logs },
  { id: '/settings', category: 'config', label: '外观设置', description: '调整界面样式。', icon: Settings },
  { id: '/resource/learning', category: 'resource', label: '学习管理', description: '查看麦麦学习内容。', icon: BookOpen },
]

type NativeCardId = 'quick-actions' | 'storage' | 'hitokoto' | 'news'

const initialQuoteSettings: HitokotoSettings = {
  defaultEnabled: true,
  customItems: [{ id: 'orchis-quote', content: '循着银线，与你再次相逢。', source: '麦之诗' }],
}

function ClassicBusiness({ kind, empty = false, loading = false }: {
  kind: NativeCardId; empty?: boolean; loading?: boolean
}) {
  const { themeConfig } = useContext(ThemeProviderContext)
  const available = !empty && !loading
  const [opened, setOpened] = useState(false)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(available ? shortcutData.map(({ id }) => id) : [])
  const [lastAction, setLastAction] = useState('')
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null)
  const [readNews, setReadNews] = useState<string[]>([])
  const [chatDraft, setChatDraft] = useState('')
  const [chatPending, setChatPending] = useState(false)
  const chatDraftRevision = useRef(0)
  const [updated, setUpdated] = useState(false)
  const [quoteSettings, setQuoteSettings] = useState(initialQuoteSettings)
  const [quoteIsEditable, setQuoteIsEditable] = useState(false)
  const quote = quoteSettings.customItems.find(({ content }) => content.trim())
  const customizeShortcuts = () => setOpened(true)
  const card = renderOrchisNativeCard({
    id: `builtin:${kind}`,
    title: kind,
    source: 'builtin',
    render: () => null,
    onEdit: kind === 'hitokoto' ? () => setQuoteIsEditable(true) : customizeShortcuts,
  })
  return (
    <NativeHomeContext.Provider value={{
      chatDraft, setChatDraft, chatDraftRevision, chatPending, setChatPending,
      shortcuts: shortcutData
        .filter(({ id }) => selected.includes(id))
        .map((item) => ({
          ...item,
          action: () => setLastAction(item.label),
          badge: item.id === '/logs' ? '2' : undefined,
        })),
      customizeShortcuts,
      storage: {
        available, loading, size: 1_220_000, files: 226, records: 83, tables: 8,
        details: [
          { key: 'images', label: '图片', size: 820_000, detail: '152 个文件' },
          { key: 'cache', label: '缓存', size: 400_000, detail: '74 个文件' },
        ],
      },
      hitokoto: available && quote ? { hitokoto: quote.content, from: quote.source } : null,
      hitokotoLoading: loading,
      newsState: {
        news: available ? sampleNews : null,
        isNewsLoading: loading,
        newsError: null,
        fetchNews: () => {
          setUpdated(true)
          return Promise.resolve()
        },
      },
      openNews: (item) => {
        setSelectedNews(item)
        setReadNews((ids) => [...ids, item.id])
      },
      isNewsUnread: ({ id }) => !readNews.includes(id),
    }}>
      <ClassicSurface>{card}</ClassicSurface>
      {lastAction && <p className="mt-2 text-sm" role="status">已选择 {lastAction}</p>}
      {updated && <p className="mt-2 text-sm" role="status">资讯已刷新</p>}
      {quoteIsEditable && (
        <HitokotoEditorDialog
          initialSettings={quoteSettings}
          onOpenChange={setQuoteIsEditable}
          onSave={(settings) => {
            setQuoteSettings(settings)
            return Promise.resolve()
          }}
        />
      )}
      <NewsDialog selectedNews={selectedNews} onClose={() => setSelectedNews(null)} />
      <QuickShortcutsDialog orchis={themeConfig.dashboardStyle === 'orchis'} shortcuts={{
        quickShortcutIds: selected,
        setQuickShortcutDialogOpen: setOpened,
        quickShortcutDialogOpen: opened,
        quickShortcutSearch: search,
        setQuickShortcutSearch: setSearch,
        isPluginShortcutsLoading: false,
        filteredQuickShortcutOptions: shortcutData.filter((item) => item.label.includes(search)),
        toggleQuickShortcut: (id, checked) => setSelected((ids) => checked ? [...ids, id] : ids.filter((value) => value !== id)),
        resetQuickShortcuts: () => setSelected(shortcutData.map(({ id }) => id)),
      }} />
    </NativeHomeContext.Provider>
  )
}

function ActivityPreview({ state = 'default' }: { state?: 'default' | 'empty' | 'loading' | 'error' }) {
  const [refreshed, setRefreshed] = useState(false)
  return (
    <ClassicSurface>
      <OrchisActivity
        activities={state === 'default' || refreshed ? activities : []}
        error={state === 'error' && !refreshed ? '读取活动记录失败。' : null}
        loading={state === 'loading'}
        onRefresh={() => setRefreshed(true)}
      />
    </ClassicSurface>
  )
}

function PanelFrames({ family }: { family: FrameFamily }) {
  const [period, setPeriod] = useState(24)
  return (
    <ClassicSurface>
      <OrchisPanel
        family={family}
        title="用量记录"
        icon="trend"
        actions={<NativePeriods hours={period} onChange={setPeriod} label="统计周期" />}
      >
        <p className="p-4">最近 {period === 24 ? '24 小时' : `${period / 24} 天`}的数据</p>
      </OrchisPanel>
    </ClassicSurface>
  )
}

function HomeStatistics({ kind, state = 'data' }: {
  kind?: 'requests' | 'tokens' | 'cost'
  state?: 'data' | 'empty' | 'loading' | 'error'
}) {
  const [timeRange, setTimeRange] = useState(24)
  const props = {
    timeRange,
    setTimeRange,
    dashboardData: state === 'data' ? chartFixtures.get(timeRange) ?? null : null,
    loading: state === 'loading',
    error: state === 'error' ? '统计数据读取失败。' : null,
  }
  return (
    <ClassicSurface>
      {kind ? <OrchisNativeChartView kind={kind} {...props} /> : <OrchisNativeMetricsView {...props} />}
    </ClassicSurface>
  )
}

function ObservationStatistics({ state = 'data' }: { state?: 'data' | 'zero' | 'empty' | 'large' }) {
  const [timeRange, setTimeRange] = useState(24)
  const [details, setDetails] = useState(false)
  const fixture = chartFixtures.get(timeRange)!.summary
  const summary = state === 'empty' ? undefined : state === 'zero'
    ? { ...fixture, total_requests: 0, total_tokens: 0, total_cost: 0, avg_response_time: 0, online_time: 0, total_messages: 0 }
    : state === 'large'
      ? { ...fixture, total_requests: 123456789, total_tokens: 987654321, total_cost: 1234567.89, online_time: 123456789 }
      : fixture
  return (
    <div data-observation-shell="true">
      <div data-orchis-home-shell="true">
        <div data-observation-home="true">
          <div data-observation-board-row="true">
            <Board sections>
              <BoardGrid className="orchis-observation-grid">
                <BoardModule code="USAGE" title="统计概览" span={12} data-orchis-card="usage" data-span="12"
                  actions={<PeriodSwitch value={timeRange} label="统计时间范围" onChange={setTimeRange} themed />}>
                  <OrchisObservationMetrics summary={summary} pending="—" footer={(
                    <button type="button" data-board-link="true" onClick={() => setDetails(!details)}>详细统计 →</button>
                  )} />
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

function HomeGrid({ editing = false }: { editing?: boolean }) {
  const [rowModes, setRowModes] = useState<Record<string, 'high' | 'low'>>({})
  return (
    <ClassicSurface>
      <OrchisHomeGrid
        editing={editing}
        mainHeader={<OrchisWorkspaceHeading title="主页" icon="/" />}
        items={[
          { id: 'orchis:hero', node: <OrchisHero /> },
          { id: 'builtin:bot-status', node: <ClassicStatus /> },
          { id: 'builtin:hitokoto', node: <ClassicBusiness kind="hitokoto" /> },
          { id: 'builtin:request-trend', node: <HomeStatistics kind="requests" /> },
          { id: 'orchis:activity', node: <ActivityPreview /> },
          { id: 'builtin:quick-actions', node: <ClassicBusiness kind="quick-actions" /> },
          { id: 'builtin:storage', node: <ClassicBusiness kind="storage" /> },
        ]}
        actions={<Button variant="ghost" size="sm"><RefreshCw />刷新数据</Button>}
        regions={{}}
        rowModes={rowModes}
        onRowMode={(id) => setRowModes((modes) => ({ ...modes, [id]: modes[id] === 'high' ? 'low' : 'high' }))}
      />
    </ClassicSurface>
  )
}

function Icons({ navigation = true }: { navigation?: boolean }) {
  const icons = navigation ? [
    ['/', '主页'], ['/chat', '聊天'], ['/config/bot', '麦麦'], ['/config/model', '模型'],
    ['/resource/learning', '学习'], ['/plugins', '插件市场'], ['/logs', '日志'], ['/settings', '设置'],
    ['search', '搜索'], ['refresh', '刷新'], ['sidebar-collapse', '折叠'], ['sidebar-update', '更新'],
  ] : [
    ['trend', '请求趋势'], ['tokens', 'Token 消耗'], ['cost', '花费'], ['cache', '缓存'],
    ['uptime', '运行时长'], ['storage', '存储'], ['database', '数据库'], ['news', '资讯'],
  ]
  return (
    <ClassicSurface>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {icons.map(([name, label]) => (
          <div className="flex items-center gap-2" key={name}>
            <span className="flex size-6 shrink-0 items-center justify-center">
              {navigation ? <OrchisGameIcon name={name} className="size-5" /> : <OrchisIcon name={name} />}
            </span>
            {label}
          </div>
        ))}
      </div>
    </ClassicSurface>
  )
}

const nativeCardExamples = [
  { kind: 'quick-actions', name: '主页快捷操作', empty: '无快捷入口' },
  { kind: 'storage', name: '主页存储管理', empty: '无可用存储信息' },
  { kind: 'hitokoto', name: '主页一言', empty: '空内容' },
  { kind: 'news', name: '主页资讯', empty: '暂无资讯' },
] as const

export const orchisHomeExamples: WorkbenchExample[] = [
  {
    id: 'orchis-observation-hero', name: '麦麦观察人物卡片与进化', category: '聊天与主题专用',
    source: 'components/orchis/OrchisObservationHero.tsx', styles: heroCss, assets: [...artwork, evolutionAudio], pages: ['/'],
    description: '观察首页的进化立绘、运行状态与在线图表。点击状态区翻面，点击进化切换当前预览的深浅配色。',
    states: [
      { id: 'running', label: '正在活动', render: () => <ObservationHero /> },
      { id: 'stopped', label: '已停止', render: () => <ObservationHero state="stopped" empty /> },
      { id: 'loading', label: '读取中', render: () => <ObservationHero state="loading" empty /> },
      { id: 'unknown', label: '刷新失败（上次成功时间）', render: () => <ObservationHero state="unknown" /> },
      { id: 'hidden', label: '窄屏隐藏立绘', render: () => <ClassicSurface><ClassicStatus /><MobileTabBarView onSearch={() => {}} /></ClassicSurface> },
    ],
  },
  {
    id: 'orchis-evolution-button', name: '进化与返回按钮', category: '按钮与操作',
    source: 'components/orchis/OrchisEvolutionButton.tsx', styles: heroCss, assets: [evolutionAudio], pages: ['/'],
    description: '检查进化按钮两种显示状态和切换动作。查看人物卡片的完整进化演出可打开「麦麦观察人物卡片与进化」。',
    states: [{ id: 'default', label: '进化和返回', render: () => <ClassicSurface><OrchisEvolutionButton /></ClassicSurface> }],
  },
  {
    id: 'orchis-classic-hero', name: '经典主页人物卡片', category: '聊天与主题专用',
    source: 'components/orchis/OrchisHero.tsx', styles: homeCss, assets: artwork, pages: ['/'],
    description: '经典主页的奥契丝立绘卡片。将视口设为手机宽度可查看紧凑版。',
    states: [{ id: 'default', label: '人物卡片', render: () => <ClassicSurface><OrchisHero /></ClassicSurface> }],
  },
  {
    id: 'orchis-status-flip', name: '运行状态与在线图表', category: '列表与数据',
    source: 'routes/home/OnlineStatusFlipCard.tsx', styles: homeCss, pages: ['/'],
    description: '点击运行状态，或用键盘 Enter / 空格翻到 24 小时图表，再次操作翻回。',
    states: [
      { id: 'populated', label: '有在线记录', render: () => <ClassicSurface><ClassicStatus /></ClassicSurface> },
      { id: 'empty', label: '无在线记录', render: () => <ClassicSurface><ClassicStatus empty state="stopped" /></ClassicSurface> },
    ],
  },
  {
    id: 'orchis-lloyd-dots', name: '洛伊德五孔面具', category: '聊天与主题专用',
    source: 'components/orchis/LloydDots.tsx', styles: [...homeCss, ...heroCss], pages: ['/'],
    description: '查看四种运行状态。切换深浅配色可对照两种灯序方向。',
    states: [{ id: 'states', label: '运行、停止、加载、未知', render: () => <LloydMasks /> }],
  },
  {
    id: 'orchis-panel-frames', name: '麦之诗卡片边框', category: '面板与容器',
    source: 'components/orchis/OrchisPrimitives.tsx', styles: homeCss, pages: ['/'],
    description: '四种主页边框材质及周期按钮。切换宽度比对四角和边线。',
    states: ([
      ['panel', '图表'],
      ['table', '表格'],
      ['utility', '工具'],
      ['story', '资讯'],
    ] as const).map(([family, label]) => ({ id: family, label, render: () => <PanelFrames family={family} /> })),
  },
  {
    id: 'orchis-icons', name: '麦之诗游戏图标', category: '导航与布局',
    source: 'components/orchis/OrchisGameIcon.tsx',
    assets: [`${assets}/hd`, `${assets}/observation`], styles: ['styles/orchis-light-icons.css'],
    description: '对照导航、操作和主页统计图标的两套配色。',
    states: [
      { id: 'navigation', label: '导航和操作', render: () => <Icons /> },
      { id: 'metrics', label: '主页读数', render: () => <Icons navigation={false} /> },
    ],
  },
  ...nativeCardExamples.map(({ kind, name, empty }) => ({
    id: `orchis-home-${kind}`, name, category: '面板与容器',
    source: 'components/orchis/OrchisNativeCards.tsx', styles: homeCss, pages: ['/'],
    description: '使用经典主页的正式组件和固定样例数据。',
    states: [
      { id: 'default', label: '有数据', render: () => <ClassicBusiness kind={kind} /> },
      { id: 'empty', label: empty, render: () => <ClassicBusiness kind={kind} empty /> },
      ...(kind === 'quick-actions' ? [] : [{ id: 'loading', label: '读取中', render: () => <ClassicBusiness kind={kind} loading /> }]),
    ],
  })),
  {
    id: 'orchis-home-metrics', name: '经典主页统计概览', category: '列表与数据',
    source: 'components/orchis/OrchisNativeCharts.tsx', styles: homeCss, pages: ['/'],
    description: '总请求、Token 消耗、花费、缓存和在线时长。可展开统计详情和时间范围。',
    states: [
      { id: 'data', label: '有统计数据', render: () => <HomeStatistics /> },
      { id: 'empty', label: '没有数据', render: () => <HomeStatistics state="empty" /> },
      { id: 'loading', label: '读取中', render: () => <HomeStatistics state="loading" /> },
      { id: 'error', label: '读取失败', render: () => <HomeStatistics state="error" /> },
    ],
  },
  {
    id: 'orchis-observation-metrics', name: '麦麦观察统计概览', category: '列表与数据',
    source: 'components/orchis/OrchisObservationMetrics.tsx',
    styles: [...heroCss, 'styles/orchis-observation-metrics.css'], pages: ['/'],
    description: '复用麦麦观察主页的统计读数、外框和时间切换。检查六项指标、空数据、零值及大数值。',
    assets: [`${assets}/workspace/utx_base_common_frame.png`, `${assets}/hd/panel-frame.png`],
    states: [
      { id: 'data', label: '有统计数据', render: () => <ObservationStatistics /> },
      { id: 'zero', label: '零值', render: () => <ObservationStatistics state="zero" /> },
      { id: 'empty', label: '没有数据', render: () => <ObservationStatistics state="empty" /> },
      { id: 'large', label: '大数值', render: () => <ObservationStatistics state="large" /> },
    ],
  },
  {
    id: 'orchis-home-charts', name: '主页趋势图与缩放', category: '列表与数据',
    source: 'components/orchis/OrchisNativeCharts.tsx', styles: homeCss, pages: ['/'],
    description: '展示趋势图、Token 堆叠柱状图和花费图。可切换统计周期、聚焦读数及缩放图表。',
    states: [
      { id: 'requests', label: '请求趋势', render: () => <HomeStatistics kind="requests" /> },
      { id: 'tokens', label: 'Token 消耗', render: () => <HomeStatistics kind="tokens" /> },
      { id: 'cost', label: '花费趋势', render: () => <HomeStatistics kind="cost" /> },
      { id: 'empty', label: '空图表', render: () => <HomeStatistics kind="requests" state="empty" /> },
    ],
  },
  {
    id: 'orchis-activity', name: '主页最近活动表格', category: '列表与数据',
    source: 'components/orchis/OrchisActivity.tsx', styles: homeCss, pages: ['/'],
    description: '检查时间与 Token 排序、模型和结果筛选。',
    states: ([
      ['default', '有记录'], ['empty', '无记录'], ['loading', '加载中'], ['error', '加载失败'],
    ] as const).map(([state, label]) => ({ id: state, label, render: () => <ActivityPreview state={state} /> })),
  },
  {
    id: 'orchis-classic-grid', name: '经典主页卡片布局', category: '导航与布局',
    source: 'components/orchis/OrchisHomeGrid.tsx', styles: homeCss, pages: ['/'],
    description: '使用实际网格检查卡片列数、编辑控件，以及不同尺寸下的顺序和高度。',
    states: [
      { id: 'default', label: '默认布局', render: () => <HomeGrid /> },
      { id: 'editing', label: '编辑行高', render: () => <HomeGrid editing /> },
    ],
  },
]
