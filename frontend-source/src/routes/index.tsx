import { Link } from '@tanstack/react-router'
import { AlertCircle, ArrowRight, ExternalLink, Pencil, RefreshCw, Settings } from 'lucide-react'
import { createContext, lazy, memo, Suspense, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { RestartOverlay } from '@/components/restart-overlay'
import { OrchisActivity } from '@/components/orchis/OrchisActivity'
import { OrchisDesktopPet } from '@/components/orchis/OrchisDesktopPet'
import { OrchisHero } from '@/components/orchis/OrchisHero'
import { NativeHomeContext, renderOrchisNativeCard } from '@/components/orchis/OrchisNativeCards'
import { OrchisStatusFace, orchisRuntimeState } from '@/components/orchis/OrchisStatusFace'
import { extendOrchisHomeCards, ORCHIS_HOME_LAYOUT_KEY, ORCHIS_COMPACT_LAYOUT_KEY } from '@/components/orchis/home-cards'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { ThinkingIllustration } from '@/components/ui/thinking-illustration'
import { MobilePageHeader } from '@/components/layout/MobilePageHeader'
import type { NewsItem } from '@/lib/news-api'
import { RestartProvider, useRestart } from '@/lib/restart-context'
import { ThemeProviderContext } from '@/lib/theme-context'
import { useLayoutVersionSetting } from '@/lib/layout-version'
import { openUpdateNotice } from '@/lib/update-notice-events'
import { cn } from '@/lib/utils'
import { APP_VERSION } from '@/lib/version'

import { useBotStatus } from './home/hooks/useBotStatus'
import { useDashboardData } from './home/hooks/useDashboardData'
import { useFeatureStatus } from './home/hooks/useFeatureStatus'
import { useLocalCacheMetrics } from './home/hooks/useLocalCacheMetrics'
import { useMaibotVersion } from './home/hooks/useMaibotVersion'
import { QuickShortcutsDialog } from './home/QuickShortcutsDialog'
import { OnlineStatusFlipCard } from './home/OnlineStatusFlipCard'
import { HitokotoEditorDialog } from './home/HitokotoEditorDialog'
import { HomeCardManager, type HomeCardDefinition } from './home/HomeCardManager'
import { NewsCard, NewsDialog } from './home/NewsCard'
import { useNews } from './home/hooks/useNews'
import { useNewsReadState } from './home/hooks/useNewsReadState'
import { NewsStrip } from './home/NewsStrip'
import { usePluginHomeCards } from './home/hooks/usePluginHomeCards'
import { useQuickShortcuts } from './home/hooks/useQuickShortcuts'
import { useReviewStats } from './home/hooks/useReviewStats'
import {
  CostTrendCard,
  DailyStatisticsCard,
  ModelDetailsCard,
  ModelDistributionCard,
  PromptCacheCard,
  RequestTrendCard,
  StatisticsOverviewCard,
  TokenTrendCard,
} from './home/StatisticsCards'
import type { TimeSeriesData } from './home/types'

const ExpressionReviewer = lazy(() =>
  import('@/components/expression-reviewer').then((module) => ({
    default: module.ExpressionReviewer,
  }))
)
const OrchisQuickChat = lazy(() =>
  import('@/components/orchis/OrchisQuickChat').then((module) => ({ default: module.OrchisQuickChat }))
)

const BotRuntimeContext = createContext<Pick<ReturnType<typeof useBotStatus>, 'botStatus' | 'isBotStatusLoading' | 'botStatusRequestFailed' | 'botStatusUpdatedAt'>>({
  botStatus: null,
  botStatusRequestFailed: false,
  botStatusUpdatedAt: null,
  isBotStatusLoading: true,
})

// 运行状态单独订阅；轮询只更新状态卡，版本变化才通知首页其余部分。
// 主导出组件：包装 RestartProvider
export function IndexPage() {
  return <RestartProvider><HomeRuntime /></RestartProvider>
}

// 轮询必须在 RestartProvider 内部，避免同时重建重启上下文、唤醒首页订阅者。
function HomeRuntime() {
  const { botStatus, isBotStatusLoading, botStatusRequestFailed, botStatusUpdatedAt, fetchBotStatus } = useBotStatus()
  useEffect(() => { void fetchBotStatus(true) }, [fetchBotStatus])
  useEffect(() => {
    const refresh = () => { void fetchBotStatus(true) }
    window.addEventListener('maibot:dashboard-refresh', refresh)
    return () => window.removeEventListener('maibot:dashboard-refresh', refresh)
  }, [fetchBotStatus])
  const runtime = useMemo(() => ({ botStatus, isBotStatusLoading, botStatusRequestFailed, botStatusUpdatedAt }), [botStatus, isBotStatusLoading, botStatusRequestFailed, botStatusUpdatedAt])
  return (
    <BotRuntimeContext.Provider value={runtime}>
      <IndexPageContent botVersion={botStatus?.version} />
    </BotRuntimeContext.Provider>
  )
}

// 内部实现组件
type BotRuntimeState = 'loading' | 'running' | 'stopped' | 'unknown'

function BotActivityOrbit({ state }: { state: BotRuntimeState }) {
  return (
    <div
      aria-hidden="true"
      data-maibot-activity-orbit="true"
      data-state={state}
      className="relative h-[72px] w-[72px] shrink-0"
    >
      <span />
      <span />
      <span />
    </div>
  )
}

function FeatureStatusLight({
  disabledLabel,
  enabled,
  enabledLabel,
  label,
}: {
  disabledLabel: string
  enabled: boolean
  enabledLabel: string
  label: string
}) {
  return (
    <div
      data-dashboard-feature-status="true"
      data-enabled={enabled ? 'true' : 'false'}
      role="status"
      aria-label={`${label}：${enabled ? enabledLabel : disabledLabel}`}
      className="text-muted-foreground inline-flex min-w-0 items-center gap-2 text-xs font-medium"
    >
      <span
        data-dashboard-feature-status-light="true"
        className={cn(
          'h-2.5 w-2.5 shrink-0 rounded-none border-0 transition-[background-color,opacity]',
          enabled ? 'bg-primary opacity-100' : 'bg-muted-foreground/25 opacity-45'
        )}
      />
      <span className="truncate">{label}</span>
    </div>
  )
}

function BotStatusFlipCard({
  memoryEnabled,
  onlineData,
  visualEnabled,
}: {
  memoryEnabled: boolean | null
  onlineData: TimeSeriesData[]
  visualEnabled: boolean | null
}) {
  const { t } = useTranslation()
  const { resolvedTheme, themeConfig } = useContext(ThemeProviderContext)
  const { botStatus, isBotStatusLoading, botStatusRequestFailed, botStatusUpdatedAt } = useContext(BotRuntimeContext)
  const botRuntimeState: BotRuntimeState =
    isBotStatusLoading && !botStatus ? 'loading'
      : botStatus?.running === true ? 'running' : botStatus ? 'stopped' : 'unknown'
  const botRuntimeLabel = t(`home.botStatus.${botRuntimeState}`)
  const uptime = botStatus ? t('home.botStatus.uptime', {
    time: t('home.time.hoursMinutes', {
      hours: Math.floor(botStatus.uptime / 3600),
      minutes: Math.floor((botStatus.uptime % 3600) / 60),
    }),
  }) : null
  const cardClassName =
    'relative z-10 h-full overflow-hidden transition-[border-color,background-color,box-shadow] duration-300'
  if (themeConfig.dashboardStyle === 'orchis') {
    return <div data-orchis-status-scope="true">
      <OnlineStatusFlipCard retainAcrossLayouts onlineData={onlineData} className="orchis-observation-status-flip">
        <OrchisStatusFace
          state={orchisRuntimeState(botStatus?.running, isBotStatusLoading, botStatusRequestFailed)}
          evolved={resolvedTheme === 'dark'} uptime={botStatus?.uptime ?? null} updatedAt={botStatusUpdatedAt}
          memory={memoryEnabled} visual={visualEnabled}
        />
      </OnlineStatusFlipCard>
    </div>
  }
  return (
    <OnlineStatusFlipCard onlineData={onlineData}>
      <span
        aria-hidden="true"
        data-maibot-status-glow="true"
        className="pointer-events-none absolute -inset-4 z-0 rounded-[1.5rem]"
      />
      <Card data-maibot-status-surface="true" className={cardClassName}>
        <CardContent
          data-home-titleless-content="true"
          data-maibot-status-card-content="true"
          className="p-3 sm:p-3"
        >
          <div className="space-y-2">
            <div data-maibot-runtime-status="true" className="flex items-center gap-2.5">
              <BotActivityOrbit state={botRuntimeState} />
              <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
                <div
                  data-maibot-runtime-label="true"
                  className={cn(
                    'min-w-0 text-[32px] leading-none font-black tracking-[-0.05em] whitespace-nowrap',
                    botRuntimeState === 'running' && 'text-primary',
                    botRuntimeState === 'stopped' && 'text-destructive',
                    botRuntimeState !== 'running' &&
                      botRuntimeState !== 'stopped' &&
                      'text-muted-foreground'
                  )}
                >
                  {botRuntimeLabel}
                </div>
                {uptime && (
                  <div
                    data-maibot-runtime-uptime="true"
                    className="text-muted-foreground shrink-0 text-left text-xs font-bold tracking-tight whitespace-nowrap tabular-nums"
                  >
                    {uptime}
                  </div>
                )}
              </div>
            </div>
            <div
              data-maibot-feature-lights="true"
              className="grid grid-cols-2 gap-2 border-t pt-2"
            >
              <FeatureStatusLight
                disabledLabel={t('home.botStatus.disabled')}
                enabled={visualEnabled === true}
                enabledLabel={t('home.botStatus.enabled')}
                label={t('home.botStatus.visualEnabled')}
              />
              <FeatureStatusLight
                disabledLabel={t('home.botStatus.disabled')}
                enabled={memoryEnabled === true}
                enabledLabel={t('home.botStatus.enabled')}
                label={t('home.botStatus.memoryEnabled')}
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </OnlineStatusFlipCard>
  )
}

function formatStorageBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return '0 B'
  }
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  const unitIndex = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  const value = bytes / 1024 ** unitIndex
  return `${value.toFixed(value >= 10 || unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`
}

