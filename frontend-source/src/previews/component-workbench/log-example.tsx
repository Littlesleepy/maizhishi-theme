import { useId } from 'react'
import type { LogEntry } from '@/lib/log-websocket'
import { LogTerminalPane } from '@/routes/logs'
import type { WorkbenchExample } from './types'

const sample: LogEntry[] = [
  {
    id: 'start', timestamp: '2026-11-17T09:00:00+08:00', level: 'INFO',
    module: 'host', moduleDisplayName: '宿主', message: 'WebUI 组件预览已启动。',
  },
  {
    id: 'warn', timestamp: '2026-11-17T09:00:02+08:00', level: 'WARNING',
    module: 'adapter', moduleDisplayName: '适配器', message: '示例：等待适配器连接。',
  },
  {
    id: 'err', timestamp: '2026-11-17T09:00:03+08:00', level: 'ERROR',
    module: 'model', moduleDisplayName: '模型', message: '示例：模型尚未设置。\n请检查请求配置。',
  },
]
const empty: LogEntry[] = []

function Logs({ entries }: { entries: LogEntry[] }) {
  const toolbarId = useId()
  const statusId = useId()
  return (
    <div data-log-viewer="true" className="flex h-[28rem] min-w-0 flex-col gap-2">
      <div id={toolbarId} />
      <div id={statusId} />
      <div className="min-h-0 flex-1">
        <LogTerminalPane toolbarContainerId={toolbarId} statusContainerId={statusId} toolbarVisible sampleLogs={entries} />
      </div>
    </div>
  )
}

export const logExample: WorkbenchExample = {
  id: 'log-terminal',
  name: '日志终端与筛选工具栏',
  category: '列表与数据',
  source: 'routes/logs.tsx',
  description: '使用正式日志终端检查日志级别、来源、搜索、移动筛选和空状态。',
  pages: ['/logs'],
  styles: ['src/styles/orchis-workspace.css'],
  states: [
    { id: 'populated', label: '分级日志与多行内容', render: () => <Logs entries={sample} /> },
    { id: 'empty', label: '空日志', render: () => <Logs entries={empty} /> },
  ],
}
