/* eslint-disable react-refresh/only-export-components -- The catalog exports its sample descriptions together. */
import { useState } from 'react'
import { Bot, House, Logs, MessageSquare, SlidersHorizontal } from 'lucide-react'

import { MobileAddMenu } from '@/components/layout/MobileAddMenu'
import { MobilePageHeader } from '@/components/layout/MobilePageHeader'
import { MobileTabBarView } from '@/components/layout/MobileTabBar'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { useMediaQuery } from '@/hooks/use-media-query'
import type { StageStatusInfo } from '@/routes/monitor/use-maisaka-monitor'

import type { WorkbenchExample } from './types'

import type { MenuItem } from '@/components/layout/types'
const MOBILE_LAYOUT_MEDIA_QUERY = '(max-width: 1023.98px)'
const noAction = () => {}
const navItems: MenuItem[] = [
  { icon: House, path: '/', label: '主页', literalLabel: true },
  { icon: MessageSquare, path: '/chat', label: '麦麦聊天', literalLabel: true },
  { icon: Bot, path: '/config/bot', label: '麦麦配置', literalLabel: true },
  { icon: SlidersHorizontal, path: '/config/prompts', label: '提示词', literalLabel: true },
  { icon: Logs, path: '/logs', label: '完整运行日志与实时统计记录', literalLabel: true },
]

function PreviewSearch({ open, onChange }: { open: boolean; onChange: (open: boolean) => void }) {
  const [query, setQuery] = useState('')
  return (
    <Dialog open={open} onOpenChange={onChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>搜索示例</DialogTitle>
          <DialogDescription>筛选当前预览的导航项。</DialogDescription>
        </DialogHeader>
        <Input
          type="search"
          aria-label="查找导航项"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <ul className="space-y-2 text-sm">
          {navItems
            .filter(({ label }) => label.includes(query))
            .map(({ label, path }) => (
              <li key={path}>{label}</li>
            ))}
        </ul>
      </DialogContent>
    </Dialog>
  )
}

function MobileHeading({ settings = false }: { settings?: boolean }) {
  const isMobile = useMediaQuery(MOBILE_LAYOUT_MEDIA_QUERY)
  const [added, setAdded] = useState('')
  if (!isMobile)
    return <p className="text-muted-foreground text-sm">请选择手机或平板宽度查看移动页头。</p>
  return (
    <>
      <MobilePageHeader
        title={settings ? 'WebUI 设置' : '模型管理'}
        eyebrow={settings ? undefined : '管理'}
        back={{ to: '/', label: '返回' }}
        trailing={
          <MobileAddMenu
            label="添加"
            items={[
              { label: '添加模型', onSelect: () => setAdded('模型') },
              { label: '导入模型预设', onSelect: noAction, disabled: true },
            ]}
          />
        }
      />
      {added && (
        <p className="mt-4 text-sm" role="status">
          已添加示例{added}
        </p>
      )}
    </>
  )
}

const previewStatus: StageStatusInfo = {
  sessionId: 'preview-session',
  sessionName: '示例对话',
  stage: '规划回复',
  detail: '正在整理对话上下文',
  roundText: '',
  agentState: 'running',
  stageStartedAt: 0,
  updatedAt: 0,
}

function MobileNavigation({ live = false }: { live?: boolean }) {
  const [status, setStatus] = useState('')
  const [search, setSearch] = useState(false)
  const isMobile = useMediaQuery(MOBILE_LAYOUT_MEDIA_QUERY)
  if (!isMobile)
    return <p className="text-muted-foreground text-sm">请选择手机或平板宽度查看底部导航。</p>
  return (
    <>
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Allow keyboard scrolling in the dock preview. */}
      <div
        className="max-h-[60dvh] overflow-auto rounded border p-3"
        role="region"
        tabIndex={0}
        aria-label="模拟页面滚动"
      >
        <p className="text-muted-foreground text-sm">向下滚动收起底部导航，向上滚动重新展开。</p>
        {status && (
          <p className="mt-3 text-sm" role="status">
            {status}
          </p>
        )}
        <div aria-hidden="true" className="h-[72dvh]" />
      </div>
      <MobileTabBarView
        onSearch={() => setSearch(true)}
        live={
          live
            ? {
                status: previewStatus,
                sessionName: '示例对话',
                onOpen: () => setStatus('已选择示例对话'),
              }
            : undefined
        }
      />
      <PreviewSearch open={search} onChange={setSearch} />
    </>
  )
}

export const orchisShellExamples: WorkbenchExample[] = [
  {
    id: 'mobile-page-header',
    name: '移动页头与添加菜单',
    category: '导航与布局',
    source: 'components/layout/MobilePageHeader.tsx',
    pages: ['/settings', '/config/model'],
    styles: ['styles/mobile.css', 'styles/orchis-workspace.css'],
    description: '在手机或平板宽度检查大标题、返回键和添加菜单；设置页使用麦之诗标题材质。',
    states: [
      { id: 'settings', label: '设置页头', render: () => <MobileHeading settings /> },
      { id: 'manage', label: '管理页头', render: () => <MobileHeading /> },
    ],
  },
  {
    id: 'mobile-tabbar-dock',
    name: '移动端底部导航与实时条',
    category: '导航与布局',
    source: 'components/layout/MobileTabBar.tsx',
    styles: ['styles/mobile.css', 'styles/orchis-navigation.css'],
    description: '在手机或平板宽度检查快捷导航、搜索和实时对话条。滚动内容可试用展开与收起。',
    states: [
      { id: 'idle', label: '无实时活动', render: () => <MobileNavigation /> },
      { id: 'active', label: '有实时活动', render: () => <MobileNavigation live /> },
    ],
  },
]