const IndexPageContent = memo(function IndexPageContent({ botVersion }: { botVersion: string | undefined }) {
  const { i18n, t } = useTranslation()
  const { themeConfig, resolvedTheme } = useContext(ThemeProviderContext)
  const isOrchis = themeConfig.dashboardStyle === 'orchis'
  const layoutVersion = useLayoutVersionSetting()
  const nativeLayoutKey = layoutVersion === 'observation' ? ORCHIS_COMPACT_LAYOUT_KEY : ORCHIS_HOME_LAYOUT_KEY
  const [chatDraft, setChatDraft] = useState('')
  const [chatPending, setChatPending] = useState(false)
  const chatDraftRevision = useRef(0)
  const { triggerRestart, isRestarting } = useRestart()

  // 各数据源领域 hook（页面逻辑下沉，主文件退化为薄渲染层）
  const {
    dashboardData,
    error: dashboardError,
    loading,
    loadingProgress,
    fetchDashboardData,
  } = useDashboardData()
  const { featureStatus, fetchFeatureStatus } = useFeatureStatus()
  const { localCacheStats, isLocalCacheStatsLoading, fetchLocalCacheStats } = useLocalCacheMetrics()
  const { uncheckedCount, fetchReviewStats } = useReviewStats()
  const {
    hitokoto,
    hitokotoLoading,
    hitokotoSettings,
    versionCompatibility,
    fetchHitokoto,
    saveHitokotoSettings,
  } = useMaibotVersion()
  const { pluginHomeCards } = usePluginHomeCards()
  const newsState = useNews()
  const newsReadState = useNewsReadState()
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null)
  const openNews = (item: NewsItem) => {
    newsReadState.markRead(item)
    setSelectedNews(item)
  }

  const [isReviewerOpen, setIsReviewerOpen] = useState(false)
  const [hitokotoEditorOpen, setHitokotoEditorOpen] = useState(false)
  const [storageDisplayMode, setStorageDisplayMode] = useState<'size' | 'count'>('size')

  const handleRestart = useCallback(async () => {
    await triggerRestart()
  }, [triggerRestart])

  const openReviewer = useCallback(() => setIsReviewerOpen(true), [])

  const quickShortcuts = useQuickShortcuts({
    isRestarting,
    handleRestart,
    uncheckedCount,
    onOpenReviewer: openReviewer,
  })
  const { selectedQuickShortcuts, setQuickShortcutDialogOpen } = quickShortcuts

  // 初始加载各数据源
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- 挂载时拉取仪表盘各数据源 */
    fetchDashboardData()
    fetchHitokoto()
    fetchFeatureStatus()
    fetchLocalCacheStats()
    fetchReviewStats()
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [
    fetchDashboardData,
    fetchHitokoto,
    fetchFeatureStatus,
    fetchLocalCacheStats,
    fetchReviewStats,
  ])

  if (dashboardError && !dashboardData) {
    return (
      <div className="flex h-[calc(100vh-200px)] items-center justify-center px-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <AlertCircle className="text-destructive mx-auto h-10 w-10" />
            <CardTitle>仪表盘加载失败</CardTitle>
            <CardDescription>{dashboardError}</CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <Button onClick={() => void fetchDashboardData(true)}>
              <RefreshCw className="mr-2 h-4 w-4" />
              重新加载
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (loading || !dashboardData) {
    return (
      <div className="flex h-[calc(100vh-200px)] items-center justify-center">
        <div className="w-full max-w-md space-y-6 px-4 text-center">
          <ThinkingIllustration size="lg" className="mx-auto" />
          <div className="space-y-2">
            <Progress value={loadingProgress} className="h-2" />
            <p className="text-muted-foreground text-xs">{loadingProgress}%</p>
          </div>
        </div>
      </div>
    )
  }

  const localCacheDirectories = localCacheStats?.directories ?? []
  const imageCacheDirectory = localCacheDirectories.find((item) => item.key === 'images')
  const emojiCacheDirectory = localCacheDirectories.find((item) => item.key === 'emoji')
  const logCacheDirectory = localCacheDirectories.find((item) => item.key === 'logs')
  const imageCacheSize = imageCacheDirectory?.total_size ?? 0
  const emojiCacheSize = emojiCacheDirectory?.total_size ?? 0
  const logCacheSize = logCacheDirectory?.total_size ?? 0
  const databaseSize = localCacheStats?.database.total_size ?? 0
  const totalStorageSize =
    localCacheDirectories.reduce((total, item) => total + item.total_size, 0) + databaseSize
  const totalStorageFileCount =
    localCacheDirectories.reduce((total, item) => total + item.file_count, 0) +
    (localCacheStats?.database.files.length ?? 0)
  const totalStorageRecordCount = localCacheDirectories.reduce(
    (total, item) => total + item.db_records,
    0
  )
  const totalStorageTableCount = localCacheStats?.database.tables.length ?? 0
  const hasLocalCacheStats = localCacheStats !== null
  const storageDetails = [
    {
      key: 'images',
      label: t('home.storage.images'),
      size: imageCacheSize,
      detail: t('home.storage.files', { count: imageCacheDirectory?.file_count ?? 0 }),
    },
    {
      key: 'emoji',
      label: t('home.storage.emoji'),
      size: emojiCacheSize,
      detail: t('home.storage.filesAndRecords', {
        files: emojiCacheDirectory?.file_count ?? 0,
        records: emojiCacheDirectory?.db_records ?? 0,
      }),
    },
    {
      key: 'logs',
      label: t('home.storage.logs'),
      size: logCacheSize,
      detail: t('home.storage.files', { count: logCacheDirectory?.file_count ?? 0 }),
    },
    {
      key: 'database',
      label: t('home.storage.database'),
      size: databaseSize,
      detail: t('home.storage.databaseDetail', {
        files: localCacheStats?.database.files.length ?? 0,
        tables: localCacheStats?.database.tables.length ?? 0,
      }),
    },
  ]

  const homeCards: HomeCardDefinition[] = [
    {
      id: 'builtin:bot-status',
      title: t('home.botStatus.title'),
      width: 'small',
      category: 'status',
      source: 'builtin',
      render: () => (
        <BotStatusFlipCard
          memoryEnabled={featureStatus.memoryEnabled}
          onlineData={dashboardData.hourly_data}
          visualEnabled={featureStatus.visualEnabled}
        />
      ),
    },
    {
      id: 'builtin:quick-actions',
      title: t('home.quickActions.title'),
      width: 'medium',
      category: 'status',
      editLabel: t('home.quickActions.customize'),
      onEdit: () => setQuickShortcutDialogOpen(true),
      source: 'builtin',
      render: () => (
        <Card className="h-full">
          <CardContent
            data-home-titleless-content="true"
            className="relative flex flex-col justify-center py-3 sm:py-3"
          >
            {selectedQuickShortcuts.length === 0 ? (
              <div className="text-muted-foreground flex flex-col gap-3 rounded-lg border border-dashed p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
                <span>{t('home.quickActions.empty')}</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setQuickShortcutDialogOpen(true)}
                >
                  {t('home.quickActions.add')}
                </Button>
              </div>
            ) : (
              <div data-home-quick-actions-list="true" className="flex flex-wrap gap-2">
                {selectedQuickShortcuts.map((shortcut) => {
                  const Icon = shortcut.icon
                  const content = (
                    <>
                      <Icon
                        className={`h-4 w-4 ${shortcut.id === 'action:restart' && isRestarting ? 'animate-spin' : ''}`}
                      />
                      <span className="min-w-0 flex-1 truncate text-left">{shortcut.label}</span>
                      {shortcut.badge && (
                        <span
                          data-quick-action-badge="true"
                          className="ml-1 shrink-0 rounded-full bg-orange-500 px-1.5 py-0.5 text-xs text-white"
                        >
                          {shortcut.badge}
                        </span>
                      )}
                      {shortcut.external && <ExternalLink className="h-3.5 w-3.5 shrink-0" />}
                    </>
                  )

                  if (shortcut.href) {
                    const internalUrl = shortcut.external
                      ? null
                      : new URL(shortcut.href, window.location.origin)
                    return (
                      <Button
                        key={shortcut.id}
                        variant="outline"
                        size="sm"
                        asChild
                        className="max-w-[14rem] justify-start gap-2 overflow-hidden sm:max-w-[18rem]"
                      >
                        {internalUrl ? (
                          <Link
                            to={internalUrl.pathname}
                            search={Object.fromEntries(internalUrl.searchParams)}
                            hash={internalUrl.hash.slice(1)}
                            title={shortcut.label}
                          >
                            {content}
                          </Link>
                        ) : (
                          <a
                            href={shortcut.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={shortcut.label}
                          >
                            {content}
                          </a>
                        )}
                      </Button>
                    )
                  }

                  return (
                    <Button
                      key={shortcut.id}
                      variant="outline"
                      size="sm"
                      onClick={shortcut.action}
                      disabled={shortcut.disabled}
                      className="max-w-[14rem] justify-start gap-2 overflow-hidden sm:max-w-[18rem]"
                      title={shortcut.label}
                    >
                      {content}
                    </Button>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      ),
    },
    {
      id: 'builtin:stats-overview',
      title: t('home.stats.overviewTitle'),
      description: t('home.stats.overviewDesc'),
      width: 'large',
      allowedWidths: ['large', 'wide', 'full'],
      preferredHeight: 'low',
      category: 'statistics',
      source: 'builtin',
      render: () => <StatisticsOverviewCard />,
    },
    {
      id: 'builtin:news',
      title: t('home.news.title'),
      description: t('home.news.description'),
      width: 'small',
      allowedWidths: ['small', 'medium', 'large'],
      preferredHeight: 'low',
      category: 'status',
      source: 'builtin',
      render: () => <NewsCard newsState={newsState} readState={newsReadState} onOpen={openNews} />,
    },
    {
      id: 'builtin:prompt-cache',
      title: t('home.cache.title'),
      description: t('home.cache.description'),
      width: 'medium',
      allowedWidths: ['medium', 'large'],
      preferredHeight: 'low',
      category: 'statistics',
      source: 'builtin',
      render: () => <PromptCacheCard />,
    },
    {
      id: 'builtin:request-trend',
      title: t('home.charts.requestTrend'),
      description: t('home.charts.requestTrendDescCompact'),
      width: 'large',
      allowedWidths: ['large', 'wide', 'full'],
      preferredHeight: 'high',
      category: 'statistics',
      source: 'builtin',
      render: () => <RequestTrendCard />,
    },
    {
      id: 'builtin:token-trend',
      title: t('home.charts.tokenUsage'),
      description: t('home.charts.tokenUsageSplitDesc'),
      width: 'large',
      allowedWidths: ['large', 'wide', 'full'],
      preferredHeight: 'high',
      category: 'statistics',
      source: 'builtin',
      render: () => <TokenTrendCard />,
    },
    {
      id: 'builtin:cost-trend',
      title: t('home.charts.costTrend'),
      description: t('home.charts.costTrendDesc'),
      width: 'large',
      allowedWidths: ['large', 'wide', 'full'],
      preferredHeight: 'high',
      category: 'statistics',
      source: 'builtin',
      defaultHidden: true,
      render: () => <CostTrendCard />,
    },
    {
      id: 'builtin:model-distribution',
      title: t('home.charts.modelDistribution'),
      description: t('home.charts.modelDistributionCardDesc'),
      width: 'large',
      allowedWidths: ['large', 'wide'],
      preferredHeight: 'high',
      category: 'analysis',
      source: 'builtin',
      defaultHidden: true,
      render: () => <ModelDistributionCard />,
    },
    {
      id: 'builtin:model-details',
      title: t('home.charts.modelDetails'),
      description: t('home.charts.modelDetailsTokenDesc'),
      width: 'large',
      allowedWidths: ['large', 'wide', 'full'],
      preferredHeight: 'high',
      category: 'analysis',
      source: 'builtin',
      defaultHidden: true,
      render: () => <ModelDetailsCard />,
    },
    {
      id: 'builtin:daily-statistics',
      title: t('home.charts.dailyStats'),
      description: t('home.charts.dailyStatsRangeDesc'),
      width: 'full',
      allowedWidths: ['wide', 'full'],
      preferredHeight: 'high',
      category: 'analysis',
      source: 'builtin',
      defaultHidden: true,
      render: () => <DailyStatisticsCard />,
    },
    {
      id: 'builtin:storage',
      title: t('home.storage.title'),
      width: 'large',
      category: 'status',
      source: 'builtin',
      render: () => (
        <Card className="h-full xl:self-stretch">
          <CardContent
            data-home-titleless-content="true"
            className="relative flex h-full flex-col pt-4 sm:pt-5"
          >
            <button
              type="button"
              className="text-muted-foreground/55 hover:text-muted-foreground absolute top-2.5 right-3 flex items-center gap-1 text-[10px] transition-colors"
              aria-label={t('home.storage.switchDisplay')}
              onClick={() => setStorageDisplayMode((mode) => (mode === 'size' ? 'count' : 'size'))}
            >
              <span
                className={cn(
                  'transition-colors',
                  storageDisplayMode === 'size' && 'text-primary font-semibold'
                )}
              >
                {t('home.storage.sizeMode')}
              </span>
              <span aria-hidden="true">/</span>
              <span
                className={cn(
                  'transition-colors',
                  storageDisplayMode === 'count' && 'text-primary font-semibold'
                )}
              >
                {t('home.storage.countMode')}
              </span>
            </button>
            <div className="flex h-full flex-col gap-3">
              <div className="pr-20">
                <div
                  className={cn(
                    'font-bold',
                    storageDisplayMode === 'size' ? 'text-2xl' : 'text-base'
                  )}
                >
                  {hasLocalCacheStats
                    ? storageDisplayMode === 'size'
                      ? formatStorageBytes(totalStorageSize)
                      : t('home.storage.countSummary', {
                          files: totalStorageFileCount,
                          records: totalStorageRecordCount,
                          tables: totalStorageTableCount,
                        })
                    : isLocalCacheStatsLoading
                      ? t('home.storage.reading')
                      : '-'}
                </div>
                {!hasLocalCacheStats && (
                  <p className="text-muted-foreground mt-1 text-xs">
                    {isLocalCacheStatsLoading
                      ? t('home.storage.readingDescription')
                      : t('home.storage.unavailable')}
                  </p>
                )}
              </div>
              {hasLocalCacheStats && (
                <div
                  data-home-storage-details="true"
                  className="grid flex-1 grid-cols-1 content-center gap-x-7 gap-y-4 lg:grid-cols-2"
                >
                  {storageDetails.map((item) => {
                    const percent = totalStorageSize > 0 ? (item.size / totalStorageSize) * 100 : 0
                    const visiblePercent = item.size > 0 ? Math.max(percent, 2) : 0
                    return (
                      <div
                        key={item.key}
                        data-home-storage-row="true"
                        className={cn(
                          'min-w-0 text-sm',
                          storageDisplayMode === 'size'
                            ? 'grid grid-cols-[auto_1fr_auto] items-baseline gap-x-3 gap-y-2'
                            : 'flex items-baseline justify-between gap-3'
                        )}
                      >
                        <>
                          <span className="shrink-0 text-sm font-bold">{item.label}</span>
                          {storageDisplayMode === 'size' ? (
                            <>
                              <span className="text-primary text-base font-bold">
                                {formatStorageBytes(item.size)}
                              </span>
                              <span className="text-muted-foreground shrink-0 text-right text-sm font-medium tabular-nums">
                                {percent.toFixed(percent >= 10 ? 0 : 1)}%
                              </span>
                            </>
                          ) : (
                            <span className="text-muted-foreground min-w-0 truncate text-right text-sm font-medium">
                              {item.detail}
                            </span>
                          )}
                        </>
                        {storageDisplayMode === 'size' && (
                          <Progress value={visiblePercent} aria-label={`${item.label}存储占用`} className="col-span-3 min-w-0" />
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
              <div data-home-storage-action="true" className="mt-auto flex justify-end pt-1">
                <Link
                  to="/data-transfer"
                  hash="local-cache"
                  className="group text-muted-foreground hover:text-primary focus-visible:ring-ring inline-flex shrink-0 items-center gap-1.5 py-1 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
                >
                  <span>{t('home.storage.manage')}</span>
                  <ArrowRight className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" />
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      ),
    },
    {
      id: 'builtin:hitokoto',
      title: t('home.hitokoto.title'),
      width: 'full',
      category: 'status',
      editLabel: t('home.hitokoto.edit'),
      onEdit: () => setHitokotoEditorOpen(true),
      source: 'builtin',
      variant: 'separator',
      render: () => (
        <div
          data-home-hitokoto="true"
          className={cn(
            'bg-muted/20 flex h-full w-full items-center gap-3 rounded-lg px-4',
            themeConfig.dashboardStyle !== 'future-retro' &&
              'border-muted-foreground/30 border border-dashed'
          )}
        >
          <div className="min-w-0 flex-1">
            {hitokotoLoading ? (
              <Skeleton className="h-5 w-full" />
            ) : hitokoto ? (
              <p
                className={cn(
                  'text-muted-foreground truncate',
                  themeConfig.dashboardStyle === 'future-retro'
                    ? 'text-[1.05rem] font-medium tracking-wide'
                    : 'text-sm italic'
                )}
                style={
                  themeConfig.dashboardStyle === 'future-retro'
                    ? {
                        fontFamily: '"MaiRetroQuote", "Noto Serif SC", "SimSun", serif',
                        textShadow: '0 0.035em 0 hsl(var(--background))',
                      }
                    : undefined
                }
              >
                "{hitokoto.hitokoto}"{hitokoto.from ? ` —— ${hitokoto.from}` : ''}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            data-home-hitokoto-edit="true"
            aria-label={t('home.hitokoto.edit')}
            title={t('home.hitokoto.edit')}
            className="text-muted-foreground/55 hover:bg-accent/50 hover:text-foreground focus-visible:ring-ring flex h-7 w-7 shrink-0 items-center justify-center rounded-md transition-colors focus-visible:ring-2 focus-visible:outline-none"
            onClick={() => setHitokotoEditorOpen(true)}
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
        </div>
      ),
    },
  ]
  const firstRowCardIds = ['builtin:bot-status', 'builtin:quick-actions', 'builtin:storage']
  const hitokotoCardId = 'builtin:hitokoto'
  const orderedHomeCards = [
    ...firstRowCardIds
      .map((id) => homeCards.find((card) => card.id === id))
      .filter((card): card is HomeCardDefinition => card !== undefined),
    ...homeCards.filter((card) => card.id === hitokotoCardId),
    ...homeCards.filter((card) => !firstRowCardIds.includes(card.id) && card.id !== hitokotoCardId),
  ]
  const versionsMismatch =
    versionCompatibility?.status !== undefined && versionCompatibility.status !== 'compatible'
  const displayHomeCards = isOrchis
    ? extendOrchisHomeCards(orderedHomeCards, [
        {
          id: 'orchis:hero',
          title: '奥契丝',
          source: 'builtin',
          category: 'status',
          width: 'full',
          allowedWidths: ['wide', 'full'],
          preferredHeight: 'high',
          render: () => <OrchisHero />,
        },
        {
          id: 'orchis:quick-chat',
          title: '即时对话',
          source: 'builtin',
          category: 'status',
          width: 'large',
          allowedWidths: ['large', 'wide', 'full'],
          preferredHeight: 'high',
          render: () => (
            <Suspense fallback={<div role="status">正在加载对话…</div>}>
              <OrchisQuickChat />
            </Suspense>
          ),
        },
        {
          id: 'orchis:activity',
          title: '最近活动',
          source: 'builtin',
          category: 'analysis',
          width: 'wide',
          allowedWidths: ['large', 'wide', 'full'],
          preferredHeight: 'high',
          render: () => (
            <OrchisActivity
              activities={dashboardData.recent_activity ?? []}
              loading={loading}
              error={dashboardError}
              onRefresh={() => void fetchDashboardData(true)}
            />
          ),
        },
        {
          id: 'orchis:desktop-pet',
          title: '桌宠',
          source: 'builtin',
          category: 'status',
          width: 'medium',
          render: () => <OrchisDesktopPet />,
        },
      ])
    : orderedHomeCards
  const commandStrip = (
    <div
      data-home-command-strip="true"
      className={cn(
        'text-primary flex flex-wrap items-center gap-x-7 gap-y-2 font-sans font-black tracking-[0.12em] uppercase',
        versionsMismatch && 'text-amber-600 dark:text-amber-400'
      )}
    >
      <button
        type="button"
        data-home-version-button="true"
        className="inline-flex items-baseline gap-2"
        onClick={() => openUpdateNotice('maibot')}
      >
        <span className="text-[11px] tracking-[0.2em] opacity-70">
          {t('home.versionCard.maibotVersion')}
        </span>
        <span className="text-base">
          {botVersion ? `V${botVersion}` : t('home.versionCard.unknown')}
        </span>
      </button>
      <button
        type="button"
        data-home-version-button="true"
        className="inline-flex items-baseline gap-2"
        onClick={() => openUpdateNotice('console')}
      >
        <span className="text-[11px] tracking-[0.2em] opacity-70">
          {t('home.versionCard.consoleVersion')}
        </span>
        <span className="text-base">V{APP_VERSION}</span>
      </button>
      {versionsMismatch && <span className="text-sm">{t('home.versionCard.mismatch')}</span>}
      <NewsStrip news={newsState.news} readState={newsReadState} onOpen={openNews} />
      <span
        aria-hidden="true"
        data-home-version-stripes="true"
        className="ml-auto hidden min-w-24 flex-1 basis-40"
      >
        <svg
          data-home-version-spectrum="true"
          viewBox="0 0 1100 180"
          preserveAspectRatio="none"
        >
          <path data-spectrum-line="green" d="M0 84 H1100" />
          <path data-spectrum-line="gold" d="M0 90 H1100" />
          <path data-spectrum-line="orange" d="M0 96 H1100" />
        </svg>
      </span>
    </div>
  )
  // 移动端由 Layout 的 main 滚动，内层按内容撑高并允许滚动传递，避免拦截触摸滑动。
  return (
    <ScrollArea
      className="h-full max-lg:h-auto"
      viewportClassName="max-lg:h-auto max-lg:overscroll-auto"
      scrollbars="vertical"
    >
      <div
        data-home-page="true"
        data-theme={isOrchis ? resolvedTheme : undefined}
        className={isOrchis ? 'orchis-ui' : 'space-y-2 p-4 sm:space-y-4 sm:p-6'}
      >
        {isOrchis && <div className="orchis-home-body" aria-hidden="true" />}
        {dashboardError && (
          <Card className="border-destructive/50 bg-destructive/5">
            <CardContent className="flex flex-col gap-3 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-destructive flex min-w-0 items-center gap-2 text-sm">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span className="truncate">{dashboardError}</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="shrink-0"
                onClick={() => void fetchDashboardData(true)}
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                重新加载
              </Button>
            </CardContent>
          </Card>
        )}
        <MobilePageHeader
          eyebrow={new Intl.DateTimeFormat(i18n.resolvedLanguage ?? i18n.language, {
            month: 'long',
            day: 'numeric',
            weekday: 'long',
          }).format(new Date())}
          title={t('home.mobile.title')}
          trailing={
            <Link
              to="/settings"
              data-home-avatar-entry="true"
              aria-label={t('home.mobile.openSettings')}
              className="bg-muted text-foreground flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
            >
              <Settings className="h-[22px] w-[22px]" strokeWidth={1.7} aria-hidden="true" />
            </Link>
          }
        />
        {!isOrchis && commandStrip}

        <NewsDialog selectedNews={selectedNews} onClose={() => setSelectedNews(null)} />

        <NativeHomeContext.Provider value={{
          chatDraft, setChatDraft, chatDraftRevision, chatPending, setChatPending,
          shortcuts: selectedQuickShortcuts,
          customizeShortcuts: () => setQuickShortcutDialogOpen(true),
          storage: {
            available: hasLocalCacheStats, loading: isLocalCacheStatsLoading,
            size: totalStorageSize, files: totalStorageFileCount, records: totalStorageRecordCount,
            tables: totalStorageTableCount, details: storageDetails,
          },
          hitokoto, hitokotoLoading,
          newsState, isNewsUnread: newsReadState.isUnread, openNews,
        }}>
          <HomeCardManager
            key={isOrchis ? nativeLayoutKey : 'builtin'}
            cards={displayHomeCards}
            pluginCards={pluginHomeCards}
            layoutStorageKey={isOrchis ? nativeLayoutKey : undefined}
            controlsPortalId={isOrchis ? undefined : 'home-card-controls-bottom'}
            renderContent={isOrchis ? renderOrchisNativeCard : undefined}
            nativeMainHeader={isOrchis ? commandStrip : undefined}
            nativeSecondaryActions={isOrchis ? (
              <Button
                type="button"
                variant="outline" size="sm"
                onClick={() => {
                  window.dispatchEvent(new Event('maibot:dashboard-refresh'))
                  void fetchFeatureStatus()
                  void fetchLocalCacheStats()
                  void fetchReviewStats()
                }}
              >
                <RefreshCw aria-hidden="true" /> {t('observation.refreshData', '刷新数据')}
              </Button>
            ) : undefined}
          />
        </NativeHomeContext.Provider>
        {isOrchis ? (
          <footer className="orchis-home-footer">
            <span className="orchis-footer-signature">SHADOWVERSE · WORLDS BEYOND</span>
          </footer>
        ) : <div id="home-card-controls-bottom" className="flex justify-end pt-2" />}

        <QuickShortcutsDialog shortcuts={quickShortcuts} orchis={isOrchis} />

        {hitokotoEditorOpen && (
          <HitokotoEditorDialog
            initialSettings={hitokotoSettings}
            onOpenChange={setHitokotoEditorOpen}
            onSave={saveHitokotoSettings}
          />
        )}

        {/* 重启遮罩层 */}
        <RestartOverlay />

        {/* 表达方式审核器 */}
        {isReviewerOpen && (
          <Suspense fallback={null}>
            <ExpressionReviewer
              open
              onOpenChange={(open) => {
                setIsReviewerOpen(open)
                if (!open) {
                  // 关闭审核器时刷新统计
                  fetchReviewStats()
                }
              }}
            />
          </Suspense>
        )}
      </div>
    </ScrollArea>
  )
})
