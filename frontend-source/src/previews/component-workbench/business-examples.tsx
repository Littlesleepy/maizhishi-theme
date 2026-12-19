import { useState } from 'react'

import { MemoryProgressIndicator } from '@/components/memory/MemoryProgressIndicator'
import { TooltipProvider } from '@/components/ui/tooltip'
import type { DataTransferJob } from '@/lib/data-transfer-api'
import type { NewsItem } from '@/lib/news-api'
import { TransferJobProgress } from '@/routes/data-transfer/TransferJobProgress'
import { NewsDialog } from '@/routes/home/NewsCard'
import { NewsStrip } from '@/routes/home/NewsStrip'
import { AboutTab } from '@/routes/settings/AboutTab'

import { AdaptersReview } from '../adapters-review'
import { ChatReview, ThinkingReview } from '../conversation-review'
import { DataTransferReview } from '../data-transfer-review'
import { EmojiReview } from '../emoji-review'
import { ExpressionReview } from '../expression-review'
import { JargonReview } from '../jargon-review'
import { PluginPagesReview } from '../plugin-pages-review'
import { SetupReview } from '../setup-review'
import {
  CSSExample,
  DynamicFieldsExample,
  HitokotoExample,
  LearningSwitchesExample,
  MemoryFactExample,
  ShortcutsExample,
} from './business-controls'
import { ModelListExample, ProviderListExample } from './business-models'
import {
  KnowledgeGraphExample,
  MemoryTabsExample,
  MemoryTimelineExample,
} from './business-memory'
import { PluginMarketCardExample } from './business-plugins'
import type { WorkbenchExample } from './types'
import './business-examples.css'

const news: NewsItem[] = [
  {
    id: 'release',
    title: 'WebUI 更新：设置主题与布局',
    summary: '新增界面风格与布局选项。',
    content:
      '### 自定义 WebUI\n\n- 在外观设置中切换浅色或深色。\n- 主题和布局可分别选择。',
    source: 'WebUI 公告',
    url: '',
    published_at: '2026-11-13T08:00:00+08:00',
    pinned: true,
  },
  {
    id: 'help',
    title: '维护指南：查看组件库并检查弹窗状态',
    summary: '可在组件工作台预览菜单、弹窗和表单。',
    content: '',
    source: 'WebUI 公告',
    url: '',
    published_at: '2026-11-12T08:00:00+08:00',
    pinned: false,
  },
]

function NewsExample({ single = false }: { single?: boolean }) {
  const [readIds, setReadIds] = useState<string[]>([])
  const [dismissed, setDismissed] = useState(false)
  const [active, setActive] = useState<NewsItem | null>(null)
  const markRead = (item: NewsItem) => setReadIds((ids) => [...ids, item.id])
  return (
    <div data-business-preview className="space-y-2">
      <NewsStrip
        news={single ? [news[0]] : news}
        readState={{
          isUnread: (item) => !readIds.includes(item.id),
          markRead,
          isStripDismissed: () => dismissed,
          dismissStrip: () => setDismissed(true),
        }}
        onOpen={(item) => {
          markRead(item)
          setActive(item)
        }}
      />
      <NewsDialog selectedNews={active} onClose={() => setActive(null)} />
    </div>
  )
}

const transferJob: DataTransferJob = {
  job_id: 'preview-export',
  kind: 'export',
  status: 'running',
  progress: 45,
  message: '正在导出示例备份',
  total_files: 120,
  processed_files: 54,
  total_bytes: 280_000_000,
  processed_bytes: 126_000_000,
  filename: 'maibot-data-example.zip',
  download_url: null,
  manifest: null,
  error: null,
}

