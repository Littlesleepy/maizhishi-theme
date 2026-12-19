import { useContext, type ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowDownToLine, ArrowUpToLine, ChevronUp, Eraser } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { ConversationHeader } from '@/components/ui/conversation'
import { useLayoutVersion } from '@/lib/layout-version'
import { ThemeProviderContext } from '@/lib/theme-context'

/** 正式观察页和预览共用工具栏；导航使用图标，给记录区留出高度。 */
export function ObservationHeader({
  title, subtitle, tools, allExpanded, onToggleAll, autoScroll,
  onScrollToTop, onFindPreviousBotMessage, onScrollToBottom, onClearTimeline,
}: {
  title: ReactNode
  subtitle?: ReactNode
  tools: ReactNode
  allExpanded?: boolean
  onToggleAll?: () => void
  autoScroll: boolean
  onScrollToTop: () => void
  onFindPreviousBotMessage: () => void
  onScrollToBottom: () => void
  onClearTimeline: () => void
}) {
  const layoutVersion = useLayoutVersion()
  const { themeConfig } = useContext(ThemeProviderContext)
  const orchis = layoutVersion === 'observation' && themeConfig.dashboardStyle === 'orchis'
  const navigation = (
    <>
      {onToggleAll && (
        <Button variant="outline" size="sm" onClick={onToggleAll}>
          {allExpanded ? '全部收起' : '全部展开'}
        </Button>
      )}
      <Button variant="outline" size={orchis ? 'sm' : 'icon-sm'} aria-label="顶部" title="回到顶部" onClick={onScrollToTop}>
        {orchis ? '顶部' : <ArrowUpToLine />}
      </Button>
      <Button variant="outline" size={orchis ? 'sm' : 'icon-sm'} aria-label={orchis ? '上条麦麦消息' : '上条'} title="查找上条麦麦消息" onClick={onFindPreviousBotMessage}>
        {orchis ? '上条麦麦消息' : <ChevronUp />}
      </Button>
      <Button variant="outline" size={orchis ? 'sm' : 'icon-sm'} aria-label="底部" aria-pressed={orchis ? autoScroll : undefined} title="回到底部" onClick={onScrollToBottom}>
        {orchis ? '底部' : <ArrowDownToLine className={autoScroll ? 'text-primary' : undefined} />}
      </Button>
      <Button variant="outline" size={orchis ? 'sm' : 'icon-sm'} aria-label={orchis ? '清空记录' : '清空'} title="清空" onClick={onClearTimeline}>
        {orchis ? '清空记录' : <Eraser />}
      </Button>
    </>
  )

  if (orchis) {
    return (
      <header data-orchis-observe-header="">
        <div data-orchis-observe-title="">
          <div>
            <small>会话观察</small>
            <h1>{title}</h1>
            {subtitle && <div data-orchis-observe-status="">{subtitle}</div>}
          </div>
          <Link to="/">返回首页 ↗</Link>
        </div>
        <div data-orchis-observe-toolbar="">
          <div data-orchis-observe-actions="">{navigation}</div>
          <div data-orchis-observe-tabs="" role="group" aria-label="会话详情">{tools}</div>
        </div>
      </header>
    )
  }

  return (
    <ConversationHeader
      title={title}
      subtitle={subtitle}
      layout="toolbar"
      actions={navigation}
    >
      <Button variant="outline" size="sm" aria-pressed="true">思考记录</Button>
      {tools}
    </ConversationHeader>
  )
}