const shared = [
  {
    id: 'data-transfer',
    name: '数据迁移工作区',
    category: '业务页面',
    source: 'routes/data-transfer/DataTransferWorkspace.tsx',
    description: '备份导出、恢复导入、文件选择和历史列表。任务仅在演示中运行。',
    pages: ['/data-transfer'],
    states: [
      {
        id: 'interactive',
        label: '模拟导入和导出',
        render: () => <DataTransferReview />,
      },
    ],
  },
  {
    id: 'adapters',
    name: '适配器配置与接收策略',
    category: '业务页面',
    source: 'routes/plugin-config/AdapterManagementView.tsx',
    description: '连接开关、运行状态、平台账号入口和群聊、私聊接收策略。',
    pages: ['/adapter-management'],
    states: [
      {
        id: 'interactive',
        label: '示例连接',
        render: () => <AdaptersReview />,
      },
    ],
  },
  {
    id: 'chat-workspace',
    name: '聊天工作区',
    category: '业务页面',
    source: 'routes/chat/MessageList.tsx',
    description:
      '会话侧栏、消息列表和可发送本地示例消息的输入区。可以切换到观察会话。',
    pages: ['/chat', '/chat/embed'],
    styles: ['styles/conversation.css'],
    states: [
      { id: 'interactive', label: '示例对话', render: () => <ChatReview /> },
    ],
  },
  {
    id: 'thinking-workspace',
    name: '思考轮次与聊天观察',
    category: '业务页面',
    source: 'routes/monitor/maisaka-monitor.tsx',
    description: '对话流中的展开收起、工具调用、上下文裁切和轮次状态。',
    pages: ['/chat', '/reasoning-process'],
    styles: ['styles/conversation.css'],
    states: [
      {
        id: 'interactive',
        label: '示例轮次',
        render: () => <ThinkingReview />,
      },
    ],
  },
  {
    id: 'expression-learning',
    name: '表达学习列表',
    category: '业务页面',
    source: 'routes/resource/expression/ExpressionList.tsx',
    description: '表达列表、搜索范围和启用状态。',
    pages: ['/resource/learning', '/resource/expression'],
    states: [
      {
        id: 'interactive',
        label: '示例表达',
        render: () => <ExpressionReview />,
      },
    ],
  },
  {
    id: 'jargon-learning',
    name: '黑话学习列表',
    category: '业务页面',
    source: 'routes/resource/jargon/JargonList.tsx',
    description: '黑话列表、解释、筛选与批量选择。',
    pages: ['/resource/learning', '/resource/jargon'],
    states: [
      { id: 'interactive', label: '示例黑话', render: () => <JargonReview /> },
    ],
  },
  {
    id: 'emoji-library',
    name: '表情包浏览器',
    category: '业务页面',
    source: 'routes/resource/emoji/EmojiBrowser.tsx',
    description: '搜索、筛选、分页、不同卡片尺寸和批量选择。',
    pages: ['/resource/learning', '/resource/emoji'],
    states: [
      { id: 'interactive', label: '示例表情', render: () => <EmojiReview /> },
    ],
  },
  {
    id: 'plugin-pages-settings',
    name: '插件页面设置',
    category: '业务页面',
    source: 'components/plugin-pages-settings.tsx',
    description: '插件页面排序、显示开关和刷新状态。',
    pages: ['/settings', '/extensions'],
    states: [
      {
        id: 'interactive',
        label: '示例插件页面',
        render: () => <PluginPagesReview />,
      },
    ],
  },
  {
    id: 'setup-wizard',
    name: '首次设置向导',
    category: '业务页面',
    source: 'routes/setup/SetupWizardLayout.tsx',
    description: '实际向导布局与密码表单，输入可触发本地校验。',
    pages: ['/setup'],
    states: [
      { id: 'interactive', label: '密码验证', render: () => <SetupReview /> },
    ],
  },
] satisfies WorkbenchExample[]

export const businessExamples: WorkbenchExample[] = [
  ...shared.map((example) => ({
    ...example,
    states: example.states.map((state) => ({
      ...state,
      render: () => (
        <TooltipProvider>
          <div data-business-preview>{state.render()}</div>
        </TooltipProvider>
      ),
    })),
  })),
  {
    id: 'plugin-market-card',
    name: '插件市场卡片',
    category: '业务组件',
    source: 'routes/plugins/PluginCard.tsx',
    description: '插件图标、兼容性、下载量、评分、点赞和安装动作。',
    pages: ['/plugins', '/plugins/embed'],
    styles: [
      'components/orchis/workbench/workbench.css',
      'styles/orchis-resources.css',
    ],
    states: [
      {
        id: 'ready',
        label: '待安装',
        render: () => <PluginMarketCardExample />,
      },
      {
        id: 'installed',
        label: '已安装、可更新',
        render: () => <PluginMarketCardExample state="installed" />,
      },
      {
        id: 'working',
        label: '安装中',
        render: () => <PluginMarketCardExample state="working" />,
      },
      {
        id: 'loading',
        label: '统计加载',
        render: () => <PluginMarketCardExample state="loading" />,
      },
      {
        id: 'error',
        label: '统计错误',
        render: () => <PluginMarketCardExample state="error" />,
      },
      {
        id: 'incompatible',
        label: '版本不兼容',
        render: () => <PluginMarketCardExample state="incompatible" />,
      },
      {
        id: 'long',
        label: '长标题',
        render: () => <PluginMarketCardExample state="long" />,
      },
    ],
  },
  {
    id: 'model-list',
    name: '模型表格与移动端卡片',
    category: '业务组件',
    source: 'routes/config/model/components/ModelTable.tsx',
    description:
      '同一份模型数据在桌面表格与手机卡片中呈现。可检索、编辑与模拟测试。',
    pages: ['/config/model'],
    styles: ['styles/model-library.css'],
    states: [
      { id: 'ready', label: '模型列表', render: () => <ModelListExample /> },
      {
        id: 'empty',
        label: '空列表',
        render: () => <ModelListExample state="empty" />,
      },
      {
        id: 'testing',
        label: '测试中',
        render: () => <ModelListExample state="testing" />,
      },
      {
        id: 'error',
        label: '测试失败',
        render: () => <ModelListExample state="error" />,
      },
    ],
  },
  {
    id: 'model-card-list',
    name: '移动端模型卡片',
    category: '业务组件',
    source: 'routes/config/model/components/ModelCardList.tsx',
    description: '切到手机宽度查看模型的卡片布局、状态和操作。',
    pages: ['/config/model'],
    styles: ['styles/model-library.css'],
    states: [
      { id: 'ready', label: '示例卡片', render: () => <ModelListExample /> },
      {
        id: 'empty',
        label: '空列表',
        render: () => <ModelListExample state="empty" />,
      },
    ],
  },
  {
    id: 'model-providers',
    name: '模型厂商选择区',
    category: '业务组件',
    source: 'routes/config/modelProvider/ProviderSidebar.tsx',
    description: '桌面厂商列表和较窄窗口的下拉选择框。',
    pages: ['/config/model'],
    styles: ['styles/model-library.css'],
    states: [
      { id: 'ready', label: '厂商列表', render: () => <ProviderListExample /> },
      {
        id: 'empty',
        label: '无厂商',
        render: () => <ProviderListExample empty />,
      },
    ],
  },
  {
    id: 'dynamic-config-form',
    name: '机器人配置表单',
    category: '业务组件',
    source: 'components/dynamic-form/DynamicConfigForm.tsx',
    description:
      '从配置定义生成文本、数值滑块、选项、开关、多行文本和只读字段。',
    pages: ['/config/bot', '/plugin-config'],
    states: [
      { id: 'ready', label: '已填写', render: () => <DynamicFieldsExample /> },
      {
        id: 'empty',
        label: '初始表单',
        render: () => <DynamicFieldsExample empty />,
      },
    ],
  },
  {
    id: 'global-learning-settings',
    name: '启用表达和黑话',
    category: '业务组件',
    source: 'routes/config/bot/GlobalLearningSettings.tsx',
    description: '成组开关，设置是否使用与学习表达和黑话。',
    pages: ['/config/bot'],
    states: [
      {
        id: 'enabled',
        label: '开启',
        render: () => <LearningSwitchesExample />,
      },
      {
        id: 'disabled',
        label: '关闭',
        render: () => <LearningSwitchesExample enabled={false} />,
      },
    ],
  },
  {
    id: 'component-css-editor',
    name: '组件 CSS 编辑器',
    category: '业务组件',
    source: 'components/component-css-editor.tsx',
    description:
      '实际 CSS 编辑器、语法高亮、只读样式与安全校验提示。内容只保存在预览中。',
    pages: ['/settings'],
    states: [
      { id: 'ready', label: '可编辑', render: () => <CSSExample /> },
      {
        id: 'warning',
        label: '规则警告',
        render: () => <CSSExample warning />,
      },
      { id: 'disabled', label: '只读', render: () => <CSSExample disabled /> },
    ],
  },
  {
    id: 'quick-shortcuts-dialog',
    name: '快捷入口配置',
    category: '业务组件',
    source: 'routes/home/QuickShortcutsDialog.tsx',
    description: '主页快捷入口的筛选、勾选和恢复默认值。',
    pages: ['/'],
    states: [
      { id: 'ready', label: '可选入口', render: () => <ShortcutsExample /> },
      {
        id: 'empty',
        label: '搜索未匹配',
        render: () => <ShortcutsExample empty />,
      },
    ],
  },
  {
    id: 'hitokoto-editor',
    name: '一言编辑',
    category: '业务组件',
    source: 'routes/home/HitokotoEditorDialog.tsx',
    description: '启用默认来源，新增、编辑和删除自定义一言。',
    pages: ['/'],
    states: [
      { id: 'ready', label: '已有一言', render: () => <HitokotoExample /> },
      {
        id: 'empty',
        label: '尚未新增',
        render: () => <HitokotoExample empty />,
      },
    ],
  },
  {
    id: 'online-news',
    name: '首页资讯条与详情对话框',
    category: '业务组件',
    source: 'routes/home/NewsStrip.tsx',
    description: '未读资讯轮播、下一条、单条关闭和 Markdown 公告正文。',
    pages: ['/'],
    states: [
      { id: 'multiple', label: '多条轮播', render: () => <NewsExample /> },
      { id: 'single', label: '一条资讯', render: () => <NewsExample single /> },
    ],
  },
  {
    id: 'transfer-job-progress',
    name: '迁移任务进度',
    category: '业务组件',
    source: 'routes/data-transfer/TransferJobProgress.tsx',
    description: '导入上传、导出处理、完成与失败提示。',
    pages: ['/data-transfer'],
    states: [
      {
        id: 'uploading',
        label: '上传中',
        render: () => <TransferJobProgress job={null} uploadProgress={38} />,
      },
      {
        id: 'running',
        label: '正在处理',
        render: () => <TransferJobProgress job={transferJob} />,
      },
      {
        id: 'completed',
        label: '成功',
        render: () => (
          <TransferJobProgress
            job={{
              ...transferJob,
              status: 'completed',
              progress: 100,
              message: '导出完成',
              processed_bytes: transferJob.total_bytes,
              processed_files: transferJob.total_files,
            }}
          />
        ),
      },
      {
        id: 'failed',
        label: '失败',
        render: () => (
          <TransferJobProgress
            job={{
              ...transferJob,
              status: 'failed',
              message: '导出失败',
              error: '示例错误：没有可读取的文件',
            }}
          />
        ),
      },
    ],
  },
  {
    id: 'memory-fact-editor',
    name: '记忆事实编辑',
    category: '业务组件',
    source: 'components/memory/MemoryFactEditorDialog.tsx',
    description: '事实归属、键、值和置信度等字段的实际编辑对话框。',
    pages: ['/resource/knowledge-base'],
    states: [
      { id: 'ready', label: '新增事实', render: () => <MemoryFactExample /> },
      {
        id: 'saving',
        label: '正在保存',
        render: () => <MemoryFactExample saving />,
      },
    ],
  },
  {
    id: 'memory-task-progress',
    name: '长期记忆任务进度',
    category: '业务组件',
    source: 'components/memory/MemoryProgressIndicator.tsx',
    description: '进度圆环、状态与步骤说明，以及队列中的紧凑版。',
    pages: ['/resource/knowledge-base'],
    states: [
      {
        id: 'busy',
        label: '处理中',
        render: () => (
          <MemoryProgressIndicator
            value={47}
            statusLabel="运行中"
            stepLabel="正在提取事实"
            detail="已完成 47/100 条"
            busy
          />
        ),
      },
      {
        id: 'completed',
        label: '成功',
        render: () => (
          <MemoryProgressIndicator
            value={100}
            statusLabel="已完成"
            stepLabel="记忆导入成功"
            tone="success"
          />
        ),
      },
      {
        id: 'failed',
        label: '失败',
        render: () => (
          <MemoryProgressIndicator
            value={47}
            statusLabel="导入失败"
            stepLabel="示例格式无法识别"
            tone="destructive"
          />
        ),
      },
      {
        id: 'compact',
        label: '紧凑',
        render: () => (
          <MemoryProgressIndicator
            value={65}
            statusLabel="运行中"
            stepLabel="正在生成索引"
            compact
          />
        ),
      },
    ],
  },
  {
    id: 'memory-mini-tabs',
    name: '长期记忆子标签',
    category: '业务组件',
    source: 'components/memory/MemoryMiniTabs.tsx',
    description: '长期记忆页面里的标签导航与激活状态。',
    pages: ['/resource/knowledge-base'],
    states: [
      { id: 'ready', label: '可切换', render: () => <MemoryTabsExample /> },
    ],
  },
  {
    id: 'memory-timeline-event',
    name: '记忆时间线详情',
    category: '业务组件',
    source: 'components/memory/MemoryTimelineEventDialog.tsx',
    description: '事件状态、画像版本差异和关联记录入口。',
    pages: ['/resource/knowledge-base'],
    states: [
      {
        id: 'profile',
        label: '画像变更',
        render: () => <MemoryTimelineExample />,
      },
    ],
  },
  {
    id: 'memory-knowledge-graph',
    name: '知识图谱',
    category: '业务组件',
    source: 'routes/resource/knowledge-graph/GraphVisualization.tsx',
    description: '知识图谱交互画布。支持查看节点，拖动和缩放。',
    pages: ['/resource/knowledge-graph', '/resource/knowledge-base'],
    states: [
      {
        id: 'ready',
        label: '示例图谱',
        render: () => <KnowledgeGraphExample />,
      },
      {
        id: 'empty',
        label: '空数据',
        render: () => <KnowledgeGraphExample empty />,
      },
    ],
  },
  {
    id: 'about-webui',
    name: '关于 WebUI',
    category: '业务页面',
    source: 'routes/settings/AboutTab.tsx',
    description: '项目链接、版本、作者及第三方组件介绍。',
    pages: ['/settings'],
    states: [{ id: 'ready', label: '关于页面', render: () => <AboutTab /> }],
  },
]
